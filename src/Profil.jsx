// Profil.jsx
import React from 'react';
import { User } from 'lucide-react';

const Profil = ({ isSidebarOpen }) => {

  const handleLogoutClick = (e) => {
    e.preventDefault();
    console.log("Logout disimulasikan. Tambahkan logic sesuai kebutuhan.");
  };

  return (
    <div className={`
        ${isSidebarOpen ? 'w-64 p-6' : 'w-20 p-6'} 
        border-l border-gray-200 flex flex-col space-y-8 bg-white transition-all duration-300 ease-in-out flex-shrink-0
    `}>
        
        <div className="pt-2">
            <button 
                onClick={handleLogoutClick}
                className={`flex items-center space-x-3 rounded-xl transition w-full 
                    ${isSidebarOpen 
                        ? 'p-3 bg-gray-50 shadow-md hover:bg-gray-100'
                        : 'justify-center w-10 h-10 mx-auto'
                    }
                `}
            >
                <div className="h-8 w-8 bg-blue-500 rounded-full flex items-center justify-center text-white flex-shrink-0">
                    <User className="h-5 w-5" />
                </div>

                {isSidebarOpen && (
                    <div className="flex flex-col items-start overflow-hidden">
                        <span className="text-sm font-semibold text-gray-900 truncate">Pengguna Aktif</span>
                        <span className="text-xs text-red-500 truncate">Klik untuk Logout</span>
                    </div>
                )}
            </button>
        </div>

        {isSidebarOpen && (
            <div className="text-center mt-6 p-4 bg-gray-50 rounded-xl text-sm text-gray-500">
                Area ini dikhususkan untuk profil pengguna dan aksi akun.
            </div>
        )}
        
    </div>
  );
};

export default Profil;
