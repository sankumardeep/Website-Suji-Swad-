# 🗄️ MongoDB Setup Guide for Suji Swad

## ✅ Your MongoDB Connection is Ready!

From your screenshot, you have:
- **Cluster:** SujiSwad
- **Database:** SujiSwad
- **Collections:** admin, local, sample_mflix, test
- **Status:** Connected ✅

---

## 📝 What Happens When Server Runs

### First Time Signup
```
User clicks "Sign Up" 
    ↓
Frontend sends data to server
    ↓
Server validates data
    ↓
Server hashes password with bcrypt
    ↓
Server stores user in MongoDB
    ↓
Server creates empty cart in MongoDB
    ↓
Server generates JWT token
    ↓
Frontend saves token to localStorage
    ↓
User logged in ✅
```

### Later Logins
```
User clicks "Login"
    ↓
Frontend sends email + password to server
    ↓
Server finds user in MongoDB
    ↓
Server compares password with hashed version
    ↓
If match: Generate new JWT token
    ↓
Frontend saves token to localStorage
    ↓
User logged in ✅
```

---

## 🔍 Collections That Will Be Created

When you run the server, these collections are automatically created:

### 1. `users` Collection
```javascript
{
  _id: ObjectId("..."),
  firstName: "John",
  lastName: "Doe",
  email: "john@example.com",
  phone: "9876543210",
  password: "$2a$10$...", // Hashed with bcrypt
  profileImage: null,
  addresses: [
    {
      _id: ObjectId("..."),
      label: "Home",
      street: "123 Main St",
      city: "Bangalore",
      pincode: "560001",
      phone: "9876543210",
      isDefault: true
    }
  ],
  defaultAddressId: ObjectId("..."),
  createdAt: ISODate("2026-01-14T..."),
  updatedAt: ISODate("2026-01-14T...")
}
```

### 2. `carts` Collection
```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."), // References user
  items: [
    {
      id: "item_123",
      name: "Biryani",
      price: 250,
      quantity: 2,
      restaurantId: "rest_001"
    }
  ],
  updatedAt: ISODate("2026-01-14T...")
}
```

### 3. `orders` Collection
```javascript
{
  _id: ObjectId("..."),
  userId: ObjectId("..."), // References user
  items: [
    {
      id: "item_123",
      name: "Biryani",
      price: 250,
      quantity: 2
    }
  ],
  address: {
    label: "Home",
    street: "123 Main St",
    city: "Bangalore",
    pincode: "560001",
    phone: "9876543210"
  },
  subtotal: 500,
  tax: 25,
  deliveryFee: 0,
  discount: 100,
  total: 425,
  paymentMethod: "COD",
  status: "Confirmed",
  specialInstructions: "No onion please",
  createdAt: ISODate("2026-01-14T..."),
  deliveryTime: ISODate("2026-01-14T...+45min")
}
```

---

## 🔐 Security Features

### Password Hashing
Your passwords are **never stored in plain text**:
1. User enters password: `"Password123!"`
2. Server hashes with bcrypt: `$2a$10$kSvVV...` (irreversible)
3. When login: Compare hashed version with input
4. **Original password never stored** ✅

### JWT Tokens
- Token issued on successful login: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- Token valid for **30 days**
- Token includes userId securely encrypted
- Token sent in every request header: `Authorization: Bearer <token>`

### Database Access
- Only authenticated requests (with valid token) can:
  - View user data
  - Add/edit/delete addresses
  - Access cart and orders
- Invalid token = `401 Unauthorized` response

---

## 🧪 Testing Data in MongoDB

### View Collections in MongoDB Atlas

1. **Go to MongoDB Atlas:** https://cloud.mongodb.net
2. **Select:** SujiSwad cluster → SujiSwad database
3. **Click Collections** tab
4. You'll see:
   - ✅ `users` - All registered users
   - ✅ `carts` - User shopping carts
   - ✅ `orders` - All placed orders

### View a User Document
1. Click `users` collection
2. You'll see documents like:
```
{
  "_id" : ObjectId("..."),
  "firstName" : "John",
  "lastName" : "Doe",
  "email" : "john@example.com",
  "phone" : "9876543210",
  "password" : "$2a$10$...",
  "addresses" : [ ],
  "createdAt" : ISODate("2026-01-14T..."),
  "updatedAt" : ISODate("2026-01-14T...")
}
```

---

## 🗑️ Database Management

### Clear a Collection (Delete all documents)

**Option 1: Using MongoDB Atlas**
1. Go to Collections
2. Click on collection
3. Click "..." menu → "Drop collection"

**Option 2: Using Command Line**
```powershell
# Connect to MongoDB
mongodb --uri "mongodb+srv://sandeepangreemk:sandeepangreemk@cloud.mongodb.net/SujiSwad"

# Delete all users
db.users.deleteMany({})

# Delete all carts
db.carts.deleteMany({})

# Delete all orders
db.orders.deleteMany({})
```

