// Chatbot for FAQ Help
class Chatbot {
    constructor() {
        this.isOpen = false;
        this.messages = [];
        this.faqData = {
            'shipping': {
                question: 'What are the delivery charges?',
                answer: 'Prepaid Orders: Delivery is completely FREE! Cash on Delivery (COD): For COD orders, you need to pay an extra ₹50 online, and the rest when your order arrives. No hidden extra charges.'
            },
            'payment': {
                question: 'What payment methods are available?',
                answer: 'We accept UPI (Google Pay, PhonePe, Paytm), Debit Cards, and Cash on Delivery (COD). All payment methods are secure and encrypted.'
            },
            'return': {
                question: 'Can I return or cancel my order?',
                answer: 'Yes! Please contact us at contact@sujiswad.com or call +91 7668532062 as soon as possible. We can cancel or modify an order if it has not yet been shipped.'
            },
            'track': {
                question: 'How can I track my order?',
                answer: 'You can track your order by visiting our Track Order page. Enter your order number and email address to see the real-time status of your delivery.'
            },
            'products': {
                question: 'What products do you offer?',
                answer: 'We offer authentic traditional Indian snacks including Traditional Suji Tikiya, Jaggery Suji Tikiya, and various combo packs. All products are made with premium ingredients and traditional recipes.'
            },
            'contact': {
                question: 'How can I contact you?',
                answer: 'You can reach us at contact@sujiswad.com or call us at +91 7668532062. We are available Monday to Saturday, 9 AM to 6 PM IST.'
            },
            'quality': {
                question: 'What is the quality of your products?',
                answer: 'We never compromise on quality, using only premium ingredients to create exceptional snacks. All our products are made with authentic traditional recipes and eco-friendly packaging.'
            },
            'time': {
                question: 'How long does delivery take?',
                answer: 'Standard delivery takes 3-5 business days. Express delivery options are available at checkout for faster delivery. Delivery times may vary based on your location.'
            }
        };
        this.init();
    }
    
    init() {
        this.createChatbotUI();
        this.attachEventListeners();
    }
    
    createChatbotUI() {
        const chatbotHTML = `
            <div class="chatbot-container" id="chatbot-container">
                <div class="chatbot-header" id="chatbot-header">
                    <div class="chatbot-header-content">
                        <div class="chatbot-avatar">
                            <i class="fas fa-robot"></i>
                        </div>
                        <div class="chatbot-info">
                            <h4>Suji Swad Assistant</h4>
                            <span class="chatbot-status">Online</span>
                        </div>
                    </div>
                    <button class="chatbot-minimize" id="chatbot-minimize">
                        <i class="fas fa-minus"></i>
                    </button>
                </div>
                <div class="chatbot-body" id="chatbot-body">
                    <div class="chatbot-messages" id="chatbot-messages">
                        <div class="chatbot-message bot-message">
                            <div class="message-avatar">
                                <i class="fas fa-robot"></i>
                            </div>
                            <div class="message-content">
                                <p>Hello! 👋 I'm here to help you with any questions about Suji Swad. How can I assist you today?</p>
                            </div>
                        </div>
                        <div class="chatbot-suggestions" id="chatbot-suggestions">
                            <button class="suggestion-btn" data-topic="shipping">Shipping & Delivery</button>
                            <button class="suggestion-btn" data-topic="payment">Payment Methods</button>
                            <button class="suggestion-btn" data-topic="return">Returns & Cancellation</button>
                            <button class="suggestion-btn" data-topic="track">Track Order</button>
                        </div>
                    </div>
                </div>
                <div class="chatbot-footer">
                    <div class="chatbot-input-wrapper">
                        <input type="text" id="chatbot-input" placeholder="Type your message..." autocomplete="off">
                        <button class="chatbot-send" id="chatbot-send">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
            <button class="chatbot-toggle" id="chatbot-toggle">
                <i class="fas fa-comments"></i>
                <span class="chatbot-badge">1</span>
            </button>
        `;
        
        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    }
    
