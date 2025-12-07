import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { supabase } from './config'; // Pastikan path config benar

// Import halaman-halaman Anda
import Login from './Login';
import Register from './Register';
import Chatbot from './Chatbot';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Cek sesi saat aplikasi pertama dibuka
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // 2. PASANG "TELINGA" (LISTENER)
    // Ini yang menangkap token dari URL Google secara otomatis!
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Memuat...</div>;
  }

  return (
    <Router>
      <Routes>
        {/* Jika ada sesi, tampilkan Chatbot. Jika tidak, lempar ke Login */}
        <Route 
          path="/" 
          element={session ? <Chatbot /> : <Navigate to="/login" />} 
        />
        
        {/* Jika sudah login tapi maksa buka /login, lempar balik ke dashboard */}
        <Route 
          path="/login" 
          element={!session ? <Login /> : <Navigate to="/" />} 
        />
        
        <Route 
          path="/register" 
          element={!session ? <Register /> : <Navigate to="/" />} 
        />
      </Routes>
    </Router>
  );
}

export default App;