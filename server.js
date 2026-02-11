const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://sandeepangreemk:sandeepangreemk@cloud.mongodb.net/SujiSwad?retryWrites=true&w=majority';
const JWT_SECRET = process.env.JWT_SECRET || 'suji_swad_secret_key_2026';

mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.log('❌ MongoDB Error:', err));

// ==================== DATABASE MODELS ====================

// User Schema
const userSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    profileImage: { type: String, default: null },
    addresses: [
        {
            _id: mongoose.Schema.Types.ObjectId,
            label: String,
            street: String,
            city: String,
            pincode: String,
            phone: String,
            isDefault: { type: Boolean, default: false }
        }
    ],
    defaultAddressId: { type: mongoose.Schema.Types.ObjectId, default: null },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

// Cart Schema
const cartSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            id: String,
            name: String,
            price: Number,
            quantity: { type: Number, default: 1 },
            restaurantId: String
        }
    ],
    updatedAt: { type: Date, default: Date.now }
});

// Order Schema
const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
        {
            id: String,
            name: String,
            price: Number,
            quantity: Number
        }
    ],
    address: {
        label: String,
        street: String,
        city: String,
        pincode: String,
        phone: String
    },
    subtotal: Number,
    tax: Number,
    deliveryFee: Number,
    discount: Number,
    total: Number,
    paymentMethod: { type: String, enum: ['COD', 'UPI', 'Card', 'Wallet'] },
    status: { type: String, default: 'Confirmed', enum: ['Confirmed', 'Preparing', 'On Way', 'Delivered', 'Cancelled'] },
    specialInstructions: String,
    createdAt: { type: Date, default: Date.now },
    deliveryTime: { type: Date, default: null }
});

// Models
const User = mongoose.model('User', userSchema);
const Cart = mongoose.model('Cart', cartSchema);
const Order = mongoose.model('Order', orderSchema);

// ==================== MIDDLEWARE ====================

// JWT Verification Middleware
const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Invalid token' });
    }
};

// ==================== AUTHENTICATION ROUTES ====================

// SIGNUP
app.post('/api/users/signup', async (req, res) => {
    try {
        const { firstName, lastName, email, phone, password } = req.body;

        // Validation
        if (!firstName || !lastName || !email || !phone || !password) {
            return res.status(400).json({ error: 'All fields required' });
        }

        // Check if user exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const newUser = new User({
            firstName,
            lastName,
            email,
            phone,
            password: hashedPassword
        });

        await newUser.save();

        // Create token
        const token = jwt.sign({ userId: newUser._id }, JWT_SECRET, { expiresIn: '30d' });

        // Create empty cart for user
        await Cart.create({ userId: newUser._id, items: [] });

        res.status(201).json({
            message: 'User created successfully',
            token,
            user: {
                _id: newUser._id,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                email: newUser.email,
                phone: newUser.phone
            }
        });
    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ error: 'Signup failed', details: error.message });
    }
});

// LOGIN
app.post('/api/users/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }

        // Find user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Check password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Create token
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '30d' });

        res.json({
            message: 'Login successful',
            token,
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                addresses: user.addresses
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ error: 'Login failed', details: error.message });
    }
});

// GET CURRENT USER
app.get('/api/users/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({
            _id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            phone: user.phone,
            profileImage: user.profileImage,
            addresses: user.addresses,
            defaultAddressId: user.defaultAddressId
        });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching user', details: error.message });
    }
});

