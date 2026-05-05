// Support Chat System - Global functions
let chatMessages = JSON.parse(localStorage.getItem('chatMessages')) || [];
let isFirstMessage = true;

function toggleChatModal() {
    const modal = document.getElementById('chat-modal');
    if (!modal) return;
    
    modal.classList.toggle('active');
    if (modal.classList.contains('active')) {
        loadChatMessages();
        const input = document.getElementById('chat-input');
        if (input) input.focus();
        
        if (isFirstMessage) {
            isFirstMessage = false;
            addChatMessage('support', 'Xin chào! 👋 Chúng tôi có thể giúp gì cho bạn? Hỏi về tour, thanh toán, hoặc bất kỳ điều gì khác.');
        }
    }
}

function addChatMessage(sender, text) {
    chatMessages.push({ 
        sender, 
        text, 
        timestamp: new Date().toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'}) 
    });
    localStorage.setItem('chatMessages', JSON.stringify(chatMessages));
    displayChatMessages();
}

function displayChatMessages() {
    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;
    
    messagesContainer.innerHTML = chatMessages.map(msg => `
        <div class="chat-message ${msg.sender}">
            <div class="chat-message-content">
                ${msg.text}
                <div style="font-size: 0.75rem; opacity: 0.7; margin-top: 0.3rem;">${msg.timestamp}</div>
            </div>
        </div>
    `).join('');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function loadChatMessages() {
    displayChatMessages();
}

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    if (!input) return;
    
    const text = input.value.trim();
    if (!text) return;

    addChatMessage('user', text);
    input.value = '';

    // Call AI API for response
    fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
    })
    .then(response => response.json())
    .then(data => {
        if (data.response) {
            addChatMessage('support', data.response);
        } else {
            addChatMessage('support', 'Xin lỗi, tôi không thể xử lý yêu cầu của bạn ngay lúc này. 😔');
        }
    })
    .catch(error => {
        console.error('Chat error:', error);
        addChatMessage('support', 'Xin lỗi, có lỗi kết nối. Vui lòng thử lại sau. 🔄');
    });
}

function handleChatKeypress(event) {
    if (event.key === 'Enter') {
        sendChatMessage();
    }
}
