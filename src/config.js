// src/config.js
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from "@google/generative-ai";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Cek Error Konfigurasi Awal
if (!supabaseUrl || !supabaseKey || !geminiKey) {
  console.error("ERROR: File .env belum diisi dengan benar!");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
export const genAI = new GoogleGenerativeAI(geminiKey);