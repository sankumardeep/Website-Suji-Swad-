# 🚀 Backend Setup Guide - Suji Swad

## ✅ What You Need

1. **Node.js** - Download from [nodejs.org](https://nodejs.org/) (v16 or higher)
2. **MongoDB Atlas Account** - Already have it ✅
3. **MongoDB Connection String** - From your Atlas dashboard ✅

---

## 📦 Step 1: Install Dependencies

Open PowerShell in your project folder and run:

```powershell
npm install
```

This will install:
- **express** - Web server framework
- **mongoose** - MongoDB connection and models
- **bcryptjs** - Password hashing for security
- **jsonwebtoken** - JWT token generation
- **cors** - Cross-Origin Resource Sharing
- **dotenv** - Environment variables
- **nodemon** - Auto-restart on file changes (dev only)

---

## 🔐 Step 2: Configure Environment Variables

The `.env` file is already created with your MongoDB connection string.

**Current settings:**
```
MONGO_URI=mongodb+srv://sandeepangreemk:sandeepangreemk@cloud.mongodb.net/SujiSwad?retryWrites=true&w=majority
PORT=5001
JWT_SECRET=suji_swad_secret_key_2026_production_secure
```

✅ **This is ready to use!**

---

## 🏃 Step 3: Start the Server

### Option A: Production Mode (Simple)
```powershell
npm start
```

### Option B: Development Mode (Auto-restart on changes)
```powershell
npm run dev
```

**Expected Output:**
```
╔════════════════════════════════════════╗
║  🍜 Suji Swad Server Running ✅        ║
║  PORT: 5001                            ║
║  MongoDB: Connected                    ║
║  API Base: http://localhost:5001/api   ║
╚════════════════════════════════════════╝
```

---

## 🧪 Step 4: Test the Server

Open a new PowerShell tab and test the health endpoint:

```powershell
# Test if server is running
curl http://localhost:5001/api/health
```

**Expected Response:**
```json
{
  "status": "Server running ✅",
  "timestamp": "2026-01-14T..."
}
```

---

## 📝 Step 5: Test User Signup

Create a new user in PowerShell:

```powershell
# Test Signup
$body = @{
    firstName = "John"
    lastName = "Doe"
    email = "john@example.com"
    phone = "9876543210"
    password = "Password123!"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5001/api/users/signup" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

**Expected Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "9876543210"
  }
}
```

---

## 🔑 Step 6: Test User Login

Login with the same credentials:

```powershell
# Test Login
$body = @{
    email = "john@example.com"
    password = "Password123!"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5001/api/users/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

**Expected Response:** (Same as signup - returns token)

---

## 📊 MongoDB Data Verification

Check your MongoDB to see the stored data:

1. Go to [MongoDB Atlas](https://cloud.mongodb.net)
2. Go to **SujiSwad Database → Collections**
3. You should see:
   - **users** collection with your user document
   - **carts** collection with empty cart
   - **orders** collection (will have orders after placing)

---

## 🎯 What Gets Stored

### User Signup/Login
```javascript
{
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "9876543210",
  password: "hashed_password_bcrypt",  // ✅ Secure hashing
  addresses: [],
  createdAt: Date,
  updatedAt: Date
}
```

### Cart
```javascript
{
  userId: "ObjectId",
  items: [
    {
      id: "item_123",
      name: "Biryani",
      price: 250,
      quantity: 2,
      restaurantId: "rest_001"
    }
  ],
  updatedAt: Date
}
```

### Order
```javascript
{
  userId: "ObjectId",
  items: [...],
  address: {...},
  subtotal: 500,
  tax: 25,
  deliveryFee: 0,
  discount: 100,
  total: 425,
  paymentMethod: "COD",
  status: "Confirmed",
  deliveryTime: Date,
  createdAt: Date
}
```

---

## 🔗 Frontend Integration (Already Done!)

Your frontend (`user-system.js`) is already configured to:
1. ✅ Sign up users → Stores in MongoDB
2. ✅ Login users → Fetches from MongoDB
3. ✅ Add addresses → Stores in MongoDB
4. ✅ Add to cart → Stores in MongoDB
5. ✅ Place orders → Stores in MongoDB

**No changes needed!** Just start the server and test it.

---

## 🌐 All API Endpoints

### Authentication
- `POST /api/users/signup` - Create account
- `POST /api/users/login` - Login
- `GET /api/users/me` - Get current user (requires token)

### Addresses
- `GET /api/addresses` - Get all addresses
- `POST /api/addresses` - Add new address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address
- `PUT /api/addresses/:id/default` - Set default

### Cart
- `GET /api/cart` - Get cart items
- `POST /api/cart/add` - Add to cart
- `PUT /api/cart/update/:id` - Update quantity
- `DELETE /api/cart/remove/:id` - Remove item
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `POST /api/orders` - Place order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id/status` - Update status

### Health
- `GET /api/health` - Check server status

---

## 🐛 Troubleshooting

### Error: "Module not found: mongoose"
```powershell
# Solution: Install dependencies
npm install
```

### Error: "ECONNREFUSED 127.0.0.1:5001"
```powershell
# Server not running. Start it:
npm start
```

### Error: "MongoDB connection failed"
```
Check:
1. MongoDB Atlas credentials in .env file
2. IP Whitelist in MongoDB Atlas (allow 0.0.0.0/0)
3. Database name is "SujiSwad"
4. Connection string is correct
```

### Error: "Duplicate key error"
```
User already exists with that email.
Use a different email for signup testing.
```

---

## 📈 Success Checklist

- [ ] Node.js installed (`node --version` shows v16+)
- [ ] Dependencies installed (`npm install` completed)
- [ ] .env file configured with MongoDB URI
- [ ] Server starts without errors (`npm start`)
- [ ] Health check returns 200 (`curl http://localhost:5001/api/health`)
- [ ] Can signup a user
- [ ] Can login with same credentials
- [ ] Data appears in MongoDB Atlas
- [ ] Can add to cart
- [ ] Can place orders
- [ ] Orders appear in MongoDB

---

## 🚀 Next Steps

1. **Start server:** `npm start`
2. **Test endpoints** using PowerShell or Postman
3. **Open frontend:** Open index.html in browser
4. **Sign up & test:** Create account, add to cart, place order
5. **Check MongoDB:** Verify data is stored

---

## 📞 Quick Commands

```powershell
# Install dependencies
npm install

# Start server (production)
npm start

# Start server (development with auto-restart)
npm run dev

# Test health
curl http://localhost:5001/api/health

# Stop server
# Press Ctrl + C in the PowerShell window
```

---

**Status:** ✅ Backend Ready
**Version:** 1.0.0
**Last Updated:** January 2026

Your Suji Swad backend is production-ready! 🎉
