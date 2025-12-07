import React, { useState, useEffect } from 'react';
import { User, Mail, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from './config';
import { applyTheme, getStoredTheme } from './themeUtils';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
          // PENTING: Data ini ditangkap oleh Trigger SQL untuk tabel profiles
          data: { full_name: name } 
        }
      });

      if (error) throw error;
      alert("Registrasi Berhasil! Silakan cek email atau login.");
      navigate('/login');

    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
      <div className="w-full max-w-md p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border dark:border-gray-800">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">Buat Akun</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-8">Bergabung dengan Lokalens AI</p>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="relative">
            <User className="absolute left-3 top-3.5 text-gray-400" size={20}/>
            <input 
                type="text" placeholder="Nama Lengkap" required 
                value={name} onChange={(e) => setName(e.target.value)} 
                className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-800 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white" 
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-400" size={20}/>
            <input 
                type="email" placeholder="Alamat Email" required 
                value={email} onChange={(e) => setEmail(e.target.value)} 
                className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-800 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white" 
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400" size={20}/>
            <input 
                type="password" placeholder="Kata Sandi (Min 6 Karakter)" required minLength={6}
                value={password} onChange={(e) => setPassword(e.target.value)} 
                className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-800 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white" 
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition shadow-lg shadow-green-500/30">
            {loading ? 'Memproses...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600 dark:text-gray-400">
          Sudah punya akun? <Link to="/login" className="text-blue-600 font-semibold hover:underline">Masuk</Link>
        </p>
      </div>
    </div>
  );
};
export default Register;