    attachEventListeners() {
        const toggle = document.getElementById('chatbot-toggle');
        const minimize = document.getElementById('chatbot-minimize');
        const sendBtn = document.getElementById('chatbot-send');
        const input = document.getElementById('chatbot-input');
        const suggestions = document.querySelectorAll('.suggestion-btn');
        
        toggle.addEventListener('click', () => this.toggleChatbot());
        minimize.addEventListener('click', () => this.minimizeChatbot());
        sendBtn.addEventListener('click', () => this.sendMessage());
        
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });
        
        suggestions.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const topic = e.target.getAttribute('data-topic');
                this.handleSuggestion(topic);
            });
        });
    }
    
    toggleChatbot() {
        const container = document.getElementById('chatbot-container');
        const toggle = document.getElementById('chatbot-toggle');
        
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            container.classList.add('open');
            toggle.classList.add('active');
            document.getElementById('chatbot-input').focus();
        } else {
            container.classList.remove('open');
            toggle.classList.remove('active');
        }
    }
    
    minimizeChatbot() {
        this.isOpen = false;
        const container = document.getElementById('chatbot-container');
        const toggle = document.getElementById('chatbot-toggle');
        container.classList.remove('open');
        toggle.classList.remove('active');
    }
    
    sendMessage() {
        const input = document.getElementById('chatbot-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        this.addUserMessage(message);
        input.value = '';
        
        // Simulate typing delay
        setTimeout(() => {
            this.getBotResponse(message);
        }, 500);
    }
    
    handleSuggestion(topic) {
        const suggestion = this.faqData[topic];
        if (suggestion) {
            this.addUserMessage(suggestion.question);
            setTimeout(() => {
                this.addBotMessage(suggestion.answer);
            }, 500);
        }
        
        // Hide suggestions after selection
        const suggestionsContainer = document.getElementById('chatbot-suggestions');
        if (suggestionsContainer) {
            suggestionsContainer.style.display = 'none';
        }
    }
    
    getBotResponse(userMessage) {
        const message = userMessage.toLowerCase();
        let response = '';
        
        // Keyword matching for automatic responses
        if (message.includes('shipping') || message.includes('delivery') || message.includes('ship')) {
            response = this.faqData.shipping.answer;
        } else if (message.includes('payment') || message.includes('pay') || message.includes('upi') || message.includes('card') || message.includes('cod')) {
            response = this.faqData.payment.answer;
        } else if (message.includes('return') || message.includes('cancel') || message.includes('refund')) {
            response = this.faqData.return.answer;
        } else if (message.includes('track') || message.includes('order status') || message.includes('where is my order')) {
            response = this.faqData.track.answer;
        } else if (message.includes('product') || message.includes('what do you sell') || message.includes('items')) {
            response = this.faqData.products.answer;
        } else if (message.includes('contact') || message.includes('phone') || message.includes('email') || message.includes('reach')) {
            response = this.faqData.contact.answer;
        } else if (message.includes('quality') || message.includes('ingredient') || message.includes('fresh')) {
            response = this.faqData.quality.answer;
        } else if (message.includes('time') || message.includes('how long') || message.includes('when will i receive')) {
            response = this.faqData.time.answer;
        } else if (message.includes('hello') || message.includes('hi') || message.includes('hey')) {
            response = 'Hello! 👋 How can I help you today? You can ask me about shipping, payments, returns, or anything else about Suji Swad!';
        } else if (message.includes('thank') || message.includes('thanks')) {
            response = "You're welcome! 😊 Is there anything else I can help you with?";
        } else {
            response = "I'm here to help! You can ask me about:\n• Shipping & Delivery\n• Payment Methods\n• Returns & Cancellation\n• Order Tracking\n• Product Information\n\nOr type your question and I'll do my best to help!";
        }
        
        this.addBotMessage(response);
    }
    
    addUserMessage(message) {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chatbot-message user-message';
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${message}</p>
            </div>
            <div class="message-avatar">
                <i class="fas fa-user"></i>
            </div>
        `;
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    addBotMessage(message) {
        const messagesContainer = document.getElementById('chatbot-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chatbot-message bot-message';
        messageDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="message-content">
                <p>${message.replace(/\n/g, '<br>')}</p>
            </div>
        `;
        messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('chatbot-messages');
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// Initialize chatbot when page loads
document.addEventListener('DOMContentLoaded', () => {
    new Chatbot();
});






