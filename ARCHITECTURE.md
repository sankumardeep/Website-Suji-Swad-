# 🎯 Suji Swad User Flow & Architecture

## 📊 Complete User Journey Map

```
┌─────────────────────────────────────────────────────────────────────┐
│                    SUJI SWAD PLATFORM FLOW                          │
└─────────────────────────────────────────────────────────────────────┘

ENTRY POINT
    ↓
┌─────────────────┐
│   index.html    │ ← Homepage with menu
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌──────────┐ ┌──────────────┐
│Not Logged│ │ Already      │
│  In      │ │ Logged In    │
└────┬─────┘ └──────┬───────┘
     │              │
     ├──────┬───────┤
     ↓      ↓       ↓
 ┌────────┐ ┌──────┐ ┌─────────┐
 │Login-  │ │Sign- │ │Browse &  │
 │New.html│ │Up   │ │Add Cart │
 └────────┘ └──────┘ └─────────┘
     │      ↓
     │      │
     └──────┼────────┬────────┐
           ┌┴─────────┤          │
           │         │          │
           ↓         ↓          ↓
      ┌─────────┐ ┌──────┐ ┌──────────┐
      │auth     │ │Save  │ │Manage    │
      │token    │ │Cart  │ │Profile   │
      │valid    │ │items │ │addresses │
      └────┬────┘ └──────┘ └──────────┘
           │
           ├─────────────────────────┐
           │                         │
           ↓                         ↓
    ┌─────────────┐          ┌──────────────┐
    │ cart.html   │          │addresses.html│
    │ (review)    │          │(manage addrs)│
    └──────┬──────┘          └──────────────┘
           │                       ▲
           │                       │
           └───────┬───────────────┘
                   ↓
           ┌──────────────┐
           │checkout.html │ ← Core checkout flow
           └──────┬───────┘
                  │
    ┌─────────────┼──────────────┬─────────────┐
    │             │              │             │
    ↓             ↓              ↓             ↓
┌────────┐   ┌─────────┐   ┌──────────┐  ┌──────┐
│Select  │   │Select   │   │Select    │  │Apply │
│Address │   │Payment  │   │Promo     │  │Code  │
└────────┘   └─────────┘   └──────────┘  └──────┘
    │             │              │             │
    └─────────────┼──────────────┴─────────────┘
                  │
                  ↓
          ┌─────────────────┐
          │  Place Order    │
          │  userSystem.    │
          │  placeOrder()   │
          └────────┬────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
    Success            Failed/Error
        │                    │
        ↓                    ↓
┌──────────────────┐  ┌────────────┐
│order-success.html│  │Show Error  │
│                  │  │Notification│
│✅ Order placed   │  └────────────┘
│📦 Order ID       │
│🚚 Delivery time  │
│📍 Address        │
│💰 Total          │
└────────┬─────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌────────┐ ┌──────────┐
│Track   │ │Back to   │
│Order   │ │Home      │
│orders. │ │index.html│
│html    │ └──────────┘
└────────┘
```

---

## 🔧 System Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Suji Swad)                         │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐  ┌──────────────┐  ┌─────────────────┐    │
│  │  HTML Pages     │  │ Stylesheet   │  │ Scripts         │    │
│  │                 │  │              │  │                 │    │
│  │• index.html     │  │• style.css   │  │• user-system.js │    │
│  │• login-new.html │  │• premium-ui  │  │• main.js        │    │
│  │• checkout.html  │  │  .css        │  │• [libraries]    │    │
│  │• profile.html   │  │              │  │                 │    │
│  │• about.html     │  │              │  │                 │    │
│  │• addresses.html │  │              │  │                 │    │
│  └─────────────────┘  └──────────────┘  └─────────────────┘    │
│                                                                  │
│           LocalStorage Cache                                    │
│  ┌──────────────────────────────────────────────────┐           │
│  │ • sujiswad_user     (Current user)              │           │
│  │ • sujiswad_token    (Auth token)                │           │
│  │ • sujiswad_cart     (Shopping cart)             │           │
│  │ • sujiswad_orders   (Order history)             │           │
│  └──────────────────────────────────────────────────┘           │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                            ▲ Fetch API
                            │
                   REST API │ JSON
                            │
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                    BACKEND (Node.js/Express)                    │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │  API Routes                                         │        │
│  │                                                     │        │
│  │  /api/users/signup          → Signup logic         │        │
│  │  /api/users/login           → Authentication      │        │
│  │  /api/users/verify          → Token verification  │        │
│  │  /api/users/profile         → Profile management  │        │
│  │  /api/users/addresses       → Address CRUD        │        │
│  │  /api/cart                  → Cart operations     │        │
│  │  /api/orders                → Order management    │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │  Middleware                                         │        │
│  │  • JWT Authentication                              │        │
│  │  • Input Validation                                │        │
│  │  • Error Handling                                  │        │
│  │  • Logging                                         │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │  Services                                           │        │
│  │  • User Service     (Signup, login, profile)      │        │
│  │  • Auth Service     (JWT, tokens)                 │        │
│  │  • Order Service    (Place, track orders)         │        │
│  │  • Cart Service     (Add, remove, checkout)       │        │
│  │  • Address Service  (Save, update addresses)      │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
                            ▲ Database calls
                            │ Mongoose ODM
                            │
                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                    DATABASE (MongoDB)                            │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────────────────────────────────────────┐        │
