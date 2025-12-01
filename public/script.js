const sendBtn = document.getElementById('sendBtn');
const userInput = document.getElementById('userInput');
const messagesContainer = document.getElementById('messagesContainer');
const menuBtn = document.querySelector('.menu-btn');
const sidebar = document.querySelector('.sidebar');

// Toggle Sidebar (Mobile)
menuBtn.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Fungsi Menambah Pesan ke Layar
function addMessage(text, sender) {
    const div = document.createElement('div');
    div.classList.add('message', sender === 'user' ? 'user-msg' : 'ai-msg');
    
    // Hapus greeting jika pesan pertama
    const greeting = document.querySelector('.greeting');
    if (greeting) greeting.style.display = 'none';

    div.innerText = text;
    messagesContainer.appendChild(div);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Fungsi Kirim Pesan ke Backend
async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. Tampilkan pesan user
    addMessage(text, 'user');
    userInput.value = '';

    // 2. Tampilkan loading sementara
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'ai-msg');
    loadingDiv.innerText = "Sedang mengetik...";
    loadingDiv.id = "loading";
    messagesContainer.appendChild(loadingDiv);

    try {
        // 3. Request ke Server Node.js
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();

        // 4. Hapus loading & Tampilkan balasan AI
        document.getElementById('loading').remove();
        addMessage(data.reply, 'ai');

    } catch (error) {
        document.getElementById('loading').innerText = "Maaf, terjadi kesalahan.";
    }
}

// Event Listeners
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});