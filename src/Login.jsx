import React, { useState, useEffect } from 'react';
import { Mail, Lock } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from './config';
import { applyTheme, getStoredTheme } from './themeUtils';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 1. Terapkan Tema saat Load
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
      });
      if (error) throw error;
    } catch (error) {
      alert("Gagal Login Google: " + error.message);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate('/'); // Redirect ke Dashboard
    } catch (error) {
      alert("Login Gagal: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-100 dark:bg-gray-950 transition-colors duration-300">
      <div className="w-full max-w-md p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border dark:border-gray-800">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-2">Selamat Datang</h2>
        <p className="text-center text-gray-500 dark:text-gray-400 mb-8">Masuk untuk melanjutkan ke Lokalens</p>

        {/* Google Login */}
        <button onClick={handleGoogleLogin} type="button" className="w-full flex items-center justify-center gap-2 py-3 border dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition text-gray-700 dark:text-gray-200 mb-6 bg-white dark:bg-transparent">
          <svg className="h-5 w-5" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 10.2v3.6h5.1c-.2 1.2-.8 2.2-1.7 2.9l2.7 2.1c1.6-1.5 2.6-3.7 2.6-6.3 0-.6-.1-1.2-.2-1.8H12z"/><path fill="#FBBC05" d="M6.6 14.3c-.3-.9-.5-1.8-.5-2.8s.2-1.9.5-2.8L3.9 6.6A10.02 10.02 0 0 0 2 11.5c0 1.7.4 3.4 1.2 4.9l3.4-2.1z"/><path fill="#4285F4" d="M12 5.3c1.4 0 2.6.5 3.6 1.4l2.7-2.7A9.98 9.98 0 0 0 12 2a10 10 0 0 0-8.1 4.6l3.4 2.1c.8-2.1 2.8-3.4 4.7-3.4z"/><path fill="#34A853" d="M12 20c2.6 0 4.9-.9 6.6-2.4l-2.7-2.1c-.8.7-2 1.2-3.9 1.2-1.9 0-3.9-1.3-4.7-3.4l-3.4 2.1C5.3 18.3 8.4 20 12 20z"/></svg>
          Masuk dengan Google
        </button>

        <div className="flex items-center mb-6">
          <div className="flex-grow border-t dark:border-gray-700"></div>
          <span className="mx-4 text-gray-400 text-sm">atau email</span>
          <div className="flex-grow border-t dark:border-gray-700"></div>
        </div>

        {/* Form Manual */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-gray-400" size={20}/>
            <input 
                type="email" placeholder="Alamat Email" required 
                value={email} onChange={(e) => setEmail(e.target.value)} 
                className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-800 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white transition-all" 
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-gray-400" size={20}/>
            <input 
                type="password" placeholder="Kata Sandi" required 
                value={password} onChange={(e) => setPassword(e.target.value)} 
                className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-800 border dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white transition-all" 
            />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition shadow-lg shadow-blue-500/30">
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600 dark:text-gray-400">
          Belum punya akun? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Daftar</Link>
        </p>
      </div>
    </div>
  );
};
export default Login;