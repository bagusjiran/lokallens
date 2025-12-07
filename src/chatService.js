import { supabase } from './config.js';
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

// KITA KUNCI MODELNYA DI SINI
// Catatan: Jika API Key kamu mendukung akses preview 2.5, ganti string ini.
// Saat ini 1.5 Pro adalah versi stabil tertinggi yang support file & coding kompleks.
const MODEL_NAME = "gemini-2.5-pro"; 

export async function sendMessageToGemini(userId, conversationId, userText, fileObject, existingHistory = []) {
  try {
    let activeConvId = conversationId;

    // 1. Buat Percakapan Baru jika null
    if (!activeConvId) {
       const title = userText.substring(0, 40) + "...";
       const { data: newConv, error } = await supabase
          .from('conversations')
          .insert([{ user_id: userId, title: title }])
          .select()
          .single();
       
       if (error) throw error;
       activeConvId = newConv.id;
    }

    // 2. Upload File (Jika ada)
    let imagePart = null;
    let imageUrl = null;
    
    if (fileObject) {
       const safeName = `${Date.now()}_${fileObject.name.replace(/\s/g, '_')}`;
       const { error: uploadError } = await supabase.storage.from('chat-attachments').upload(`chat/${safeName}`, fileObject);
       if (uploadError) throw uploadError;

       const { data: urlData } = supabase.storage.from('chat-attachments').getPublicUrl(`chat/${safeName}`);
       imageUrl = urlData.publicUrl;

       // Convert Base64 untuk AI
       const base64Data = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(fileObject);
       });
       imagePart = { inlineData: { data: base64Data, mimeType: fileObject.type } };
    }

    // 3. Simpan Pesan User
    await supabase.from('messages').insert([{
        conversation_id: activeConvId,
        sender: 'user',
        content: userText,
        image_url: imageUrl
    }]);

    // 4. Kirim ke Gemini
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    
    // Format History untuk Context
    const chatHistory = existingHistory.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
    }));

    let aiResponse = "";
    
    if (imagePart) {
        // Multimodal Request (Gambar + Teks)
        const result = await model.generateContent([userText, imagePart]);
        aiResponse = result.response.text();
    } else {
        // Chat Text Only (dengan history)
        const chatSession = model.startChat({ history: chatHistory });
        const result = await chatSession.sendMessage(userText);
        aiResponse = result.response.text();
    }

    // 5. Simpan Jawaban AI
    await supabase.from('messages').insert([{
        conversation_id: activeConvId,
        sender: 'ai',
        content: aiResponse
    }]);

    return { activeConvId, aiResponse };

  } catch (error) {
    console.error("AI Error:", error);
    throw new Error("Gagal memproses permintaan. Periksa koneksi atau tipe file.");
  }
}

// --- FUNGSI UPDATE PASSWORD (BARU) ---
export async function updateUserPassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({
        password: newPassword
    });
    return { data, error };
}

// --- FUNGSI SEARCH & LAINNYA ---
export async function searchGlobal(query, userId) {
    const { data, error } = await supabase.rpc('search_chats', { 
        search_query: query, 
        user_id_param: userId 
    });
    return { data, error };
}

// Helper Getters
export async function getConversations(userId) {
  return await supabase.from('conversations').select('*').eq('user_id', userId).order('updated_at', { ascending: false });
}
export async function getMessages(convId) {
  return await supabase.from('messages').select('*').eq('conversation_id', convId).order('created_at', { ascending: true });
}
export async function deleteConversation(id) { return await supabase.from('conversations').delete().eq('id', id); }
export async function togglePinConversation(id, status) { return await supabase.from('conversations').update({ is_pinned: !status }).eq('id', id); }
export async function renameConversation(id, title) { return await supabase.from('conversations').update({ title }).eq('id', id); }
export async function updateUserAvatar(uid, file) {
    const path = `${uid}-${Date.now()}.png`;
    await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    await supabase.from('profiles').update({ avatar_url: data.publicUrl }).eq('id', uid);
    return { publicUrl: data.publicUrl };
}