// UPDATE PROFILE
app.put('/api/users/profile', verifyToken, async (req, res) => {
    try {
        const { firstName, lastName, phone } = req.body;

        const user = await User.findByIdAndUpdate(
            req.userId,
            { firstName, lastName, phone, updatedAt: Date.now() },
            { new: true }
        );

        res.json({
            message: 'Profile updated',
            user: {
                _id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Update failed', details: error.message });
    }
});

// ==================== ADDRESS ROUTES ====================

// ADD ADDRESS
app.post('/api/addresses', verifyToken, async (req, res) => {
    try {
        const { label, street, city, pincode, phone, isDefault } = req.body;

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const newAddress = {
            _id: new mongoose.Types.ObjectId(),
            label,
            street,
            city,
            pincode,
            phone,
            isDefault: isDefault || false
        };

        user.addresses.push(newAddress);

        if (isDefault) {
            user.defaultAddressId = newAddress._id;
            user.addresses.forEach(addr => {
                if (addr._id.toString() !== newAddress._id.toString()) {
                    addr.isDefault = false;
                }
            });
        }

        await user.save();

        res.status(201).json({
            message: 'Address added',
            address: newAddress
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to add address', details: error.message });
    }
});

// GET ALL ADDRESSES
app.get('/api/addresses', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        res.json(user.addresses || []);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch addresses', details: error.message });
    }
});

// UPDATE ADDRESS
app.put('/api/addresses/:addressId', verifyToken, async (req, res) => {
    try {
        const { label, street, city, pincode, phone, isDefault } = req.body;
        const { addressId } = req.params;

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const address = user.addresses.find(a => a._id.toString() === addressId);
        if (!address) return res.status(404).json({ error: 'Address not found' });

        address.label = label || address.label;
        address.street = street || address.street;
        address.city = city || address.city;
        address.pincode = pincode || address.pincode;
        address.phone = phone || address.phone;

        if (isDefault) {
            user.defaultAddressId = address._id;
            user.addresses.forEach(addr => {
                addr.isDefault = addr._id.toString() === addressId;
            });
        }

        await user.save();

        res.json({
            message: 'Address updated',
            address
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update address', details: error.message });
    }
});

// DELETE ADDRESS
app.delete('/api/addresses/:addressId', verifyToken, async (req, res) => {
    try {
        const { addressId } = req.params;

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        user.addresses = user.addresses.filter(a => a._id.toString() !== addressId);

        if (user.defaultAddressId?.toString() === addressId) {
            user.defaultAddressId = user.addresses.length > 0 ? user.addresses[0]._id : null;
        }

        await user.save();

        res.json({ message: 'Address deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete address', details: error.message });
    }
});

// SET DEFAULT ADDRESS
app.put('/api/addresses/:addressId/default', verifyToken, async (req, res) => {
    try {
        const { addressId } = req.params;

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        user.addresses.forEach(addr => {
            addr.isDefault = addr._id.toString() === addressId;
        });
        user.defaultAddressId = addressId;

        await user.save();

        res.json({ message: 'Default address set' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to set default address', details: error.message });
    }
});

// ==================== CART ROUTES ====================

// GET CART
app.get('/api/cart', verifyToken, async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.userId });
        if (!cart) {
            cart = await Cart.create({ userId: req.userId, items: [] });
        }
        res.json(cart.items || []);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch cart', details: error.message });
    }
});

// ADD TO CART
app.post('/api/cart/add', verifyToken, async (req, res) => {
    try {
        const { id, name, price, quantity, restaurantId } = req.body;

        let cart = await Cart.findOne({ userId: req.userId });
        if (!cart) {
            cart = await Cart.create({ userId: req.userId, items: [] });
        }

        const existingItem = cart.items.find(item => item.id === id);

        if (existingItem) {
            existingItem.quantity += quantity || 1;
        } else {
            cart.items.push({
                id,
                name,
                price,
                quantity: quantity || 1,
                restaurantId
            });
        }

        cart.updatedAt = Date.now();
        await cart.save();

        res.json({
            message: 'Item added to cart',
            items: cart.items
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to add to cart', details: error.message });
    }
});

// REMOVE FROM CART
app.delete('/api/cart/remove/:itemId', verifyToken, async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await Cart.findOne({ userId: req.userId });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        cart.items = cart.items.filter(item => item.id !== itemId);
        cart.updatedAt = Date.now();
        await cart.save();

        res.json({
            message: 'Item removed from cart',
            items: cart.items
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to remove from cart', details: error.message });
    }
});

// UPDATE CART ITEM
app.put('/api/cart/update/:itemId', verifyToken, async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        const cart = await Cart.findOne({ userId: req.userId });
        if (!cart) return res.status(404).json({ error: 'Cart not found' });

        const item = cart.items.find(i => i.id === itemId);
        if (!item) return res.status(404).json({ error: 'Item not found' });

        if (quantity <= 0) {
            cart.items = cart.items.filter(i => i.id !== itemId);
        } else {
            item.quantity = quantity;
        }

        cart.updatedAt = Date.now();
        await cart.save();

        res.json({
            message: 'Cart updated',
            items: cart.items
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update cart', details: error.message });
    }
});

// CLEAR CART
app.delete('/api/cart/clear', verifyToken, async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.userId });
        if (cart) {
            cart.items = [];
            cart.updatedAt = Date.now();
            await cart.save();
        }

        res.json({ message: 'Cart cleared' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to clear cart', details: error.message });
    }
});

// ==================== ORDER ROUTES ====================

// PLACE ORDER
app.post('/api/orders', verifyToken, async (req, res) => {
    try {
        const { items, address, subtotal, tax, deliveryFee, discount, total, paymentMethod, specialInstructions } = req.body;

        const order = new Order({
            userId: req.userId,
            items,
            address,
            subtotal,
            tax,
            deliveryFee,
            discount,
            total,
            paymentMethod,
            status: 'Confirmed',
            specialInstructions,
            deliveryTime: new Date(Date.now() + 45 * 60000) // 45 minutes from now
        });

        await order.save();

        // Clear cart
        const cart = await Cart.findOne({ userId: req.userId });
        if (cart) {
            cart.items = [];
            cart.updatedAt = Date.now();
            await cart.save();
        }

        res.status(201).json({
            message: 'Order placed successfully',
            order: {
                _id: order._id,
                status: order.status,
                total: order.total,
                items: order.items,
                address: order.address,
                paymentMethod: order.paymentMethod,
                deliveryTime: order.deliveryTime
            }
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to place order', details: error.message });
    }
});

// GET ALL ORDERS
app.get('/api/orders', verifyToken, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.userId }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders', details: error.message });
    }
});

// GET ORDER BY ID
app.get('/api/orders/:orderId', verifyToken, async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId);
        if (!order || order.userId.toString() !== req.userId) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order', details: error.message });
    }
});

// UPDATE ORDER STATUS (For testing/admin purposes)
app.put('/api/orders/:orderId/status', verifyToken, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['Confirmed', 'Preparing', 'On Way', 'Delivered', 'Cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.orderId,
            { status },
            { new: true }
        );

        res.json({
            message: 'Order status updated',
            order
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order', details: error.message });
    }
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
    res.json({ status: 'Server running ✅', timestamp: new Date() });
});

// ==================== ERROR HANDLING ====================

app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Internal server error', details: err.message });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════╗
║  🍜 Suji Swad Server Running ✅        ║
║  PORT: ${PORT}                              ║
║  MongoDB: Connected                    ║
║  API Base: http://localhost:${PORT}/api  ║
╚════════════════════════════════════════╝
    `);
});

module.exports = app;
