import React, { useState } from 'react';
import { User, Lock, Mail, ChevronLeft } from 'lucide-react';

// --- Komponen Formulir Login ---
const LoginForm = ({ toggleForm }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    // Logika Login simulasi
    console.log('Mencoba Login dengan:', { email, password });
    // Di sini Anda akan mengintegrasikan otentikasi Firebase atau lainnya
    // Mengganti alert() dengan console.log() atau UI Modal/Pesan Kustom sesuai instruksi
    console.log("Simulasi Login Berhasil! Email: " + email);
    // Untuk pengembangan lebih lanjut, tampilkan UI sukses di sini.
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-2xl transition-all duration-500">
      <h2 className="text-3xl font-extrabold text-center text-gray-900">Masuk ke Akun Anda</h2>
      <p className="text-center text-sm text-gray-600">
        Belum punya akun?{' '}
        <button 
          onClick={() => toggleForm('register')} 
          className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
        >
          Daftar Sekarang
        </button>
      </p>
      
      <form onSubmit={handleLogin} className="space-y-4">
        
        {/* Input Email */}
        <div>
          <label htmlFor="email" className="sr-only">Alamat Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="Alamat Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>

        {/* Input Password */}
        <div>
          <label htmlFor="password" className="sr-only">Kata Sandi</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Kata Sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>

        {/* Opsi Ingat Saya & Lupa Password */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center">
            <input
              id="remember-me"
              name="remember-me"
              type="checkbox"
              className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="remember-me" className="ml-2 block text-gray-900">
              Ingat Saya
            </label>
          </div>

          <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
            Lupa kata sandi?
          </a>
        </div>

        {/* Tombol Submit */}
        <button
          type="submit"
          className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 shadow-lg transform hover:scale-[1.01] active:scale-[0.99]"
        >
          Masuk
        </button>
      </form>
    </div>
  );
};

// --- Komponen Formulir Register ---
const RegisterForm = ({ toggleForm }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleRegister = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      // Mengganti alert() dengan console.error() dan UI kustom (jika ada)
      console.error("Kata sandi dan konfirmasi kata sandi tidak cocok!");
      return;
    }
    // Logika Register simulasi
    console.log('Mencoba Register dengan:', { name, email, password });
    console.log("Simulasi Registrasi Berhasil! Silakan Login.");
    toggleForm('login');
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-2xl transition-all duration-500">
      <h2 className="text-3xl font-extrabold text-center text-gray-900">Buat Akun Baru</h2>
      <p className="text-center text-sm text-gray-600">
        Sudah punya akun?{' '}
        <button 
          onClick={() => toggleForm('login')} 
          className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
        >
          Masuk di Sini
        </button>
      </p>
      
      <form onSubmit={handleRegister} className="space-y-4">

        {/* Input Nama */}
        <div>
          <label htmlFor="name" className="sr-only">Nama Lengkap</label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="Nama Lengkap"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>
        
        {/* Input Email */}
        <div>
          <label htmlFor="email" className="sr-only">Alamat Email</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="Alamat Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>

        {/* Input Password */}
        <div>
          <label htmlFor="password-reg" className="sr-only">Kata Sandi</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="password-reg"
              name="password-reg"
              type="password"
              required
              placeholder="Kata Sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>

        {/* Input Konfirmasi Password */}
        <div>
          <label htmlFor="confirm-password" className="sr-only">Konfirmasi Kata Sandi</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              id="confirm-password"
              name="confirm-password"
              type="password"
              required
              placeholder="Konfirmasi Kata Sandi"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="appearance-none relative block w-full pl-10 pr-3 py-3 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-xl focus:outline-none focus:ring-blue-500 focus:border-blue-500 transition duration-150 shadow-sm"
            />
          </div>
        </div>

        {/* Tombol Submit */}
        <button
          type="submit"
          className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition duration-150 shadow-lg transform hover:scale-[1.01] active:scale-[0.99]"
        >
          Daftar
        </button>
      </form>
    </div>
  );
};

// --- Komponen Utama Aplikasi Otentikasi ---
const AuthenticationApp = () => {
  // State untuk melacak tampilan yang sedang aktif: 'login' atau 'register'
  const [currentForm, setCurrentForm] = useState('login'); 

  // Fungsi untuk mengganti tampilan
  const toggleForm = (formName) => {
    setCurrentForm(formName);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100">
      {/* Tampilkan formulir yang sesuai berdasarkan state currentForm */}
      {currentForm === 'login' ? (
        <LoginForm toggleForm={toggleForm} />
      ) : (
        <RegisterForm toggleForm={toggleForm} />
      )}
    </div>
  );
};

export default AuthenticationApp;