│  │  Collections                                        │        │
│  │                                                     │        │
│  │  Users                                              │        │
│  │  ├─ _id, email, password (hashed)                 │        │
│  │  ├─ firstName, lastName, phone                     │        │
│  │  ├─ profileImage, addresses array                  │        │
│  │  ├─ cart array, orders array                       │        │
│  │  └─ createdAt, updatedAt                           │        │
│  │                                                     │        │
│  │  Orders                                             │        │
│  │  ├─ _id, userId, items, total                      │        │
│  │  ├─ status, paymentMethod                          │        │
│  │  ├─ addressId, specialInstructions                 │        │
│  │  └─ createdAt, updatedAt                           │        │
│  │                                                     │        │
│  │  Restaurants (optional)                             │        │
│  │  ├─ _id, name, menu items                          │        │
│  │  └─ ratings, availability                          │        │
│  └─────────────────────────────────────────────────────┘        │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
USER SIGNUP FLOW:
┌──────────────────────────────────────────────────────┐
│ register-new.html                                    │
│ User fills: name, email, phone, password             │
└────────┬─────────────────────────────────────────────┘
         │
         ↓
    ┌─────────────────────────┐
    │ Validation (Frontend)   │
    │ • Email format          │
    │ • Password strength     │
    │ • Phone format          │
    └────────┬────────────────┘
             │ If valid
             ↓
    ┌──────────────────────────────────────┐
    │ POST /api/users/signup               │
    │ Body: {firstName, lastName, email,   │
    │        phone, password}              │
    └────────┬─────────────────────────────┘
             │
             ↓
    ┌────────────────────────────────────────────────┐
    │ Backend Processing                             │
    │ 1. Validate input again                        │
    │ 2. Hash password with bcrypt                   │
    │ 3. Create user in MongoDB                      │
    │ 4. Generate JWT token                          │
    │ 5. Return {user, token}                        │
    └────────┬───────────────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
 Success             Error
    │                   │
    ↓                   ↓
Save token &       Show error
user to local       notification
storage
    │
    ↓
Redirect to
index.html


LOGIN FLOW:
┌──────────────────────────────────────┐
│ login-new.html                       │
│ User enters: email, password         │
└────────┬─────────────────────────────┘
         │
         ↓
    ┌─────────────────────────┐
    │ Validation (Frontend)   │
    │ • Email format          │
    │ • Password not empty     │
    └────────┬────────────────┘
             │ If valid
             ↓
    ┌──────────────────────────────────────┐
    │ POST /api/users/login                │
    │ Body: {email, password}              │
    │ Headers: Content-Type: application   │
    │          /json                       │
    └────────┬─────────────────────────────┘
             │
             ↓
    ┌────────────────────────────────────────────────┐
    │ Backend Processing                             │
    │ 1. Find user by email                          │
    │ 2. Compare password with bcrypt hash           │
    │ 3. If match, generate JWT token                │
    │ 4. Return {user, token}                        │
    │ 5. If no match, return error                   │
    └────────┬───────────────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
 Success             Error
    │                   │
    ↓                   ↓
Save token &       Show error
user to local       message
storage
    │
    ↓
Set logged-in
state
    │
    ↓
