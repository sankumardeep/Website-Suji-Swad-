# 🚀 Suji Swad Quick Reference Guide

## 📚 File Guide

### Must-Have Core Files
```
user-system.js          ← Main system class (include on all pages!)
premium-ui.css          ← Styling (link in <head> of all pages)
main.js                 ← Existing app logic (keep it!)
```

### Page Files
```
index.html              ← Homepage (update navbar)
login-new.html          ← Login page
register-new.html       ← Sign-up page
profile.html            ← User profile
addresses.html          ← Address management
checkout.html           ← Checkout flow
order-success.html      ← Order confirmation
about.html              ← About Us (UPDATED)
```

---

## 🔌 How to Use UserSystem

### Initialize (automatic on all pages with script)
```javascript
// Just include the script and userSystem is ready!
<script src="user-system.js"></script>
```

### Check if User Logged In
```javascript
if (userSystem.isLoggedIn()) {
    const user = userSystem.getCurrentUser();
    console.log(user.firstName, user.email);
}
```

### Signup
```javascript
const success = await userSystem.signup({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+91 98765 43210',
    password: 'SecurePass123!'
});
```

### Login
```javascript
const success = await userSystem.login(
    'john@example.com',
    'SecurePass123!'
);
```

### Add to Cart
```javascript
userSystem.addToCart({
    id: 'item123',
    name: 'Margherita Pizza',
    price: 299,
    quantity: 1,
    restaurantId: 'rest123'
});
```

### Get Cart
```javascript
const items = userSystem.getCart();
items.forEach(item => {
    console.log(item.name, item.quantity);
});
```

### Add Address
```javascript
await userSystem.addAddress({
    label: 'Home',
    street: '123 Main Street',
    city: 'Mumbai',
    pincode: '400001',
    phone: '+91 98765 43210',
    isDefault: true
});
```

### Place Order
```javascript
const success = await userSystem.placeOrder({
    addressId: 'addr123',
    paymentMethod: 'cod',  // or 'upi', 'card', 'wallet'
    items: cart,
    subtotal: 500,
    tax: 25,
    deliveryFee: 0,
    discount: 0,
    total: 525
});
```

### Show Notification
```javascript
userSystem.showNotification('Order placed!', 'success');
// Types: 'success', 'error', 'info'
```

---

## 🎨 Styling Classes

### Colors
```css
.orange-primary { color: #FF6B35; }
.blue-secondary { color: #004E89; }
.cyan-accent { color: #1AC8ED; }
.dark-text { color: #0F172A; }
.gray-text { color: #64748B; }
```

### Common Elements
```html
<!-- Button Primary -->
<button class="btn-edit">Click me</button>

<!-- Button Secondary -->
<button class="btn-cancel">Cancel</button>

<!-- Card -->
<div class="address-card">Content</div>

<!-- Form Input -->
<input type="text" class="form-control">

<!-- Badge -->
<span class="badge">New</span>
```

---

## 🔄 API Integration Points

### In user-system.js, these endpoints are used:
```javascript
// Change API_URL if backend is on different port
const API_URL = 'http://localhost:5001/api';

// Make sure your backend has these endpoints:
POST   /users/signup              ← User registration
POST   /users/login               ← User authentication
POST   /users/verify              ← Token verification
PUT    /users/profile             ← Update profile
POST   /users/profile/image       ← Upload avatar
GET    /users/addresses           ← Get addresses
POST   /users/addresses           ← Add address
PUT    /users/addresses/:id       ← Update address
DELETE /users/addresses/:id       ← Delete address
GET    /cart                      ← Get cart
POST   /cart/items                ← Add to cart
DELETE /cart/items/:id            ← Remove from cart
DELETE /cart                      ← Clear cart
POST   /orders                    ← Place order
GET    /orders                    ← Get orders
```

---

## 📱 Navigation Setup

### Update Your Navbar
```html
<nav class="navbar">
    <div class="nav-left">
        <h1 class="logo">🍽️ Suji Swad</h1>
    </div>
    <div class="nav-right">
        <a href="index.html">Home</a>
        <a href="about.html">About</a>
        
        <!-- Logged Out -->
        <a href="login-new.html" id="login-link">Login</a>
        <a href="register-new.html" id="signup-link">Sign Up</a>
        
        <!-- Logged In -->
        <a href="profile.html" id="profile-link" style="display:none;">Profile</a>
        <a href="addresses.html" id="addresses-link" style="display:none;">Addresses</a>
        
        <!-- Cart -->
        <a href="checkout.html">
            <i class="fas fa-shopping-cart"></i>
            <span class="cart-badge">0</span>
        </a>
    </div>
</nav>

<script src="user-system.js"></script>
<script>
    document.addEventListener('DOMContentLoaded', () => {
        const isLoggedIn = userSystem.isLoggedIn();
        
        if (isLoggedIn) {
            document.getElementById('login-link').style.display = 'none';
            document.getElementById('signup-link').style.display = 'none';
            document.getElementById('profile-link').style.display = 'inline';
            document.getElementById('addresses-link').style.display = 'inline';
        }
    });
</script>
```

---

## 🧪 Quick Testing

### Test Signup
1. Go to `/register-new.html`
2. Fill form: John, Doe, john@test.com, 9876543210, Password123!
3. Click Create Account
4. Should redirect to home

### Test Login
1. Go to `/login-new.html`
2. Email: john@test.com, Password: Password123!
3. Click Sign In
4. Should redirect to home, show profile icon

### Test Cart
1. Add item: `userSystem.addToCart({id: '1', name: 'Pizza', price: 299, quantity: 1})`
2. Check badge updates
3. Refresh page - cart persists
4. Go to checkout

