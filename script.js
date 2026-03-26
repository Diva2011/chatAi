class ChatApp {
    constructor() {
        this.currentUser = null;
        this.otherUser = null;
        this.messages = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadMessages();
        this.checkExistingUser();
    }

    bindEvents() {
        document.getElementById('user1-btn').addEventListener('click', () => this.selectUser('User1'));
        document.getElementById('user2-btn').addEventListener('click', () => this.selectUser('User2'));
        document.getElementById('send-btn').addEventListener('click', () => this.sendMessage());
        document.getElementById('message-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        document.getElementById('clear-btn').addEventListener('click', () => this.clearChat());
        document.getElementById('message-input').addEventListener('input', () => {
            const sendBtn = document.getElementById('send-btn');
            sendBtn.disabled = !this.currentUser || !document.getElementById('message-input').value.trim();
        });
    }

    checkExistingUser() {
        const savedUser = localStorage.getItem('chatUser');
        const savedName = localStorage.getItem('chatName');
        if (savedUser && savedName) {
            this.currentUser = savedUser;
            this.setUsername(savedName);
            this.showChat();
            this.updateStatus();
        }
    }

    selectUser(userType) {
        const username = document.getElementById('username-input').value.trim() || `${userType} (${userType === 'User1' ? '🟦' : '🟩'})`;
        
        if (username) {
            this.currentUser = userType;
            this.setUsername(username);
            localStorage.setItem('chatUser', userType);
            localStorage.setItem('chatName', username);
            this.showChat();
            this.updateStatus();
        }
    }

    setUsername(name) {
        document.getElementById('current-user').textContent = name;
    }

    showChat() {
        document.getElementById('user-selection').style.display = 'none';
        document.getElementById('chat-container').style.display = 'flex';
        this.renderMessages();
        document.getElementById('message-input').focus();
    }

    loadMessages() {
        const saved = localStorage.getItem('chatMessages');
        if (saved) {
            this.messages = JSON.parse(saved);
        }
    }

    saveMessages() {
        localStorage.setItem('chatMessages', JSON.stringify(this.messages));
    }

    sendMessage() {
        const input = document.getElementById('message-input');
        const text = input.value.trim();
        
        if (!text || !this.currentUser) return;

        const message = {
            id: Date.now(),
            user: this.currentUser,
            text: text,
            timestamp: new Date().toISOString(),
            username: localStorage.getItem('chatName')
        };

        this.messages.push(message);
        this.saveMessages();
        this.renderMessages();
        input.value = '';
        
        document.getElementById('send-btn').disabled = true;
        this.updateStatus();
    }

    clearChat() {
        if (confirm('Clear all messages? This cannot be undone.')) {
            this.messages = [];
            this.saveMessages();
            this.renderMessages();
        }
    }

    updateStatus() {
        const statusEl = document.getElementById('connection-status');
        const otherUserOnline = this.messages.some(msg => 
            msg.user !== this.currentUser && 
            new Date(msg.timestamp) > new Date(Date.now() - 5 * 60 * 1000) // 5 minutes
        );

        if (otherUserOnline) {
            statusEl.textContent = '🟢 Other user is active';
            statusEl.className = 'status active';
        } else {
            statusEl.textContent = '🟡 Waiting for other user...';
            statusEl.className = 'status waiting';
        }
    }

    renderMessages() {
        const container = document.getElementById('messages');
        container.innerHTML = '';

        // Group messages by user for better rendering
        const grouped = {};
        this.messages.forEach(msg => {
            if (!grouped[msg.user]) grouped[msg.user] = [];
            grouped[msg.user].push(msg);
        });

        this.messages.forEach(msg => {
            const div = document.createElement('div');
            div.className = `message ${msg.user.toLowerCase()}`;
            
            const time = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
            
            div.innerHTML = `
                <div class="message-avatar">${msg.username[0].toUpperCase()}</div>
                <div class="message-content">
                    <div class="message-bubble">${this.escapeHtml(msg.text)}</div>
                    <div class="message-time">${time}</div>
                </div>
            `;
            container.appendChild(div);
        });

        container.scrollTop = container.scrollHeight;
        this.updateStatus();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});