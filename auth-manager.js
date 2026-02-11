// Authentication and User Management System
const API_URL = 'http://localhost:5001/api';

class AuthManager {
    constructor() {
        this.currentUser = null;
        this.token = null;
        this.init();
    }
    
    init() {
        // Load token and user from localStorage on page load
        const savedToken = localStorage.getItem('authToken');
        const savedUser = localStorage.getItem('currentUser');
        console.log('=== AUTH MANAGER INIT ===');
        console.log('Saved token from localStorage:', savedToken);
        console.log('Saved user from localStorage:', savedUser);
        
        if (savedToken) {
            this.token = savedToken;
            console.log('Token loaded:', this.token);
            
            // Load user from localStorage immediately for UI update
            if (savedUser) {
                try {
                    this.currentUser = JSON.parse(savedUser);
                    console.log('User loaded from localStorage:', this.currentUser);
                    this.updateUI(); // Update UI immediately
                } catch (e) {
                    console.error('Error parsing saved user:', e);
                }
            }
            
            // Then fetch fresh user data from server
            this.fetchCurrentUser();
        } else {
            console.log('No token found in localStorage');
            // Still try to load user from localStorage if available (for offline)
            if (savedUser) {
                try {
                    this.currentUser = JSON.parse(savedUser);
                    this.updateUI();
                } catch (e) {
                    console.error('Error parsing saved user:', e);
                }
            }
        }
        
        // Handle login form submission
        const modernAuthForm = document.querySelector('.modern-auth-form');
        if (modernAuthForm) {
            // Check if this is a login form (has password but no first-name)
            if (!modernAuthForm.querySelector('#first-name')) {
                modernAuthForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleLogin(modernAuthForm);
                });
            }
        }
        
        // Handle register form submission
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegister(registerForm);
            });
        }
        
        // Handle logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.logout();
            });
        }
        
        // Handle profile dropdown toggle
        const accountSection = document.getElementById('account-section');
        if (accountSection) {
            accountSection.addEventListener('click', (e) => {
                if (this.currentUser && !e.target.closest('.profile-dropdown')) {
                    const dropdown = document.getElementById('profile-dropdown');
                    if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    }
                }
            });
        }
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            const accountSection = document.getElementById('account-section');
            const profileDropdown = document.getElementById('profile-dropdown');
            if (accountSection && profileDropdown && 
                !accountSection.contains(e.target) && 
                profileDropdown.style.display === 'block') {
                profileDropdown.style.display = 'none';
            }
        });
    }
    
    async handleLogin(form) {
        const email = form.querySelector('#email')?.value;
        const password = form.querySelector('#password')?.value;
        
        console.log('=== LOGIN ATTEMPT ===');
        console.log('Email:', email);
        console.log('Password:', password ? '****' : 'empty');
        
        if (!email || !password) {
            this.showErrorPopup('Please enter both email and password');
            return;
        }
        
        try {
            console.log('Sending login request to:', `${API_URL}/auth/login`);
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            console.log('Login response status:', response.status);
            const data = await response.json();
            console.log('Login response data:', data);
            
            if (!response.ok) {
                console.error('Login failed:', data.error);
                this.showErrorPopup(data.error || 'Login failed');
                return;
            }
            
            // Save token and user
            this.token = data.token;
            this.currentUser = data.user;
            
            console.log('Token received:', this.token);
            console.log('User received:', this.currentUser);
            
            localStorage.setItem('authToken', this.token);
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            console.log('Token saved to localStorage');
            
            // Update UI
            this.updateUI();
            
            // Redirect to home page
            window.location.href = 'index.html';
        } catch (error) {
            console.error('Login error:', error);
            this.showErrorPopup('Network error. Please try again.');
        }
    }
    
    async handleRegister(form) {
        const firstName = form.querySelector('#first-name')?.value;
        const lastName = form.querySelector('#last-name')?.value;
        const email = form.querySelector('#email')?.value;
        const phone = form.querySelector('#phone')?.value;
        const password = form.querySelector('#password')?.value;
        
        if (!firstName || !email || !password) {
            this.showErrorPopup('Please fill in all required fields');
            return;
        }
        
        // Validate password strength
        if (password.length < 8) {
            this.showErrorPopup('Password must be at least 8 characters long');
            return;
        }
        
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    firstName,
                    lastName: lastName || '',
                    email,
                    phone: phone || '',
                    password
                })
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                this.showErrorPopup(data.error || 'Registration failed. Email may already be in use.');
                return;
            }
            
            // Save token and user
            this.token = data.token;
            this.currentUser = data.user;
            
            console.log('Registration successful:', this.currentUser);
            
            localStorage.setItem('authToken', this.token);
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            // Show success message
            this.showSuccessPopup('Account created successfully! Redirecting...');
            
            // Update UI
            this.updateUI();
            
            // Redirect to home page after short delay
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        } catch (error) {
            console.error('Register error:', error);
            this.showErrorPopup('Network error. Please check your connection and try again.');
        }
    }
    
    async fetchCurrentUser() {
        console.log('=== FETCH CURRENT USER ===');
        console.log('Token:', this.token);
        
        try {
            const response = await fetch(`${API_URL}/auth/me`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });
            
            console.log('Response status:', response.status);
            console.log('Response ok:', response.ok);
            
            if (!response.ok) {
                // Token invalid or expired
                console.log('Token invalid, logging out');
                this.logout();
                return;
            }
            
            this.currentUser = await response.json();
            console.log('Current user loaded:', this.currentUser);
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            this.updateUI();
        } catch (error) {
            console.error('Fetch current user error:', error);
            this.logout();
        }
    }
    
    logout() {
        this.currentUser = null;
        this.token = null;
        localStorage.removeItem('currentUser');
        localStorage.removeItem('authToken');
        localStorage.removeItem('cart');
        this.updateUI();
        
        // Redirect to login if on a protected page
        if (window.location.pathname.includes('cart.html') || 
            window.location.pathname.includes('profile')) {
            window.location.href = 'login.html';
        } else {
            // Just refresh the page to update UI
            window.location.reload();
        }
    }
    
    updateUI() {
        const accountLink = document.getElementById('account-link');
        const profileDropdown = document.getElementById('profile-dropdown');
        const accountSection = document.getElementById('account-section');
        const profileAvatar = document.getElementById('profile-avatar');
        const profileInitial = document.getElementById('profile-initial');
        const profileName = document.getElementById('profile-name');
        const profileEmail = document.getElementById('profile-email');
        
        // Update all account links/icons across the site
        const allAccountLinks = document.querySelectorAll('a[href="login.html"]');
        const allAccountIcons = document.querySelectorAll('.account-icon-btn, .fa-user');
        
        if (this.currentUser) {
            // User is logged in - show profile
            const user = typeof this.currentUser === 'string' ? JSON.parse(this.currentUser) : this.currentUser;
            const firstName = user.firstName || user.name?.split(' ')[0] || 'U';
            const lastName = user.lastName || user.name?.split(' ')[1] || '';
            const fullName = user.name || `${firstName} ${lastName}`.trim() || 'User';
            const email = user.email || 'user@example.com';
            const initial = firstName.charAt(0).toUpperCase();
            
            // Update profile dropdown
            if (profileName) profileName.textContent = fullName;
            if (profileEmail) profileEmail.textContent = email;
            if (profileInitial) profileInitial.textContent = initial;
            
            // Show profile avatar button instead of login link
            if (accountLink) {
                accountLink.style.display = 'none';
            }
            
            // Create or update profile avatar button
            let profileAvatarBtn = document.getElementById('profile-avatar-btn');
            if (!profileAvatarBtn && accountSection) {
                profileAvatarBtn = document.createElement('button');
                profileAvatarBtn.id = 'profile-avatar-btn';
                profileAvatarBtn.className = 'profile-avatar-btn-modern';
                profileAvatarBtn.innerHTML = `<span class="profile-avatar-initial">${initial}</span>`;
                profileAvatarBtn.setAttribute('aria-label', 'Account');
                accountSection.appendChild(profileAvatarBtn);
                
                profileAvatarBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const dropdown = document.getElementById('profile-dropdown');
                    if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    }
                });
            } else if (profileAvatarBtn) {
                profileAvatarBtn.querySelector('.profile-avatar-initial').textContent = initial;
            }
            
            // Update all account icons to show avatar
            allAccountIcons.forEach(icon => {
                if (icon.closest('a[href="login.html"]')) {
                    const parent = icon.closest('a');
                    if (parent && !parent.id.includes('profile')) {
                        parent.style.display = 'none';
                    }
                }
            });
            
            // Update or create profile avatar button in header
            let profileAvatarBtn = document.getElementById('profile-avatar-btn');
            if (!profileAvatarBtn && accountSection) {
                // Remove the login link if it exists
                if (accountLink) {
                    accountLink.style.display = 'none';
                }
                
                // Create profile avatar button
                profileAvatarBtn = document.createElement('button');
                profileAvatarBtn.id = 'profile-avatar-btn';
                profileAvatarBtn.className = 'profile-avatar-btn-modern account-icon-btn';
                profileAvatarBtn.innerHTML = `<span class="profile-avatar-initial">${initial}</span>`;
                profileAvatarBtn.setAttribute('aria-label', 'Account');
                profileAvatarBtn.style.cssText = 'width: 40px; height: 40px; border-radius: 50%; background: var(--gradient-primary); border: 2px solid white; color: white; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s ease; box-shadow: var(--shadow-md); padding: 0; font-weight: 700; font-size: 16px;';
                
                accountSection.insertBefore(profileAvatarBtn, accountLink);
                
                profileAvatarBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const dropdown = document.getElementById('profile-dropdown');
                    if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    }
                });
            } else if (profileAvatarBtn) {
                // Update existing avatar
                const initialSpan = profileAvatarBtn.querySelector('.profile-avatar-initial');
                if (initialSpan) {
                    initialSpan.textContent = initial;
                } else {
                    profileAvatarBtn.innerHTML = `<span class="profile-avatar-initial">${initial}</span>`;
                }
            }
            
            // Hide login link
            if (accountLink) {
                accountLink.style.display = 'none';
            }
            
            if (profileDropdown) {
                profileDropdown.style.display = 'none'; // Hidden by default, shown on click
                
                // Update profile info
                const profileInitial = document.getElementById('profile-initial');
                const profileName = document.getElementById('profile-name');
                const profileEmail = document.getElementById('profile-email');
                const profileAvatar = document.getElementById('profile-avatar');
                
                const initial = (this.currentUser.firstName || 'U')[0].toUpperCase();
                const name = `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim();
                
                if (profileInitial) {
                    profileInitial.textContent = initial;
                }
                if (profileName) {
                    profileName.textContent = name;
                }
                if (profileEmail) {
                    profileEmail.textContent = this.currentUser.email;
                }
                if (profileAvatar) {
                    profileAvatar.setAttribute('title', name);
                }
            }
            
            // Update account section to show profile avatar
            const initial = (this.currentUser.firstName || 'U')[0].toUpperCase();
            const name = `${this.currentUser.firstName || ''} ${this.currentUser.lastName || ''}`.trim();
            
            accountSection.innerHTML = `
                <div class="profile-avatar-btn" id="profile-avatar-btn">
                    <div class="profile-avatar-small" id="profile-avatar-small">
                        <span>${initial}</span>
                    </div>
                </div>
                <div class="profile-dropdown" id="profile-dropdown">
                    <div class="profile-header">
                        <div class="profile-avatar" id="profile-avatar">
                            <span id="profile-initial">${initial}</span>
                        </div>
                        <div class="profile-info">
                            <span class="profile-name" id="profile-name">${name}</span>
                            <span class="profile-email" id="profile-email">${this.currentUser.email}</span>
                        </div>
                    </div>
                    <div class="profile-menu">
                        <a href="#" class="profile-menu-item">
                            <i class="fas fa-user"></i>
                            <span data-i18n="myAccount">My Account</span>
                        </a>
                        <a href="orders.html" class="profile-menu-item">
                            <i class="fas fa-shopping-bag"></i>
                            <span data-i18n="myOrders">My Orders</span>
                        </a>
                        <a href="#" class="profile-menu-item" id="logout-btn">
                            <i class="fas fa-sign-out-alt"></i>
                            <span data-i18n="logout">Logout</span>
                        </a>
                    </div>
                </div>
            `;
            
            // Re-attach event listeners
            const logoutBtn = document.getElementById('logout-btn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.logout();
                });
            }
            
            const profileAvatarBtn = document.getElementById('profile-avatar-btn');
            if (profileAvatarBtn) {
                profileAvatarBtn.addEventListener('click', () => {
                    const dropdown = document.getElementById('profile-dropdown');
                    if (dropdown) {
                        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                    }
                });
            }
        } else {
            // User is not logged in - show sign in link
            const profileAvatarBtn = document.getElementById('profile-avatar-btn');
            if (profileAvatarBtn) {
                profileAvatarBtn.remove();
            }
            
            if (accountLink) {
                accountLink.style.display = 'flex';
            }
            if (profileDropdown) {
                profileDropdown.style.display = 'none';
            }
        }
    }
    
    showErrorPopup(message) {
        // Create error popup
        const popup = document.createElement('div');
        popup.className = 'error-popup';
        popup.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: #f8d7da;
            border: 1px solid #f5c6cb;
            border-radius: 12px;
            padding: 16px 24px;
            color: #721c24;
            z-index: 10000;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            font-weight: 500;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
            display: flex;
            align-items: center;
            gap: 12px;
        `;
        popup.innerHTML = `<i class="fas fa-exclamation-circle" style="font-size: 20px;"></i><span>${message}</span>`;
        
        document.body.appendChild(popup);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            popup.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => popup.remove(), 300);
        }, 5000);
    }
    
    showSuccessPopup(message) {
        // Create success popup
        const popup = document.createElement('div');
        popup.className = 'success-popup';
        popup.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            animation: slideInRight 0.3s ease;
            font-weight: 500;
            max-width: 400px;
        `;
        popup.innerHTML = `<i class="fas fa-check-circle" style="font-size: 20px;"></i><span>${message}</span>`;
        document.body.appendChild(popup);
        
        setTimeout(() => {
            popup.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => popup.remove(), 300);
        }, 3000);
    }
    
    getCurrentUser() {
        return this.currentUser;
    }
    
    getToken() {
        return this.token;
    }
    
    isLoggedIn() {
        return this.currentUser !== null && this.token !== null;
    }
    
    getAuthHeader() {
        if (this.token) {
            return { 'Authorization': `Bearer ${this.token}` };
        }
        return {};
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize auth manager
const authManager = new AuthManager();