Redirect to
index.html


AUTHENTICATED REQUEST FLOW:
┌─────────────────────────────────────┐
│ Any page (e.g., profile.html)       │
│ Wants to fetch user data            │
└────────┬────────────────────────────┘
         │
         ↓
    ┌──────────────────────────────────┐
    │ GET /api/users/profile           │
    │ Headers:                         │
    │ Authorization: Bearer <token>    │
    └────────┬─────────────────────────┘
             │
             ↓
    ┌────────────────────────────────────────────────┐
    │ Backend Middleware                             │
    │ 1. Extract token from header                   │
    │ 2. Verify JWT signature                        │
    │ 3. Check if token expired                      │
    │ 4. Extract user ID from payload                │
    │ 5. Fetch user from database                    │
    │ 6. Attach user to request object               │
    │ 7. Continue to route handler                   │
    └────────┬───────────────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
 Valid              Invalid
 Token              Token
    │                   │
    ↓                   ↓
Return user      Return 401
data             Unauthorized
    │
    ↓
Update UI with
user info
```

---

## 💳 Checkout Flow Detail

```
USER INITIATES CHECKOUT:
                    
┌─────────────────────────────────────┐
│ cart.html or Add Item -> "Checkout" │
└────────┬────────────────────────────┘
         │
         ↓
    ┌─────────────────────────────────────────┐
    │ Check if user logged in                 │
    │ userSystem.isLoggedIn()                 │
    └────────┬────────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
Not Logged In    Logged In
    │                   │
    ↓                   ↓
Redirect to    Continue to
login-new.    checkout
html
                   │
                   ↓
         ┌──────────────────────┐
         │ Load checkout.html   │
         └──────┬───────────────┘
                │
         ┌──────┴──────────┐
         ↓                 ↓
    Load Cart      Load User's
    Items          Addresses
         │                 │
         └────────┬────────┘
                  ↓
         ┌─────────────────────────────┐
         │ Display Checkout Page       │
         │ 1. Cart items               │
         │ 2. Address selection        │
         │ 3. Payment method           │
         │ 4. Promo code input         │
         │ 5. Order summary            │
         └──────┬──────────────────────┘
                │
    ┌───────────┼───────────┬──────────────┐
    │           │           │              │
    ↓           ↓           ↓              ↓
Select      Select        Enter      Review
Address     Payment       Promo      Order
            Method        Code       Summary
    │           │           │              │
    └───────────┼───────────┴──────────────┘
                │
                ↓
         ┌───────────────────┐
         │ Click             │
         │ "Place Order"     │
         └──────┬────────────┘
                │
         ┌──────┴──────────────────────────┐
         │ Validate All Fields             │
         │ • Address selected?             │
         │ • Payment method selected?      │
         │ • Cart not empty?               │
         │ • Calculate total               │
         └──────┬──────────────────────────┘
                │
         ┌──────┴──────────┐
         │                 │
      Valid           Invalid
         │                 │
         ↓                 ↓
    Send order         Show error
    to backend          message
         │
         │
         ↓
    ┌────────────────────────────────────┐
    │ POST /api/orders                   │
    │ Body: {                            │
    │   items: [cart items],             │
    │   addressId: selected_addr,        │
    │   paymentMethod: selected_method,  │
    │   total: calculated_total          │
    │ }                                  │
    │ Headers: Authorization: Bearer ... │
    └────────┬─────────────────────────────┘
             │
             ↓
    ┌────────────────────────────────────┐
    │ Backend Order Creation             │
    │ 1. Validate all fields             │
    │ 2. Calculate taxes                 │
    │ 3. Apply discount if promo valid   │
    │ 4. Create order in database        │
    │ 5. Clear user's cart               │
    │ 6. Send email confirmation         │
    │ 7. Return order details            │
    └────────┬─────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
 Success            Failed
    │                   │
    ↓                   ↓
Clear cart        Show error
from frontend       message
    │
    ↓
Redirect to
order-success.html
    │
    ↓
Display order
confirmation
with status
tracking
```

---

## 📦 Data Flow Example: Add to Cart

```
USER ADDS ITEM TO CART:

