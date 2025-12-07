import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, PlusCircle, Trash2, Pin, MoreVertical, Moon, Sun, Monitor, Edit2, Check, X } from 'lucide-react';
import { renameConversation } from './chatService';

const Sidebar = ({ isOpen, conversations, onSelectChat, onNewChat, onDeleteChat, onPinChat, currentChatId, refreshSidebar }) => {
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  
  // Ambil theme dari localStorage atau default 'system'
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'system');
  const menuRef = useRef(null);

  // --- LOGIC THEME ---
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.classList.add(systemTheme);
    } else {
        root.classList.add(theme);
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Logic Click Outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setActiveMenuId(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- RENAME HANDLER ---
  const startRename = (chat) => {
      setEditingId(chat.id);
      setEditTitle(chat.title);
      setActiveMenuId(null);
  };

  const saveRename = async () => {
      if (editTitle.trim()) {
          await renameConversation(editingId, editTitle);
          refreshSidebar(); // Refresh list setelah rename
      }
      setEditingId(null);
  };

  return (
    <div className={`
        bg-white dark:bg-gray-900 border-r dark:border-gray-800 flex flex-col h-full flex-shrink-0 transition-all duration-300
        ${isOpen ? 'w-72 translate-x-0' : 'w-0 -translate-x-full opacity-0 overflow-hidden'}
        fixed md:static inset-y-0 left-0 z-20 shadow-xl md:shadow-none
    `}>
      
      {/* Header */}
      <div className="p-4 border-b dark:border-gray-800">
        <button 
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white p-3 rounded-xl hover:bg-blue-700 transition active:scale-95 shadow-md shadow-blue-200 dark:shadow-none">
          <PlusCircle size={20} />
          <span className="font-semibold">Chat Baru</span>
        </button>
      </div>
      
      {/* Chat List */}
      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 py-2">Riwayat</div>
        
        {conversations.length === 0 ? (
           <p className="text-center text-gray-400 text-sm mt-4 italic">Belum ada percakapan</p>
        ) : (
          conversations.map((chat) => (
            <div key={chat.id} className="relative group mb-1">
              {editingId === chat.id ? (
                  // Mode Edit
                  <div className="flex items-center p-2 gap-1 bg-blue-50 dark:bg-gray-800 rounded-xl border border-blue-200">
                      <input 
                        value={editTitle} 
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="flex-1 bg-transparent text-sm focus:outline-none dark:text-white"
                        autoFocus
                      />
                      <button onClick={saveRename} className="p-1 text-green-600"><Check size={14}/></button>
                      <button onClick={() => setEditingId(null)} className="p-1 text-red-600"><X size={14}/></button>
                  </div>
              ) : (
                  // Mode Normal
                  <>
                    <button
                        onClick={() => onSelectChat(chat.id)}
                        className={`w-full text-left p-3 rounded-xl transition-all flex items-center gap-3 border border-transparent
                        ${currentChatId === chat.id 
                            ? 'bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800' 
                            : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800'}
                        `}
                    >
                        {chat.is_pinned ? <Pin size={16} className="text-orange-500 fill-orange-500 shrink-0"/> : <MessageSquare size={18} className="text-gray-400 shrink-0"/>}
                        <span className="truncate text-sm font-medium flex-1">{chat.title}</span>
                    </button>

                    <button 
                        onClick={(e) => { e.stopPropagation(); setActiveMenuId(activeMenuId === chat.id ? null : chat.id); }}
                        className="absolute right-2 top-3 opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 transition-opacity"
                    >
                        <MoreVertical size={16} />
                    </button>
                  </>
              )}

              {/* Dropdown Menu */}
              {activeMenuId === chat.id && !editingId && (
                <div ref={menuRef} className="absolute right-0 top-10 w-36 bg-white dark:bg-gray-800 shadow-xl rounded-lg border dark:border-gray-700 z-50 overflow-hidden py-1 animate-in fade-in zoom-in-95 duration-100">
                   <button onClick={() => startRename(chat)} 
                      className="w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-200">
                      <Edit2 size={14} /> Ganti Nama
                   </button>
                   <button onClick={() => { onPinChat(chat.id, chat.is_pinned); setActiveMenuId(null); }} 
                      className="w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-200">
                      <Pin size={14} /> {chat.is_pinned ? 'Lepas Pin' : 'Pin Chat'}
                   </button>
                   <div className="border-t dark:border-gray-700 my-1"></div>
                   <button onClick={() => { onDeleteChat(chat.id); setActiveMenuId(null); }} 
                      className="w-full text-left px-4 py-2 text-xs flex items-center gap-2 hover:bg-red-50 text-red-600 dark:hover:bg-red-900/30">
                      <Trash2 size={14} /> Hapus
                   </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Theme Switcher */}
      <div className="p-4 border-t dark:border-gray-800">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              {['light', 'system', 'dark'].map((t) => (
                  <button key={t} onClick={() => setTheme(t)} className={`flex-1 p-1 rounded-md flex justify-center transition-all ${theme === t ? 'bg-white dark:bg-gray-600 shadow-sm text-blue-600 dark:text-blue-300' : 'text-gray-400'}`}>
                      {t === 'light' && <Sun size={16}/>}
                      {t === 'system' && <Monitor size={16}/>}
                      {t === 'dark' && <Moon size={16}/>}
                  </button>
              ))}
          </div>
      </div>
    </div>
  );
};

export default Sidebar;