// Sidebar.jsx
import React from 'react';
import { MessageSquare, Settings, CornerUpLeft } from 'lucide-react';

const Sidebar = ({ handleNewChat, isSidebarOpen }) => {
  const historyItems = [
    "Ide Redesign Tampilan AI Chat",
    "Mengaktifkan Sidebar Interaktif React",
    "Membuat UI Chatbot React Tailwind",
    "Perbandingan Chipset & Genshin Imp...",
  ];

  return (
    <div className={`
        ${isSidebarOpen ? 'w-64' : 'w-20'} 
        border-r border-gray-200 p-6 flex flex-col bg-white transition-all duration-300 ease-in-out flex-shrink-0
    `}>
      
      <button 
          onClick={handleNewChat}
          className={`flex items-center mb-6 font-semibold text-white bg-blue-600 hover:bg-blue-700 transition shadow-lg rounded-xl
            ${isSidebarOpen 
              ? 'justify-start w-full p-3 space-x-3' 
              : 'justify-center w-10 h-10 mx-auto p-0 rounded-full'} 
            overflow-hidden
          `}
      >
          {isSidebarOpen ? <CornerUpLeft className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
          {isSidebarOpen && <span className="whitespace-nowrap">Percakapan baru</span>}
      </button>

      {isSidebarOpen && (
          <nav className="flex-grow overflow-y-auto pr-2">
              <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3 ml-1">Terbaru</h3>
              <ul className="space-y-1">
                  {historyItems.map((item, index) => (
                      <li key={index}>
                          <a
                              href="#"
                              className={`flex items-center space-x-3 p-3 rounded-xl text-sm transition-colors 
                                ${index === 0 ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-50'}
                              `}
                          >
                              <MessageSquare className="h-5 w-5 opacity-60 flex-shrink-0" />
                              <span className="truncate">{item}</span>
                          </a>
                      </li>
                  ))}
              </ul>
          </nav>
      )}

      <div className="mt-6 pt-4 border-t border-gray-100">
           <a
             href="#"
             className={`flex items-center space-x-3 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition 
               ${isSidebarOpen ? 'p-3' : 'justify-center w-10 h-10 mx-auto p-0'}`} 
           >
             <Settings className="h-5 w-5 flex-shrink-0" />
             {isSidebarOpen && <span>Setelan & Bantuan</span>}
           </a>
      </div>
    </div>
  );
};

export default Sidebar;