┌──────────────────────────┐
│ User clicks "Add to Cart"│
│ on a food item           │
└────────┬─────────────────┘
         │
         ↓
    ┌─────────────────────────────────────┐
    │ userSystem.addToCart({             │
    │   id: 'item123',                    │
    │   name: 'Margherita Pizza',         │
    │   price: 299,                       │
    │   quantity: 1,                      │
    │   restaurantId: 'rest1'             │
    │ })                                  │
    └────────┬────────────────────────────┘
             │
             ↓
    ┌─────────────────────────────────────┐
    │ user-system.js Processing           │
    │                                     │
    │ 1. Get current cart from            │
    │    localStorage                     │
    │ 2. Check if item exists             │
    │ 3. If exists, increase quantity     │
    │ 4. If not, add new item             │
    │ 5. Save updated cart to             │
    │    localStorage                     │
    │ 6. Update cart in MongoDB           │
    │    (send to backend)                │
    │ 7. Return success/failure           │
    └────────┬────────────────────────────┘
             │
    ┌────────┴──────────┐
    │                   │
 Success            Failed
    │                   │
    ↓                   ↓
Update UI:         Show error:
• Cart badge      "Unable to
  += 1            add item"
• Show success
  notification
    │
    ↓
User continues
shopping or
goes to
checkout
```

---

## 🌳 Component Hierarchy

```
index.html
├── navbar
│   ├── logo
│   ├── navigation links
│   ├── cart icon (badge)
│   └── profile menu
├── hero section
├── food items grid
│   └── food card (repeating)
│       ├── image
│       ├── name
│       ├── price
│       ├── rating
│       └── add to cart button
└── footer

login-new.html
├── auth container
│   ├── header
│   ├── form
│   │   ├── email input
│   │   ├── password input
│   │   ├── password strength
│   │   └── login button
│   └── footer
│       └── link to signup

checkout.html
├── navbar
├── checkout container
│   ├── main section
│   │   ├── address selection
│   │   ├── special instructions
│   │   ├── payment method
│   │   └── promo code
│   └── sidebar
│       ├── order items
│       ├── order summary
│       │   ├── subtotal
│       │   ├── tax
│       │   ├── delivery fee
│       │   ├── discount
│       │   └── total
│       └── place order button
└── footer

profile.html
├── navbar
├── profile container
│   ├── profile header
│   │   ├── avatar
│   │   ├── name
│   │   └── email
│   ├── tabs
│   │   ├── overview
│   │   ├── edit profile
│   │   ├── addresses
│   │   └── orders
│   └── tab content
│       └── (varies by tab)
└── footer
```

---

## 🔄 State Management Flow

```
USER AUTHENTICATION STATE:

GlobalState (user-system.js)
│
├─ currentUser
│  ├─ firstName
│  ├─ lastName
│  ├─ email
│  ├─ phone
│  ├─ profileImage
│  ├─ addresses (array)
│  ├─ cart (array)
│  └─ orders (array)
│
├─ token (JWT)
│
├─ cart (array - synced with DB)
│  └─ items
│     ├─ id
│     ├─ name
│     ├─ price
│     ├─ quantity
│     └─ restaurantId
│
└─ orders (array - synced with DB)
   └─ items
      ├─ id
      ├─ status
      ├─ total
      ├─ date
      └─ address


STORAGE LOCATIONS:

┌─────────────────────────────────┐
│      LocalStorage (Browser)     │
├─────────────────────────────────┤
│ sujiswad_user       (JSON str)  │ ← Fast UI updates
│ sujiswad_token      (String)    │
│ sujiswad_cart       (JSON str)  │
│ sujiswad_orders     (JSON str)  │
└─────────────────────────────────┘
            ↓↑
      Syncs with
            ↓↑
┌─────────────────────────────────┐
│    MongoDB Database (Server)    │
├─────────────────────────────────┤
│ users collection                │ ← Source of truth
│ ├─ user._id                     │
│ ├─ user.email                   │
│ ├─ user.addresses               │
│ ├─ user.cart                    │
│ └─ user.orders                  │
│                                 │
│ orders collection               │
│ ├─ order._id                    │
│ ├─ order.userId                 │
│ ├─ order.items                  │
│ └─ order.status                 │
└─────────────────────────────────┘
```

---

**Version**: 1.0.0
**Last Updated**: 2024
**Architecture Type**: MVC (Model-View-Controller)
**Frontend Pattern**: Event-Driven with LocalStorage Caching