### Backup Data

```powershell
# Export users to file
mongodump --uri="mongodb+srv://sandeepangreemk:sandeepangreemk@cloud.mongodb.net/SujiSwad" `
  --collection=users `
  --out=./backup
```

### Restore Data

```powershell
# Import users from backup
mongorestore --uri="mongodb+srv://sandeepangreemk:sandeepangreemk@cloud.mongodb.net/SujiSwad" `
  ./backup/SujiSwad/users.bson
```

---

## 📊 Query Examples

### Find User by Email
```javascript
db.users.findOne({ email: "john@example.com" })
```

### Get All Orders for a User
```javascript
db.orders.find({ userId: ObjectId("...") })
```

### Count Total Users
```javascript
db.users.countDocuments()
```

### Get Orders with Status "Delivered"
```javascript
db.orders.find({ status: "Delivered" })
```

### Get Average Order Value
```javascript
db.orders.aggregate([
  { $group: { _id: null, avgTotal: { $avg: "$total" } } }
])
```

---

## 📈 Indexes for Performance

When you run the server first time, indexes are automatically created:

```javascript
// Unique email index (prevents duplicate accounts)
db.users.createIndex({ email: 1 }, { unique: true })

// User ID index (for finding user data)
db.carts.createIndex({ userId: 1 })
db.orders.createIndex({ userId: 1 })

// Status index (for order tracking)
db.orders.createIndex({ status: 1 })

// Created date index (for sorting)
db.orders.createIndex({ createdAt: -1 })
```

---

## ✅ Data Integrity Checks

### Check User Was Stored
```powershell
# Login to MongoDB Atlas
# Go to SujiSwad database → users collection
# Should see documents after signup
```

### Verify Password is Hashed
```powershell
# In MongoDB Atlas, view a user
# Password field should look like: $2a$10$...
# NOT plain text ✅
```

### Check Cart is Created
```powershell
# Go to carts collection
# Should have one cart per user
# Even if empty: { userId: "...", items: [] }
```

### Verify Orders are Saved
```powershell
# Go to orders collection
# After placing order, document appears here
# Should have all details (items, address, total, etc.)
```

---

## 🔄 Data Synchronization

Your frontend and backend are synchronized:

```
LocalStorage                    MongoDB
(Instant)                       (Persisted)

User signs up   ────────→ Server stores in MongoDB
                ←────────────── Returns JWT token
                           ✅ Data persisted 4ever

User logs in    ────────→ Server verifies credentials
                ←────────────── Returns data + token
                           ✅ User verified

Add to cart     ────────→ Server updates cart
                ←────────────── Returns updated items
                           ✅ Cart saved

Place order     ────────→ Server saves order
                ←────────────── Returns order ID
                           ✅ Order persisted
```

---

## 🛡️ Data Privacy

### What's Encrypted?
- ✅ Passwords (bcrypt)
- ✅ JWT tokens (signed with secret)
- ✅ Transmission (use HTTPS in production)

### What's Not Encrypted?
- ❌ Email (searchable, needed for login)
- ❌ Phone (needed for delivery)
- ❌ Addresses (needed for orders)
- ❌ Order details (needed for history)

**In production, encrypt sensitive fields with field-level encryption**

---

## 📋 Data Retention Policy

Default data retention:
- **Users:** Permanent (until deleted)
- **Carts:** Until cleared (auto-clear on order)
- **Orders:** Permanent (history)
- **Addresses:** Until deleted

**For GDPR compliance, implement:**
- ✅ User data deletion (cascade delete)
- ✅ Data export (user can download their data)
- ✅ Audit logs (track access)

---

## 🔧 Troubleshooting

### Users Not Saving to MongoDB
```
Check:
1. MongoDB URI in .env file is correct
2. Database name is "SujiSwad"
3. Server console shows "MongoDB: Connected"
4. No errors in server output
5. Collections exist in MongoDB Atlas
```

### Can Login but Data Disappears
```
Check:
1. Cart is separate collection (check carts collection)
2. Addresses stored in user document (check users)
3. Orders in orders collection
4. User ID matches across collections
```

### Duplicate User Error
```
Solution:
1. Use different email for each signup test
2. Or delete collection: db.users.deleteMany({})
3. Or change email in MongoDB Atlas directly
```

---

## 📞 MongoDB Atlas Support

- **Status:** https://status.mongodb.com
- **Docs:** https://docs.mongodb.com
- **Support:** https://support.mongodb.com

---

**Status:** ✅ MongoDB Ready
**Collections:** Will be created automatically
**Backup:** Regular backups recommended
**Last Updated:** January 2026

Your data is safe and secure! 🔐
