
const socket = io ();

const messagesContainer = document.querySelector('.chat-messages');
const messageInput = document.querySelector('.message-input');
const sendButton = document.querySelector('.send-button');
const anonymousToggle = document.querySelector('.anonymous-toggle');
const chatFooter = document.querySelector('.chat-footer');

const currentUserId = 2;

function addMessageToUI(message) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');

    const isMyMessage = Number(message.sender_id) === currentUserId;
    messageDiv.classList.add(isMyMessage ? 'my-message' : 'receiver');
    
    const isAnonymous = message.is_anonymous;
    if (isAnonymous) {
        messageDiv.classList.add('anonymous');
    } else {
        messageDiv.classList.add('named');
    }

    const formattedTime = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });


    let messageHtml = '';

    if (isMyMessage) {
        messageHtml = `
            <div class="message-content">${message.message_text}</div>
            <div class="message-time">${formattedTime} <i class="fas fa-check-double read-receipt"></i></div>
        `;
    } else if (isAnonymous) {
        messageHtml = `
            <div class="message-content">${message.message_text}</div>
            <div class="message-time">${formattedTime}</div>
        `;
    } else {
  
        messageHtml = `
            <div class="message-content-wrapper">
                <div class="user-name">Chandu</div>
                <div class="message-content">${message.message_text}</div>
            </div>
            <div class="message-time">${formattedTime}</div>
        `;
    }

    messageDiv.innerHTML = messageHtml;
    messagesContainer.appendChild(messageDiv);

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

socket.on('load messages', (messages) => {
    messagesContainer.innerHTML = '';
    messages.forEach(addMessageToUI);
});

socket.on('new message', (message) => {
    console.log("Message received from server:", message);
    console.log("Type of message.sender_id:", typeof message.sender_id);
    console.log("Type of currentUserId:", typeof currentUserId);
    console.log("Are they equal?", message.sender_id === currentUserId);
    addMessageToUI(message);
});

sendButton.addEventListener('click', () => {
    const messageText = messageInput.value.trim();
    if (messageText) {
        const isAnonymous = anonymousToggle.classList.contains('active');

        socket.emit('new message', {
            sender_id: currentUserId,
            message_text: messageText,
            is_anonymous: isAnonymous
        });
        messageInput.value = ''; 
    }
});

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendButton.click();
    }
});

anonymousToggle.addEventListener('click', () => {
    anonymousToggle.classList.toggle('active');
    if (anonymousToggle.classList.contains('active')) {
        chatFooter.style.backgroundColor = '#4a4a4a'; 
    } else {
        chatFooter.style.backgroundColor = '#383838'; 
    }
});