### Test Address
1. Go to profile → Addresses
2. Click "Add New Address"
3. Fill: Home, 123 Main St, Mumbai, 400001, 9876543210
4. Save address
5. Go to checkout - address available

### Test Checkout
1. Add item to cart
2. Go to checkout
3. Select address
4. Select payment method
5. Apply promo: WELCOME (₹100 off)
6. Click Place Order
7. Should show success page

---

## 🐛 Common Issues & Fixes

### Cart Not Showing
```javascript
// Check localStorage
console.log(localStorage.getItem('sujiswad_cart'));

// If empty, add manually
userSystem.addToCart({id: '1', name: 'Test', price: 100, quantity: 1});
```

### User Not Logged In
```javascript
// Check token
console.log(localStorage.getItem('sujiswad_token'));

// Check user
console.log(localStorage.getItem('sujiswad_user'));

// Manually clear
localStorage.removeItem('sujiswad_user');
localStorage.removeItem('sujiswad_token');
```

### API Connection Failed
```javascript
// Check backend running
// Check API_URL in user-system.js matches your backend

// From browser console:
fetch('http://localhost:5001/api/users/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({email: 'test@test.com', password: 'test'})
})
.then(r => r.json())
.then(d => console.log(d))
.catch(e => console.error(e));
```

### Addresses Not Loading
```javascript
// Check if user has addresses
const user = userSystem.getCurrentUser();
console.log(user.addresses);

// If empty, add one
await userSystem.addAddress({
    label: 'Home',
    street: '123 Main',
    city: 'Mumbai',
    pincode: '400001',
    phone: '9876543210',
    isDefault: true
});
```

---

## 📊 Data Structure Reference

### User Object
```javascript
{
    _id: "507f1f77bcf86cd799439011",
    firstName: "John",
    lastName: "Doe",
    email: "john@example.com",
    phone: "+91 98765 43210",
    profileImage: "https://...",
    addresses: [
        {
            id: "addr1",
            label: "Home",
            street: "123 Main St",
            city: "Mumbai",
            pincode: "400001",
            phone: "9876543210",
            isDefault: true
        }
    ],
    cart: [
        {
            id: "item1",
            name: "Pizza",
            price: 299,
            quantity: 2,
            restaurantId: "rest1"
        }
    ],
    orders: [
        {
            id: "ord1",
            items: [...],
            total: 625,
            status: "delivered",
            createdAt: "2024-01-15T10:30:00Z"
        }
    ],
    createdAt: "2024-01-10T08:00:00Z"
}
```

### Cart Item
```javascript
{
    id: "item123",
    name: "Margherita Pizza",
    price: 299,
    quantity: 2,
    restaurantId: "rest123",
    image: "https://...",
    description: "Classic pizza"
}
```

### Order Object
```javascript
{
    _id: "607f1f77bcf86cd799439012",
    userId: "507f1f77bcf86cd799439011",
    addressId: "addr1",
    items: [
        {id: "item1", name: "Pizza", price: 299, quantity: 2}
    ],
    subtotal: 598,
    tax: 30,
    deliveryFee: 40,
    discount: 100,
    total: 568,
    paymentMethod: "cod",
    status: "confirmed",
    specialInstructions: "Ring twice",
    createdAt: "2024-01-15T10:30:00Z"
}
```

---

## 💡 Pro Tips

### Tip 1: Always Check Login Status
```javascript
if (!userSystem.isLoggedIn()) {
    window.location.href = 'login-new.html';
}
```

### Tip 2: Cache User Data
```javascript
const user = userSystem.getCurrentUser();
// Don't call this in loops - cache the result!
user.addresses.forEach(addr => {...});
```

### Tip 3: Handle Async/Await
```javascript
// Good
const success = await userSystem.addAddress(data);
if (success) {
    // address added
}

// Bad - missing await
const success = userSystem.addAddress(data);
// success might not be ready yet!
```

### Tip 4: Show Feedback
```javascript
// Always show user feedback after actions
await userSystem.updateProfile(data);
userSystem.showNotification('Profile updated!', 'success');
```

### Tip 5: Validate Before Submit
```javascript
// Check all required fields
if (!email || !password) {
    userSystem.showNotification('Fill all fields', 'error');
    return;
}

// Then proceed
const success = await userSystem.login(email, password);
```

---

## 🚀 Deployment Checklist

- [ ] All JavaScript files included
- [ ] All CSS files linked
- [ ] API_URL points to production backend
- [ ] HTTPS enabled
- [ ] CORS configured on backend
- [ ] Database backups setup
- [ ] Error logging configured
- [ ] Performance monitoring setup
- [ ] Security headers added
- [ ] Rate limiting enabled
- [ ] Tested on mobile
- [ ] Tested in multiple browsers
- [ ] Tested with real data
- [ ] Created admin dashboard (optional)
- [ ] Setup email notifications (optional)

---

## 📞 Quick Support Commands

```javascript
// Check entire app state
console.log('User:', userSystem.getCurrentUser());
console.log('Cart:', userSystem.getCart());
console.log('LoggedIn:', userSystem.isLoggedIn());

// Clear all data (emergency)
localStorage.clear();

// Check API status
fetch('http://localhost:5001/api/health').then(r => r.json()).then(console.log);

// See all localStorage
Object.keys(localStorage).forEach(key => {
    console.log(key, localStorage.getItem(key));
});
```

---

**Last Updated**: 2024
**Version**: 1.0.0
**Status**: Production Ready ✅
