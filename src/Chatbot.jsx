import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, Menu, Plus, MessageSquare, 
  Settings, Sparkles, Image, Mic, Compass, Loader2
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  // --- BAGIAN PENTING: Mengambil key dari .env ---
  // Pastikan Anda menggunakan Vite. Jika pakai CRA, ganti jadi process.env.REACT_APP_GEMINI_API_KEY
  const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    // --- VALIDASI API KEY ---
    // Mencegah error fatal jika file .env belum dibuat
    if (!API_KEY) {
      const errorKeyMessage = { 
        id: Date.now(), 
        text: "Error: API Key tidak ditemukan. Pastikan Anda sudah membuat file .env dan me-restart terminal/server.", 
        sender: 'bot',
        isError: true
      };
      setMessages((prev) => [...prev, errorKeyMessage]);
      return;
    }

    // Tambahkan pesan user ke UI
    const userMessage = { id: Date.now(), text: input, sender: 'user' };
    setMessages((prev) => [...prev, userMessage]);
    
    const currentInput = input;
    setInput(""); 
    setIsTyping(true);

    try {
      // Inisialisasi Gemini dengan Key dari .env
      const genAI = new GoogleGenerativeAI(API_KEY);
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const result = await model.generateContent(currentInput);
      const response = await result.response;
      const text = response.text();

      const botMessage = { 
        id: Date.now() + 1, 
        text: text, 
        sender: 'bot' 
      };
      
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error Gemini:", error);
      
      // Deteksi error spesifik untuk memberikan pesan yang lebih jelas
      let errorText = "Maaf, terjadi kesalahan pada koneksi.";
      
      if (error.message && error.message.includes("429")) {
        errorText = "Maaf, kuota API Key versi gratis Anda habis untuk saat ini. Silakan coba lagi nanti.";
      } else if (error.message && error.message.includes("API key not valid")) {
         errorText = "API Key tidak valid atau telah dicabut. Mohon periksa kembali di Google AI Studio.";
      }

      const errorMessage = { 
        id: Date.now() + 1, 
        text: errorText, 
        sender: 'bot',
        isError: true
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handlePromptClick = (text) => {
    setInput(text);
  };

  return (
    <div className="flex w-full h-screen font-sans bg-[#131314] text-gray-200 overflow-hidden">
      
      {/* --- SIDEBAR (KIRI) --- */}
      
      {/* 1. Overlay Hitam untuk Mobile (Agar bisa klik luar untuk menutup) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* 2. Container Sidebar Utama */}
      <div className={`
        fixed inset-y-0 left-0 z-50 h-full bg-[#1E1F20] transition-all duration-300 ease-in-out flex flex-col border-r border-gray-700
        ${/* LOGIKA LEBAR: Jika buka 280px, jika tutup 80px (cukup untuk ikon) */ ''}
        ${isSidebarOpen ? 'w-[280px]' : 'w-[80px]'}
        ${/* LOGIKA MOBILE: Sembunyi ke kiri (-translate-x-full) jika tutup */ ''}
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} 
        md:relative
      `}>
        
        {/* Wrapper Konten dengan Padding */}
        <div className="flex flex-col h-full p-4 justify-between">
            <div>
              {/* Tombol Menu (Hamburger) */}
              <div 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className={`p-2 mb-8 cursor-pointer hover:bg-gray-700 rounded-full w-fit transition-colors ${!isSidebarOpen ? 'mx-auto' : ''}`}
              >
                <Menu className="text-gray-300" size={24} />
              </div>

              {/* Tombol Chat Baru */}
              <div 
                onClick={() => setMessages([])}
                className={`
                  flex items-center gap-3 bg-[#1A1A1C] hover:bg-[#333537] text-gray-300 
                  py-3 px-4 rounded-full cursor-pointer transition-all duration-300 
                  ${/* Jika sidebar tutup, buat jadi bulat & rata tengah */ ''}
                  ${isSidebarOpen ? 'w-[140px]' : 'w-12 h-12 justify-center mx-auto px-0'} 
                  mb-6
                `}
                title="Obrolan Baru"
              >
                <Plus size={20} className="text-gray-400 shrink-0" />
                {/* Teks disembunyikan total jika sidebar tutup agar tidak berantakan */}
                <span className={`text-sm font-medium text-gray-400 whitespace-nowrap overflow-hidden transition-all ${isSidebarOpen ? 'opacity-100 w-auto' : 'opacity-0 w-0 hidden'}`}>
                   Obrolan Baru
                </span>
              </div>

              {/* List Riwayat (Hanya Tampil Jika Terbuka) */}
              {isSidebarOpen && (
                <div className="px-2 animate-fadeIn">
                  <p className="text-xs font-medium text-gray-400 mb-3">Terbaru</p>
                  <div className="flex items-center gap-3 text-gray-300 hover:bg-[#333537] p-2 rounded-full cursor-pointer text-sm">
                    <MessageSquare size={16} />
                    <span className="truncate">Riwayat chat...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bagian Bawah Sidebar (Settings & User) */}
            <div className="space-y-1">
              <div className={`flex items-center gap-3 text-gray-300 hover:bg-[#333537] p-3 rounded-full cursor-pointer ${!isSidebarOpen ? 'justify-center' : ''}`} title="Setelan">
                 <Settings size={20} />
                 {isSidebarOpen && <span className="text-sm">Setelan</span>}
              </div>
              
              <div className={`mt-2 flex items-center gap-3 p-2 cursor-pointer ${!isSidebarOpen ? 'justify-center' : ''}`} title="Akun">
                <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                  U
                </div>
                {isSidebarOpen && <span className="text-sm text-gray-200 truncate">User</span>}
              </div>
            </div>
        </div>
      </div>

      {/* --- MAIN CONTENT (KANAN) --- */}
      <div className="flex-1 flex flex-col relative h-full">
        
        {/* Header Mobile */}
        <div className="flex md:hidden items-center justify-between p-4 bg-[#131314]">
          <Menu size={24} onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="cursor-pointer"/>
          <span className="font-medium text-lg">Gemini</span>
          <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-xs">U</div>
        </div>

        {/* AREA CHAT */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col justify-center items-center text-center max-w-4xl mx-auto">
              <div className="mb-10">
                <h1 className="text-4xl md:text-5xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 mb-2 pb-2">
                  Halo, User
                </h1>
                <p className="text-2xl md:text-3xl text-gray-500 font-medium">
                  Ada yang bisa saya bantu hari ini?
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full px-4">
                  <div onClick={() => handlePromptClick("Jelaskan konsep React Hooks secara sederhana")} className="bg-[#1E1F20] hover:bg-[#333537] p-4 rounded-xl text-left cursor-pointer transition-colors h-40 flex flex-col justify-between">
                    <p className="text-gray-300 text-sm">Jelaskan konsep React Hooks secara sederhana</p>
                    <div className="self-end bg-black/30 p-2 rounded-full"><Compass size={20}/></div>
                  </div>
                  <div onClick={() => handlePromptClick("Buatkan puisi pendek tentang hujan di sore hari")} className="bg-[#1E1F20] hover:bg-[#333537] p-4 rounded-xl text-left cursor-pointer transition-colors h-40 flex flex-col justify-between">
                    <p className="text-gray-300 text-sm">Buatkan puisi pendek tentang hujan di sore hari</p>
                    <div className="self-end bg-black/30 p-2 rounded-full"><Sparkles size={20}/></div>
                  </div>
                  <div onClick={() => handlePromptClick("Tips menulis kode JavaScript yang bersih dan rapi")} className="bg-[#1E1F20] hover:bg-[#333537] p-4 rounded-xl text-left cursor-pointer transition-colors h-40 flex flex-col justify-between">
                    <p className="text-gray-300 text-sm">Tips menulis kode JavaScript yang bersih dan rapi</p>
                    <div className="self-end bg-black/30 p-2 rounded-full"><MessageSquare size={20}/></div>
                  </div>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl mx-auto space-y-8 pb-4">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1`}>
                    {msg.sender === 'user' ? (
                       <div className="w-8 h-8 rounded-full bg-purple-600 text-white text-xs flex items-center justify-center">U</div>
                    ) : (
                       <Sparkles className={`text-blue-400 ${msg.isError ? 'text-red-500' : ''}`} size={24} />
                    )}
                  </div>
                  <div className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div className={`px-0 py-1 text-[16px] leading-7 whitespace-pre-wrap ${
                      msg.sender === 'user' ? 'bg-[#282A2C] px-5 py-3 rounded-2xl rounded-tr-sm text-gray-100' : 'text-gray-100'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4">
                    <Sparkles className="text-blue-400 mt-1 animate-pulse" size={24} />
                    <div className="flex items-center gap-1 h-8">
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></span>
                      <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></span>
                    </div>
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
              className={`relative flex items-center bg-[#1E1F20] rounded-full px-2 py-2 border border-transparent focus-within:bg-[#282A2C] focus-within:ring-1 focus-within:ring-gray-600 transition-all`}
            >
              <div className="p-2 cursor-pointer rounded-full hover:bg-[#333537] text-gray-400 transition-colors mx-1">
                <Plus size={20} />
              </div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Masukkan perintah di sini"
                className="flex-1 bg-transparent border-none outline-none text-gray-200 px-2 py-2 placeholder-gray-500"
                disabled={isTyping}
              />
              <div className="flex items-center gap-1 mr-1">
                 {input ? (
                    <button type="submit" disabled={isTyping} className="p-2 bg-white text-black rounded-full hover:opacity-90 transition-opacity disabled:opacity-50">
                       {isTyping ? <Loader2 className="animate-spin" size={18}/> : <Send size={18} fill="black" />}
                    </button>
                 ) : (
                    <>
                      <div className="p-2 cursor-pointer text-gray-400 hover:text-gray-200"><Image size={20} /></div>
                      <div className="p-2 cursor-pointer text-gray-400 hover:text-gray-200"><Mic size={20} /></div>
                    </>
                 )}
              </div>
            </form>
            <p className="text-center text-xs text-gray-500 mt-3">
              Gemini mungkin menampilkan info yang tidak akurat, termasuk tentang orang, jadi harap periksa kembali responsnya.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Chatbot;