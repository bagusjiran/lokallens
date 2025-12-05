// File: src/App.jsx (atau file root aplikasi Anda)

import React from 'react';
// IMPOR DARI REACT ROUTER DOM
import { BrowserRouter, Routes, Route } from 'react-router-dom'; 

import Chatbot from './Chatbot';
import Login from './Login'; // Pastikan path impornya benar

function App() {
  return (
    // Membungkus seluruh aplikasi dengan BrowserRouter
    <BrowserRouter> 
      <Routes>
        {/* Rute utama untuk Chatbot */}
        <Route path="/" element={<Chatbot />} /> 
        
        {/* Rute /login yang mengarahkan ke komponen Login.jsx */}
        <Route path="/login" element={<Login />} /> 
      </Routes>
    </BrowserRouter>
  );
}

export default App;