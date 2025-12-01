import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Menu, Plus, MessageSquare, 
  Settings, User, Sparkles, Image, Mic, Compass, Loader2 
} from 'lucide-react';
// 1. Import library Google AI
import { GoogleGenerativeAI } from "@google/generative-ai";

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);

  // 2. Inisialisasi API Client
  // Pastikan kamu sudah membuat file .env dan restart server
  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Simpan pesan user
    const userMessage = { id: Date.now(), text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    
    setInput("");
    setIsTyping(true);

    try {
      // 3. Panggil API Gemini yang asli
      const model = genAI.getGenerativeModel({ model: "gemini-pro" });
      
      const result = await model.generateContent(input);
      const response = await result.response;
      const text = response.text(); // Ini jawaban dari AI

      // Simpan jawaban bot
      const botMessage = { 
        id: Date.now() + 1, 
        text: text, 
        sender: 'bot' 
      };
      
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage = { 
        id: Date.now() + 1, 
        text: "Maaf, terjadi kesalahan koneksi atau API Key belum diatur.", 
        sender: 'bot' 
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex w-full h-full font-sans">
      
      {/* --- SIDEBAR (KIRI) --- */}
      <div className="hidden md:flex flex-col justify-between w-[70px] lg:w-[300px] bg-[#1E1F20] p-4 transition-all duration-300">
        <div>
          <div className="p-2 mb-8 cursor-pointer hover:bg-gray-700 rounded-full w-fit">
            <Menu className="text-gray-300" size={24} />
          </div>

          <div 
            onClick={() => setMessages([])}
            className="flex items-center gap-3 bg-[#282A2C] hover:bg-gray-700 text-gray-300 py-3 px-4 rounded-full cursor-pointer transition-colors w-fit lg:w-full mb-6"
          >
            <Plus size={20} />
            <span className="hidden lg:block text-sm font-medium">Obrolan Baru</span>
          </div>

          <div className="hidden lg:block px-2">
             <p className="text-xs font-medium text-gray-400 mb-3">Terbaru</p>
             <div className="flex items-center gap-3 text-gray-300 hover:bg-gray-700 p-2 rounded-lg cursor-pointer text-sm">
                <MessageSquare size={16} />
                <span className="truncate">Riwayat chat...</span>
             </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-3 text-gray-300 hover:bg-gray-700 p-3 rounded-full lg:rounded-lg cursor-pointer justify-center lg:justify-start">
             <Settings size={20} />
             <span className="hidden lg:block text-sm">Setelan</span>
          </div>
          <div className="mt-2 flex items-center gap-3 p-1 lg:p-2 cursor-pointer justify-center lg:justify-start">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">
              L
            </div>
            <span className="hidden lg:block text-sm text-gray-200">User</span>
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT (KANAN) --- */}
      <div className="flex-1 flex flex-col relative bg-[#131314]">
        
        {/* Header Mobile */}
        <div className="flex md:hidden items-center justify-between p-4 text-gray-200">
          <Menu size={24} />
          <span className="font-medium">Gemini</span>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs">L</div>
        </div>

        {/* AREA CHAT */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-center animate-fadeIn">
              <div className="mb-8">
                <h1 className="text-4xl md:text-5xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 mb-2">
                  Halo, User
                </h1>
                <p className="text-2xl md:text-3xl text-gray-500 font-medium">
                  Ada yang bisa saya bantu?
                </p>
              </div>
              <div className="hidden md:flex gap-4 mt-8 w-full max-w-3xl">
                 <div className="flex-1 bg-[#1E1F20] p-4 rounded-xl text-left"><p className="text-gray-300 text-sm">Jelaskan React JS</p><Compass className="mt-4 bg-black/20 p-1 rounded-full" size={24}/></div>
                 <div className="flex-1 bg-[#1E1F20] p-4 rounded-xl text-left"><p className="text-gray-300 text-sm">Buat puisi hujan</p><Sparkles className="mt-4 bg-black/20 p-1 rounded-full" size={24}/></div>
                 <div className="flex-1 bg-[#1E1F20] p-4 rounded-xl text-left"><p className="text-gray-300 text-sm">Tips coding rapi</p><MessageSquare className="mt-4 bg-black/20 p-1 rounded-full" size={24}/></div>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl mx-auto space-y-6 pb-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center`}>
                    {msg.sender === 'user' ? (
                       <div className="w-8 h-8 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">U</div>
                    ) : (
                       <Sparkles className="text-blue-400 animate-pulse" size={24} />
                    )}
                  </div>
                  <div className={`flex flex-col max-w-[80%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-4 py-2 rounded-2xl text-[15px] leading-relaxed whitespace-pre-wrap ${
                      msg.sender === 'user' ? 'bg-[#282A2C] text-gray-100 rounded-tr-sm' : 'text-gray-100'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4">
                   <Sparkles className="text-blue-400 mt-1" size={24} />
                   <div className="text-gray-400 text-sm animate-pulse">Sedang berpikir...</div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* --- INPUT AREA --- */}
        <div className="p-4 bg-[#131314]">
          <div className="max-w-3xl mx-auto">
            <form 
              onSubmit={handleSend}
              className={`relative flex items-center bg-[#1E1F20] rounded-full px-4 py-3 border border-transparent focus-within:bg-[#282A2C] transition-colors ${!input && 'hover:bg-[#282A2C]'}`}
            >
              <div className="p-2 cursor-pointer rounded-full hover:bg-[#3C4043] text-gray-400 transition-colors">
                <Plus size={20} />
              </div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Masukkan perintah di sini"
                className="flex-1 bg-transparent border-none outline-none text-gray-200 px-3 placeholder-gray-500"
                disabled={isTyping}
              />
              <div className="flex items-center gap-1">
                 {input ? (
                    <button type="submit" disabled={isTyping} className="p-2 bg-white text-black rounded-full hover:opacity-90 transition-opacity disabled:opacity-50">
                       {isTyping ? <Loader2 className="animate-spin" size={18}/> : <Send size={18} fill="black" />}
                    </button>
                 ) : (
                    <>
                      <div className="p-2 cursor-pointer text-gray-400"><Image size={20} /></div>
                      <div className="p-2 cursor-pointer text-gray-400"><Mic size={20} /></div>
                    </>
                 )}
              </div>
            </form>
            <p className="text-center text-xs text-gray-500 mt-3">
              Gemini mungkin menampilkan info yang tidak akurat, jadi harap periksa kembali responsnya.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Chatbot;