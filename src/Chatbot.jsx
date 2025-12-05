// Chatbot.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Menu, MoreHorizontal, Search, X, Paperclip, Camera, Send } from 'lucide-react';

import Sidebar from './Sidebar';
import Profil from './Profil';

const initialMessages = [
  { id: 1, text: "Halo! Saya Asisten AI Anda. Ada yang bisa saya bantu?", sender: 'ai' },
  { id: 2, text: "I'm struggling with what to write for my new blog post.", sender: 'user' },
  { id: 3, text: "Saya bisa membantu! Topik apa yang akan Anda tulis?", sender: 'ai' },
];

const Chatbot = () => {
  const [messages, setMessages] = useState(initialMessages);
  const [inputMessage, setInputMessage] = useState('');
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(true);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(true);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleNewChat = () => {
    setMessages([]);
    setInputMessage('');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg = {
      id: messages.length + 1,
      text: inputMessage,
      sender: 'user'
    };

    setMessages(prev => [...prev, newMsg]);
    setInputMessage('');

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { id: prev.length + 1, text: "Ini respon AI simulasi.", sender: 'ai' }
      ]);
    }, 800);
  };

  return (
    <div className="flex w-full min-h-screen mx-auto bg-gray-50 p-4">
      <div className="flex w-full bg-white rounded-xl shadow-2xl overflow-hidden">

        {/* Sidebar kiri */}
        <Sidebar handleNewChat={handleNewChat} isSidebarOpen={isLeftSidebarOpen} />

        {/* AREA CHAT */}
        <div className="flex-grow flex flex-col p-8 bg-white">

          {/* Header */}
          <header className="flex justify-between items-center pb-6 border-b border-gray-100">
            <button onClick={() => setIsLeftSidebarOpen(prev => !prev)} className="p-2 rounded-full hover:bg-gray-100">
              <Menu className="text-gray-600 h-6 w-6" />
            </button>

            <h1 className="text-2xl font-semibold text-gray-800">Tanya AE</h1>

            <div className="flex items-center space-x-3">
              <button onClick={() => setIsSearchOpen(p => !p)} className="p-2 rounded-full hover:bg-gray-100">
                {isSearchOpen ? <X className="h-6 w-6" /> : <Search className="h-6 w-6" />}
              </button>

              <button onClick={() => setIsRightSidebarOpen(prev => !prev)} className="p-2 rounded-full hover:bg-gray-100">
                <MoreHorizontal className="h-6 w-6" />
              </button>
            </div>
          </header>

          {/* Search bar */}
          {isSearchOpen && (
            <div className="py-4 border-b mb-4">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Cari chat..."
                  className="w-full p-3 pl-10 border rounded-xl"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </div>
          )}

          {/* Pesan */}
          <div className="flex-grow py-4 space-y-6 overflow-y-auto">
            {messages.map(m => (
              <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-xl p-4 rounded-xl shadow-md 
                  ${m.sender === 'user' ? 'bg-blue-100' : 'bg-gray-100'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="flex space-x-2 mt-4">
            <button type="button" className="p-2">
              <Paperclip />
            </button>
            <button type="button" className="p-2">
              <Camera />
            </button>

            <input
              className="flex-grow border p-3 rounded-xl"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ketik pesan..."
            />

            <button type="submit" className="bg-blue-600 text-white p-3 rounded-xl">
              <Send />
            </button>
          </form>
        </div>

        {/* Sidebar kanan */}
        <Profil isSidebarOpen={isRightSidebarOpen} />

      </div>
    </div>
  );
};

export default Chatbot;
