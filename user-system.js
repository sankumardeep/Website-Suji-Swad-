/**
 * =============================================================================
 * SUJI SWAD - ENTERPRISE USER & DATA MANAGEMENT SYSTEM
 * World-Class Food Delivery Platform
 * =============================================================================
 */

const API_URL = 'http://localhost:5001/api';

class UserSystem {
    constructor() {
        this.user = null;
        this.token = null;
        this.addresses = [];
        this.orders = [];
        this.cart = [];
        this.init();
    }

    // ─────────────────────────────────────────────────────────────────
    // INITIALIZATION & SESSION MANAGEMENT
    // ─────────────────────────────────────────────────────────────────

    async init() {
        console.log('🚀 Initializing User System...');
        
        // Load cached data
        this.loadFromCache();
        
        // Verify session with backend
        if (this.token) {
            await this.verifySession();
        }
        
        // Update UI
        this.updateHeader();
        this.attachEventListeners();
        
        console.log('✅ User System Ready');
    }

    loadFromCache() {
        try {
            const cached = localStorage.getItem('sujiswad_user');
            const cachedToken = localStorage.getItem('sujiswad_token');
            const cachedCart = localStorage.getItem('sujiswad_cart');
            
            if (cached) {
                this.user = JSON.parse(cached);
                this.token = cachedToken;
                this.cart = cachedCart ? JSON.parse(cachedCart) : [];
                console.log('✓ Loaded user from cache:', this.user.name);
            }
        } catch (e) {
            console.error('Cache load error:', e);
        }
    }

