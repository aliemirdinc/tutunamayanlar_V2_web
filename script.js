import { client } from "https://cdn.jsdelivr.net/npm/@gradio/client@0.1.4/dist/index.min.js";

// --- AYARLAR ---
// Buraya yeni Hugging Face Space linkini yapıştıracaksın (Sonunda / olmasın)
const HF_SPACE_URL = "SENIN_HUGGING_FACE_SPACE_LINKIN_BURAYA"; 

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

let isGenerating = false;

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text || isGenerating) return;

    // 1. Kullanıcı mesajını ekrana bas
    addMessage(text, 'user');
    userInput.value = '';
    isGenerating = true;
    sendBtn.innerText = '...';

    // 2. Botun "yazıyor..." mesajını ekle
    const loadingId = addMessage('...', 'bot', true);

    try {
        // Hugging Face'e bağlan
        const app = await client(HF_SPACE_URL);
        
        // Llama-3'e soruyu gönder
        const result = await app.predict("/chat", [
            text, // Mesaj
        ]);

        // "..." mesajını sil ve gerçek cevabı yaz
        removeMessage(loadingId);
        addMessage(result.data[0], 'bot');

    } catch (error) {
        removeMessage(loadingId);
        addMessage("Bağlantı koptu azizim... (Sunucu hatası)", 'bot');
        console.error(error);
    }

    isGenerating = false;
    sendBtn.innerText = 'Gönder';
}

function addMessage(text, sender, isLoading = false) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    if (isLoading) msgDiv.id = 'loading-msg';
    
    const textDiv = document.createElement('div');
    textDiv.classList.add('text');
    textDiv.innerText = text;
    
    msgDiv.appendChild(textDiv);
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    
    return msgDiv.id; // Yükleniyor mesajını silmek için ID döndür
}

function removeMessage(id) {
    const msg = document.getElementById('loading-msg');
    if (msg) msg.remove();
}

// Enter tuşu desteği
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

sendBtn.addEventListener('click', sendMessage);