import React, { useRef } from 'react';
import { User, LogOut, Upload, Shield, Crown } from 'lucide-react';

const Profil = ({ isSidebarOpen, userProfile, onLogout, onUpdateAvatar }) => {
  const fileInputRef = useRef(null);

  // Handle saat user memilih file foto
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
        onUpdateAvatar(file);
    }
  };

  return (
    <div className={`
        /* LOGIKA TAMPILAN LAMA (Sesuai request) */
        fixed right-0 md:relative z-20 h-full bg-white
        ${isSidebarOpen ? 'translate-x-0 w-80 p-6' : 'translate-x-full md:translate-x-0 md:w-20 md:p-6'} 
        
        /* STYLE */
        border-l border-gray-200 flex flex-col transition-all duration-300 ease-in-out flex-shrink-0 shadow-lg md:shadow-none
    `}>
        
        {/* HEADER / ICON UTAMA */}
        <div className="pt-2 flex flex-col items-center">
            {/* Foto Profil (Klik untuk Ganti) */}
            <div 
                className={`relative group cursor-pointer transition-all duration-300
                    ${isSidebarOpen ? 'w-24 h-24 mb-4' : 'w-10 h-10 mb-6'}
                `}
                onClick={() => isSidebarOpen && fileInputRef.current.click()} 
            >
                <img 
                    src={userProfile.avatar_url || `https://ui-avatars.com/api/?name=${userProfile.full_name}&background=random`} 
                    alt="Profil"
                    className="w-full h-full rounded-full object-cover border-2 border-blue-100 shadow-sm"
                />
                
                {/* Overlay Upload (Hanya muncul jika sidebar terbuka) */}
                {isSidebarOpen && (
                    <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Upload className="text-white w-6 h-6" />
                    </div>
                )}
                
                {/* Input File Tersembunyi */}
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*"/>
            </div>

            {/* INFO USER (Hanya muncul jika sidebar terbuka) */}
            {isSidebarOpen && (
                <div className="text-center w-full animate-in fade-in duration-300">
                    <h2 className="text-lg font-bold text-gray-800">{userProfile.full_name || "Pengguna"}</h2>
                    
                    {/* Badge Tier */}
                    <div className={`inline-flex items-center gap-1 px-3 py-1 mt-2 rounded-full text-xs font-semibold
                        ${userProfile.tier === 'Pro' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                        {userProfile.tier === 'Pro' ? <Crown size={12}/> : <Shield size={12}/>}
                        <span>{userProfile.tier || 'Free'} Plan</span>
                    </div>

                    <div className="w-full border-t border-gray-100 my-6"></div>

                    {/* MENU LOGOUT */}
                    <button 
                        onClick={onLogout}
                        className="flex items-center justify-center space-x-3 w-full p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition shadow-sm"
                    >
                        <LogOut className="h-5 w-5" />
                        <span className="font-semibold text-sm">Keluar Akun</span>
                    </button>
                </div>
            )}

            {/* ICON LOGOUT KECIL (Jika sidebar tertutup) */}
            {!isSidebarOpen && (
                 <button 
                    onClick={onLogout}
                    className="mt-auto p-2 text-gray-400 hover:text-red-500 transition"
                    title="Logout"
                 >
                    <LogOut className="h-5 w-5" />
                 </button>
            )}
        </div>
        
    </div>
  );
};

export default Profil;