    async verifySession() {
        try {
            const response = await fetch(`${API_URL}/auth/verify`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                console.log('Session expired, clearing...');
                this.logout();
                return false;
            }

            const data = await response.json();
            this.user = data.user;
            this.addresses = data.addresses || [];
            this.orders = data.orders || [];
            
            // Save to cache
            localStorage.setItem('sujiswad_user', JSON.stringify(this.user));
            
            console.log('✓ Session verified');
            return true;
        } catch (e) {
            console.error('Session verification failed:', e);
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // AUTHENTICATION: SIGNUP / LOGIN
    // ─────────────────────────────────────────────────────────────────

    async signup(userData) {
        console.log('📝 Processing Signup...');
        
        const { firstName, lastName, email, phone, password } = userData;

        // Validation
        if (!firstName || !email || !phone || !password) {
            this.showNotification('Please fill all fields', 'error');
            return false;
        }

        if (password.length < 8) {
            this.showNotification('Password must be at least 8 characters', 'error');
            return false;
        }

        if (!this.isValidEmail(email)) {
            this.showNotification('Invalid email format', 'error');
            return false;
        }

        if (!this.isValidPhone(phone)) {
            this.showNotification('Invalid phone number', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    firstName,
                    lastName: lastName || '',
                    email,
                    phone,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Signup failed', 'error');
                return false;
            }

            // Save session
            this.user = data.user;
            this.token = data.token;
            this.addresses = [];
            this.orders = [];

            this.saveToCache();
            this.updateHeader();
            this.showNotification('✅ Account created! Welcome to Suji Swad', 'success');
            
            return true;
        } catch (e) {
            console.error('Signup error:', e);
            this.showNotification('Network error. Please try again.', 'error');
            return false;
        }
    }

    async login(email, password) {
        console.log('🔐 Processing Login...');

        if (!email || !password) {
            this.showNotification('Email and password required', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Login failed', 'error');
                return false;
            }

            // Save session
            this.user = data.user;
            this.token = data.token;
            this.addresses = data.addresses || [];
            this.orders = data.orders || [];

            this.saveToCache();
            this.updateHeader();
            this.showNotification(`✅ Welcome back, ${this.user.firstName}!`, 'success');
            
            return true;
        } catch (e) {
            console.error('Login error:', e);
            this.showNotification('Network error. Please try again.', 'error');
            return false;
        }
    }

    logout() {
        console.log('👋 Logging out...');
        this.user = null;
        this.token = null;
        this.addresses = [];
        this.orders = [];
        localStorage.removeItem('sujiswad_user');
        localStorage.removeItem('sujiswad_token');
        this.updateHeader();
        this.showNotification('Logged out successfully', 'success');
    }

    isLoggedIn() {
        return this.user !== null && this.token !== null;
    }

    // ─────────────────────────────────────────────────────────────────
    // ADDRESS MANAGEMENT (Delivery Addresses)
    // ─────────────────────────────────────────────────────────────────

    async addAddress(addressData) {
        if (!this.isLoggedIn()) {
            this.showNotification('Please login first', 'error');
            return false;
        }

        const { street, city, state, zipcode, isDefault } = addressData;

        if (!street || !city || !state || !zipcode) {
            this.showNotification('Please fill all address fields', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/addresses`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    street,
                    city,
                    state,
                    zipcode,
                    isDefault: isDefault || false
                })
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Error saving address', 'error');
                return false;
            }

            this.addresses.push(data.address);
            this.showNotification('✅ Address saved successfully', 'success');
            return true;
        } catch (e) {
            console.error('Add address error:', e);
            this.showNotification('Network error', 'error');
            return false;
        }
    }

    async updateAddress(addressId, addressData) {
        if (!this.isLoggedIn()) {
            this.showNotification('Please login first', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/addresses/${addressId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(addressData)
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Error updating address', 'error');
                return false;
            }

            const index = this.addresses.findIndex(a => a._id === addressId);
            if (index !== -1) {
                this.addresses[index] = data.address;
            }

            this.showNotification('✅ Address updated', 'success');
            return true;
        } catch (e) {
            console.error('Update address error:', e);
            return false;
        }
    }

    async deleteAddress(addressId) {
        if (!this.isLoggedIn()) return false;

        try {
            const response = await fetch(`${API_URL}/addresses/${addressId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${this.token}` }
            });

            if (!response.ok) return false;

            this.addresses = this.addresses.filter(a => a._id !== addressId);
            this.showNotification('✅ Address deleted', 'success');
            return true;
        } catch (e) {
            console.error('Delete address error:', e);
            return false;
        }
    }

    getDefaultAddress() {
        return this.addresses.find(a => a.isDefault) || this.addresses[0] || null;
    }

    // ─────────────────────────────────────────────────────────────────
    // CART MANAGEMENT (Persistent Cart)
    // ─────────────────────────────────────────────────────────────────

    addToCart(item) {
        const existing = this.cart.find(c => c._id === item._id);

        if (existing) {
            existing.quantity += item.quantity || 1;
        } else {
            this.cart.push({
                ...item,
                quantity: item.quantity || 1,
                addedAt: new Date()
            });
        }

        this.saveToCache();
        this.updateCartUI();
        this.showNotification(`✅ ${item.name} added to cart`, 'success');
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item._id !== itemId);
        this.saveToCache();
        this.updateCartUI();
    }

    updateCartQuantity(itemId, quantity) {
        const item = this.cart.find(c => c._id === itemId);
        if (item) {
            if (quantity <= 0) {
                this.removeFromCart(itemId);
            } else {
                item.quantity = quantity;
                this.saveToCache();
                this.updateCartUI();
            }
        }
    }

    clearCart() {
        this.cart = [];
        this.saveToCache();
        this.updateCartUI();
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    getCartItemCount() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    // ─────────────────────────────────────────────────────────────────
    // ORDER MANAGEMENT
    // ─────────────────────────────────────────────────────────────────

    async placeOrder(orderData) {
        if (!this.isLoggedIn()) {
            this.showNotification('Please login to place order', 'error');
            return false;
        }

        if (this.cart.length === 0) {
            this.showNotification('Cart is empty', 'error');
            return false;
        }

        const { addressId, notes } = orderData;
        const selectedAddress = this.addresses.find(a => a._id === addressId);

        if (!selectedAddress) {
            this.showNotification('Please select a delivery address', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    items: this.cart,
                    deliveryAddress: selectedAddress,
                    notes: notes || '',
                    subtotal: this.getCartTotal(),
                    deliveryFee: 50, // ₹50 delivery fee
                    tax: Math.round(this.getCartTotal() * 0.05), // 5% tax
                    total: this.getCartTotal() + 50 + Math.round(this.getCartTotal() * 0.05)
                })
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Order failed', 'error');
                return false;
            }

            this.orders.push(data.order);
            this.clearCart();
            this.showNotification('✅ Order placed successfully!', 'success');
            
            return data.order;
        } catch (e) {
            console.error('Order error:', e);
            this.showNotification('Network error', 'error');
            return false;
        }
    }

    async fetchOrders() {
        if (!this.isLoggedIn()) return [];

        try {
            const response = await fetch(`${API_URL}/orders`, {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });

            if (!response.ok) return [];

            const data = await response.json();
            this.orders = data.orders || [];
            return this.orders;
        } catch (e) {
            console.error('Fetch orders error:', e);
            return [];
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // PROFILE MANAGEMENT
    // ─────────────────────────────────────────────────────────────────

    async updateProfile(userData) {
        if (!this.isLoggedIn()) {
            this.showNotification('Please login first', 'error');
            return false;
        }

        try {
            const response = await fetch(`${API_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const data = await response.json();

            if (!response.ok) {
                this.showNotification(data.message || 'Update failed', 'error');
                return false;
            }

            this.user = data.user;
            this.saveToCache();
            this.updateHeader();
            this.showNotification('✅ Profile updated', 'success');
            return true;
        } catch (e) {
            console.error('Update profile error:', e);
            return false;
        }
    }

    async uploadProfileImage(file) {
        if (!this.isLoggedIn()) return false;

        const formData = new FormData();
        formData.append('image', file);

        try {
            const response = await fetch(`${API_URL}/users/profile-image`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${this.token}` },
                body: formData
            });

            const data = await response.json();

            if (!response.ok) return false;

            this.user.profileImage = data.imageUrl;
            this.saveToCache();
            this.updateHeader();
            this.showNotification('✅ Profile image updated', 'success');
            return true;
        } catch (e) {
            console.error('Upload error:', e);
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // UI MANAGEMENT
    // ─────────────────────────────────────────────────────────────────

    updateHeader() {
        const headerRight = document.querySelector('.header-right');
        if (!headerRight) return;

        const accountSection = document.getElementById('account-section');
        if (!accountSection) {
            console.warn('Account section not found');
            return;
        }

        accountSection.innerHTML = this.isLoggedIn() 
            ? this.createProfileMenu() 
            : this.createLoginButtons();

        this.attachProfileMenuListeners();
    }

    createProfileMenu() {
        const initial = this.user.firstName.charAt(0).toUpperCase();
        const image = this.user.profileImage;

        return `
            <div class="profile-menu-wrapper">
                <button class="profile-btn" id="profile-btn" title="${this.user.name}">
                    ${image 
                        ? `<img src="${image}" alt="Profile" class="profile-image">` 
                        : `<div class="profile-avatar">${initial}</div>`
                    }
                    <i class="fas fa-chevron-down"></i>
                </button>
                <div class="profile-dropdown" id="profile-dropdown" style="display: none;">
                    <div class="dropdown-header">
                        <strong>${this.user.firstName} ${this.user.lastName || ''}</strong>
                        <small>${this.user.email}</small>
                    </div>
                    <a href="#" class="dropdown-item" onclick="userSystem.openProfile(); return false;">
                        <i class="fas fa-user"></i> My Profile
                    </a>
                    <a href="#" class="dropdown-item" onclick="userSystem.openAddresses(); return false;">
                        <i class="fas fa-map-marker-alt"></i> Saved Addresses
                    </a>
                    <a href="orders.html" class="dropdown-item">
                        <i class="fas fa-shopping-bag"></i> My Orders
                    </a>
                    <hr>
                    <a href="#" class="dropdown-item logout" onclick="userSystem.logout(); return false;">
                        <i class="fas fa-sign-out-alt"></i> Logout
                    </a>
                </div>
            </div>
        `;
    }

    createLoginButtons() {
        return `
            <div class="auth-buttons">
                <a href="login.html" class="btn-login">Sign In</a>
                <a href="register.html" class="btn-signup">Sign Up</a>
            </div>
        `;
    }

    attachProfileMenuListeners() {
        if (!this.isLoggedIn()) return;

        const profileBtn = document.getElementById('profile-btn');
        const dropdown = document.getElementById('profile-dropdown');

        if (profileBtn && dropdown) {
            profileBtn.addEventListener('click', () => {
                dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
            });

            document.addEventListener('click', (e) => {
                if (!e.target.closest('.profile-menu-wrapper')) {
                    dropdown.style.display = 'none';
                }
            });
        }
    }

    updateCartUI() {
        const badge = document.getElementById('cart-badge');
        const count = this.getCartItemCount();

        if (badge) {
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }

    openProfile() {
        // Redirect to profile page or open modal
        window.location.href = 'profile.html';
    }

    openAddresses() {
        // Redirect to addresses page or open modal
        window.location.href = 'addresses.html';
    }

    // ─────────────────────────────────────────────────────────────────
    // UTILITIES
    // ─────────────────────────────────────────────────────────────────

    saveToCache() {
        localStorage.setItem('sujiswad_user', JSON.stringify(this.user));
        localStorage.setItem('sujiswad_token', this.token);
        localStorage.setItem('sujiswad_cart', JSON.stringify(this.cart));
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    isValidPhone(phone) {
        return /^\+?[\d\s\-()]{10,}$/.test(phone);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(notification);
        notification.style.animation = 'slideIn 0.3s ease';

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    attachEventListeners() {
        // Auto-update cart badge on page visibility change
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                this.updateCartUI();
            }
        });
    }
}

// Initialize global instance
const userSystem = new UserSystem();
