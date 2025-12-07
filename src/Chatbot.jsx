import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from 'react-markdown'; // LIBRARY WAJIB INSTAL
import remarkGfm from 'remark-gfm'; // LIBRARY WAJIB INSTAL
import { Menu, Search, X, Paperclip, Camera, Send, FileText, ChevronDown, LogOut, Upload, Crown, Key, Moon, Sun, Monitor } from "lucide-react";
import { supabase } from './config';
import { useNavigate } from "react-router-dom";
import { sendMessageToGemini, getConversations, getMessages, deleteConversation, togglePinConversation, updateUserAvatar, searchGlobal, updateUserPassword } from "./chatService";
import Sidebar from "./Sidebar";
import { applyTheme, getStoredTheme } from "./themeUtils";

const Chatbot = () => {
  // --- STATES ---
  const [conversations, setConversations] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [userSession, setUserSession] = useState(null);
  const [userProfile, setUserProfile] = useState({ full_name: 'User', tier: 'Free', avatar_url: '' });

  // UI States
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false); // Modal Password
  const [newPassword, setNewPassword] = useState("");
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Search
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const endRef = useRef(null);
  const fileRef = useRef(null);
  const cameraRef = useRef(null);
  const avatarRef = useRef(null);
  const navigate = useNavigate();

  // 1. INIT & THEME
  useEffect(() => {
    // Terapkan tema saat load
    applyTheme(getStoredTheme());

    const init = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { navigate('/login'); return; }
        
        setUserSession(session);
        await loadProfile(session.user.id, session.user.user_metadata);
        loadSidebar(session.user.id);
    };
    init();
  }, []);

  const loadProfile = async (uid, metadata) => {
      const { data } = await supabase.from('profiles').select('*').eq('id', uid).single();
      if (data) {
          setUserProfile({
              ...data,
              avatar_url: data.avatar_url || metadata?.avatar_url || metadata?.picture || ''
          });
      }
  };
  
  const loadSidebar = async (uid) => {
      const { data } = await getConversations(uid);
      if (data) setConversations(data);
  };

  const loadChatMessages = async (convId) => {
      setLoading(true);
      setCurrentChatId(convId);
      const { data } = await getMessages(convId);
      if (data) setMessages(data);
      setLoading(false);
      setSearchResults([]);
      setSearchOpen(false);
      if (window.innerWidth < 768) setSidebarOpen(false);
  };

  // Search Logic
  useEffect(() => {
      const delay = setTimeout(async () => {
        if (searchQuery.trim().length > 2 && userSession) {
            const { data } = await searchGlobal(searchQuery, userSession.user.id);
            setSearchResults(data || []);
        } else {
            setSearchResults([]);
        }
      }, 500);
      return () => clearTimeout(delay);
  }, [searchQuery]);

  // Scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // --- ACTIONS ---

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!inputMessage.trim() && !selectedFile) || loading) return;

    setLoading(true);
    const text = inputMessage;
    const file = selectedFile;
    
    // UI Optimistic
    const tempMsg = { id: 'temp-'+Date.now(), sender: 'user', content: text, image_url: previewUrl, created_at: new Date() };
    setMessages(prev => [...prev, tempMsg]);
    setInputMessage("");
    setSelectedFile(null);
    setPreviewUrl(null);

    try {
        const { activeConvId, aiResponse } = await sendMessageToGemini(
            userSession.user.id,
            currentChatId,
            text,
            file,
            messages
        );

        if (!currentChatId) {
            setCurrentChatId(activeConvId);
            loadSidebar(userSession.user.id);
        }

        // Replace temp msg logic could go here, but append is safer for now
        setMessages(prev => [
            ...prev, // Keep user msg
            { id: 'ai-'+Date.now(), sender: 'ai', content: aiResponse, created_at: new Date() }
        ]);
    } catch (error) {
        setMessages(prev => [...prev, { id: 'err', sender: 'ai', content: "Error: " + error.message }]);
    } finally {
        setLoading(false);
    }
  };

  const handleUpdatePassword = async () => {
      if(newPassword.length < 6) { alert("Password minimal 6 karakter"); return; }
      try {
          const { error } = await updateUserPassword(newPassword);
          if (error) throw error;
          alert("Password berhasil diatur! Anda sekarang bisa login manual.");
          setShowPasswordModal(false);
          setNewPassword("");
      } catch (e) {
          alert("Gagal: " + e.message);
      }
  };

  const handleAvatarUpload = async (e) => {
      const file = e.target.files[0];
      if (file) {
          try {
             const { publicUrl } = await updateUserAvatar(userSession.user.id, file);
             setUserProfile(prev => ({ ...prev, avatar_url: publicUrl }));
             alert("Foto Profil Updated!");
          } catch(err) { alert("Gagal upload."); }
      }
  };

  // --- RENDER ---
  return (
    <div className="flex w-full h-screen bg-white dark:bg-gray-950 overflow-hidden font-sans text-gray-800 dark:text-gray-200 transition-colors duration-300">
      
      <Sidebar 
        isOpen={isSidebarOpen} 
        conversations={conversations}
        currentChatId={currentChatId}
        onSelectChat={loadChatMessages}
        onNewChat={() => {setCurrentChatId(null); setMessages([]); setInputMessage("");}}
        onDeleteChat={async (id) => { await deleteConversation(id); loadSidebar(userSession.user.id); if(currentChatId===id) setMessages([]); }}
        onPinChat={async (id, status) => { await togglePinConversation(id, status); loadSidebar(userSession.user.id); }}
        refreshSidebar={() => loadSidebar(userSession.user.id)}
      />

      {isSidebarOpen && <div onClick={() => setSidebarOpen(false)} className="md:hidden fixed inset-0 z-10 bg-black/50 backdrop-blur-sm" />}

      <div className="flex-1 flex flex-col h-full relative w-full">
        
        {/* HEADER */}
        <header className="flex justify-between items-center p-4 border-b dark:border-gray-800 bg-white dark:bg-gray-950 z-20">
            <div className="flex items-center gap-3">
                <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                    <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent hidden md:block">
                    Lokalens <span className="text-xs text-gray-400 font-normal">2.5 Pro (Simulated)</span>
                </h1>
            </div>

            {/* Search Bar */}
            <div className={`flex-1 mx-4 max-w-md relative ${isSearchOpen ? 'block' : 'hidden md:block'}`}>
                <div className="relative">
                    <input 
                        type="text" 
                        placeholder="Cari chat..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setSearchOpen(true)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-900 border-none rounded-full focus:ring-2 focus:ring-blue-500 text-sm dark:text-white"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400 w-4 h-4"/>
                    {isSearchOpen && (
                        <button onClick={() => {setSearchOpen(false); setSearchQuery("");}} className="absolute right-3 top-2.5 text-gray-400 hover:text-red-500 md:hidden"><X className="w-4 h-4"/></button>
                    )}
                </div>
                {/* Search Dropdown */}
                {isSearchOpen && searchResults.length > 0 && (
                    <div className="absolute top-12 left-0 w-full bg-white dark:bg-gray-900 shadow-2xl rounded-xl border dark:border-gray-800 z-50 max-h-80 overflow-y-auto custom-scrollbar">
                        {searchResults.map((res, idx) => (
                            <button key={idx} onClick={() => loadChatMessages(res.id)} className="w-full text-left p-3 hover:bg-blue-50 dark:hover:bg-gray-800 border-b dark:border-gray-800">
                                <p className="text-xs font-bold text-blue-600 uppercase mb-1">{res.type}</p>
                                <p className="text-sm truncate opacity-80">{res.match_content}</p>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex items-center gap-2">
                 <button onClick={() => setSearchOpen(!isSearchOpen)} className="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"><Search size={20}/></button>
                 
                 {/* PROFILE DROPDOWN */}
                 <div className="relative">
                    <button onClick={() => setProfileOpen(!isProfileOpen)} className="flex items-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 p-1 pr-2 rounded-full border dark:border-gray-700">
                        <img src={userProfile.avatar_url || `https://ui-avatars.com/api/?name=${userProfile.full_name}`} className="w-8 h-8 rounded-full object-cover" />
                        <ChevronDown size={14} />
                    </button>
                    
                    {isProfileOpen && (
                        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-900 border dark:border-gray-700 shadow-2xl rounded-xl z-50 overflow-hidden animate-in fade-in zoom-in-95">
                            <div className="p-5 text-center border-b dark:border-gray-800">
                                 <div className="relative w-20 h-20 mx-auto mb-3 group cursor-pointer" onClick={() => avatarRef.current.click()}>
                                    <img src={userProfile.avatar_url || `https://ui-avatars.com/api/?name=${userProfile.full_name}`} className="w-full h-full rounded-full object-cover border-4 border-blue-50 dark:border-blue-900"/>
                                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"><Upload className="text-white"/></div>
                                    <input type="file" ref={avatarRef} className="hidden" onChange={handleAvatarUpload} accept="image/*"/>
                                 </div>
                                 <p className="font-bold text-lg">{userProfile.full_name}</p>
                                 <p className="text-xs text-gray-500">{userSession?.user?.email}</p>
                                 
                                 <div className="flex gap-2 justify-center mt-3">
                                    <button onClick={() => setShowPasswordModal(true)} className="text-xs flex items-center gap-1 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                                        <Key size={12}/> Set Password
                                    </button>
                                 </div>
                            </div>
                            <button onClick={async () => {await supabase.auth.signOut(); navigate('/login');}} className="w-full p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center justify-center gap-2">
                                <LogOut size={16}/> Keluar
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>

        {/* MODAL SET PASSWORD */}
        {showPasswordModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl w-full max-w-sm shadow-2xl border dark:border-gray-700">
                    <h3 className="text-lg font-bold mb-4">Buat Password Baru</h3>
                    <p className="text-sm text-gray-500 mb-4">Agar Anda bisa login secara manual tanpa Google.</p>
                    <input type="password" placeholder="Password Baru (min 6 karakter)" className="w-full p-3 border rounded-xl mb-4 bg-gray-50 dark:bg-gray-800 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                        value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                    <div className="flex gap-2 justify-end">
                        <button onClick={() => setShowPasswordModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">Batal</button>
                        <button onClick={handleUpdatePassword} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Simpan</button>
                    </div>
                </div>
            </div>
        )}

        {/* CHAT AREA */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 custom-scrollbar bg-gray-50 dark:bg-gray-900/50">
            {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60 mt-[-50px]">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-3xl flex items-center justify-center mb-4 text-4xl">🤖</div>
                    <p className="font-medium text-lg">Lokalens AI</p>
                    <p className="text-sm">Siap membantu coding & analisis.</p>
                </div>
            )}

            {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] md:max-w-3xl p-5 rounded-2xl shadow-sm text-sm md:text-base leading-relaxed overflow-hidden
                        ${m.sender === 'user' 
                          ? 'bg-blue-600 text-white rounded-br-none' 
                          : 'bg-white dark:bg-gray-800 border dark:border-gray-700 text-gray-800 dark:text-gray-100 rounded-bl-none'}
                    `}>
                        {m.image_url && (
                             <img src={m.image_url} alt="Attachment" className="mb-4 rounded-lg max-h-80 w-full object-contain bg-black/10"/>
                        )}
                        
                        {/* THE MAGIC CONVERTER: REACT MARKDOWN */}
                        <div className="prose dark:prose-invert max-w-none">
                            <ReactMarkdown 
                                remarkPlugins={[remarkGfm]}
                                components={{
                                    code({node, inline, className, children, ...props}) {
                                        return !inline ? (
                                            <div className="mockup-code bg-gray-900 text-gray-100 p-4 rounded-lg my-2 overflow-x-auto text-xs md:text-sm font-mono border border-gray-700">
                                                {children}
                                            </div>
                                        ) : (
                                            <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded text-red-500 dark:text-red-400 font-mono text-sm" {...props}>
                                                {children}
                                            </code>
                                        )
                                    }
                                }}
                            >
                                {m.content}
                            </ReactMarkdown>
                        </div>
                        <p className="text-[10px] opacity-50 mt-2 text-right">{new Date(m.created_at).toLocaleTimeString()}</p>
                    </div>
                </div>
            ))}
            
            {loading && <div className="ml-4 text-xs text-gray-400 animate-pulse">Lokalens sedang mengetik...</div>}
            <div ref={endRef} />
        </div>

        {/* INPUT AREA */}
        <div className="p-4 bg-white dark:bg-gray-950 border-t dark:border-gray-800">
             {selectedFile && (
                <div className="flex items-center gap-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-2 border border-blue-100 dark:border-blue-800 w-fit">
                    {previewUrl ? <img src={previewUrl} className="w-10 h-10 rounded object-cover"/> : <FileText size={20} className="text-blue-500"/>}
                    <span className="text-xs text-blue-700 dark:text-blue-300 max-w-[200px] truncate">{selectedFile.name}</span>
                    <button onClick={() => {setSelectedFile(null); setPreviewUrl(null);}}><X size={14} className="text-gray-400 hover:text-red-500"/></button>
                </div>
             )}

             <form onSubmit={handleSend} className="flex items-center gap-2 bg-gray-100 dark:bg-gray-900 p-2 rounded-2xl border dark:border-gray-800 focus-within:ring-2 focus-within:ring-blue-500/50 transition-all">
                <input type="file" ref={fileRef} className="hidden" onChange={(e) => {const f=e.target.files[0]; if(f){setSelectedFile(f); if(f.type.startsWith('image')) setPreviewUrl(URL.createObjectURL(f));}}}/>
                <input type="file" ref={cameraRef} capture="environment" accept="image/*" className="hidden" onChange={(e) => {const f=e.target.files[0]; if(f){setSelectedFile(f); setPreviewUrl(URL.createObjectURL(f));}}}/>
                
                <button type="button" onClick={() => fileRef.current.click()} className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800"><Paperclip size={20}/></button>
                <button type="button" onClick={() => cameraRef.current.click()} className="p-2 text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800"><Camera size={20}/></button>

                <textarea 
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => {if(e.key === 'Enter' && !e.shiftKey) {e.preventDefault(); handleSend(e);}}}
                    placeholder="Tanya sesuatu..."
                    className="flex-1 bg-transparent focus:outline-none px-2 text-gray-700 dark:text-gray-200 placeholder-gray-400 resize-none h-10 py-2 custom-scrollbar"
                    disabled={loading}
                />

                <button type="submit" disabled={(!inputMessage && !selectedFile) || loading} className={`p-2 rounded-xl transition-all shadow-sm ${(!inputMessage && !selectedFile) ? 'bg-gray-300 dark:bg-gray-800 text-gray-500' : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-105'}`}>
                    <Send size={18}/>
                </button>
             </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;