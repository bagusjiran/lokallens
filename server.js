import express from 'express';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

// Konfigurasi __dirname untuk ES Modules (karena __dirname tidak ada di mode import)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Route Utama
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Route API Chat (Simulasi AI)
app.post('/api/chat', (req, res) => {
    const userMessage = req.body.message;
    
    // Simulasi delay berpikir AI
    setTimeout(() => {
        let botResponse = "";

        if (userMessage.toLowerCase().includes('halo')) {
            botResponse = "Halo! Saya adalah asisten AI Anda. Ada yang bisa saya bantu hari ini?";
        } else if (userMessage.toLowerCase().includes('coding')) {
            botResponse = "Saya bisa membantu Anda menulis kode Python, JavaScript, dan lainnya.";
        } else {
            botResponse = `Menarik! Anda berkata: "${userMessage}". Ceritakan lebih lanjut.`;
        }

        res.json({ reply: botResponse });
    }, 1000); 
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});