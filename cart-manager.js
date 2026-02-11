// ====================================
// === CART MANAGEMENT SYSTEM ===
// ====================================

const CART_API_URL = 'http://localhost:5001/api/cart';

// Get cart from localStorage
function getLocalCart() {
    try {
        const cart = localStorage.getItem('cart');
        return cart ? JSON.parse(cart) : [];
    } catch (error) {
        console.error('Error reading local cart:', error);
        return [];
    }
}

// Save cart to localStorage
function saveLocalCart(cart) {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving local cart:', error);
    }
}

// Get cart - returns local cart for immediate use
function getCart() {
    return getLocalCart();
}

// Fetch cart from backend (async)
async function fetchCartFromBackend() {
    if (!authManager || !authManager.isLoggedIn()) {
        return [];
    }

    try {
        const headers = {
            'Content-Type': 'application/json',
            ...authManager.getAuthHeader()
        };

        const response = await fetch(CART_API_URL, {
            method: 'GET',
            headers
        });

        if (!response.ok) {
            console.error('Failed to fetch cart from backend');
            return [];
        }

        const cartData = await response.json();
        return cartData.items || [];
    } catch (error) {
        console.error('Error fetching cart from backend:', error);
        return [];
    }
}

// Add product to cart
async function addToCart(productData) {
    console.log('addToCart called with:', productData);
    
    // Add to local cart first
    const cart = getLocalCart();
    const existingItem = cart.find(item => (item.id || item._id) === (productData.id || productData._id));
    
    if (existingItem) {
        existingItem.quantity += productData.quantity || 1;
    } else {
        cart.push({
            id: productData.id || productData._id,
            title: productData.title || productData.name,
            price: productData.price,
            image: productData.image,
            quantity: productData.quantity || 1
        });
    }
    
    saveLocalCart(cart);
    updateCartBadge();
    console.log('Cart saved locally:', cart);
    
    // If user is logged in, also sync with backend
    if (authManager && authManager.isLoggedIn()) {
        console.log('User is logged in, syncing with backend...');
        try {
            const headers = {
                'Content-Type': 'application/json',
                ...authManager.getAuthHeader()
            };

            console.log('Request headers:', headers);
            console.log('Request URL:', `${CART_API_URL}/add`);
            console.log('Request body:', {
                productId: productData.id || productData._id,
                quantity: productData.quantity || 1
            });

            const response = await fetch(`${CART_API_URL}/add`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    productId: productData.id || productData._id,
                    quantity: productData.quantity || 1,
                    price: productData.price,
                    title: productData.title || productData.name,
                    image: productData.image
                })
            });

            console.log('Backend response status:', response.status);
            const responseData = await response.json();
            console.log('Backend response data:', responseData);

            if (!response.ok) {
                console.error('Failed to sync cart with backend:', responseData);
            } else {
                console.log('Cart successfully synced with backend');
            }
        } catch (error) {
            console.error('Error syncing cart to backend:', error);
        }
    } else {
        console.log('User is not logged in, skipping backend sync');
    }
}

// Remove product from cart
async function removeFromCart(productId) {
    const cart = getLocalCart();
    const index = cart.findIndex(item => (item.id || item._id) === productId);
    
    if (index > -1) {
        cart.splice(index, 1);
        saveLocalCart(cart);
        updateCartBadge();
    }
    
    // If user is logged in, also remove from backend
    if (authManager && authManager.isLoggedIn()) {
        try {
            const headers = {
                'Content-Type': 'application/json',
                ...authManager.getAuthHeader()
            };

            await fetch(`${CART_API_URL}/remove`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ productId })
            });
        } catch (error) {
            console.error('Error removing from backend:', error);
        }
    }
}

// Update product quantity in cart
async function updateCartQuantity(productId, quantity) {
    const cart = getLocalCart();
    const item = cart.find(item => (item.id || item._id) === productId);
    
    if (item) {
        if (quantity <= 0) {
            await removeFromCart(productId);
        } else {
            item.quantity = quantity;
            saveLocalCart(cart);
            updateCartBadge();
            
            // If user is logged in, also sync with backend
            if (authManager && authManager.isLoggedIn()) {
                try {
                    const headers = {
                        'Content-Type': 'application/json',
                        ...authManager.getAuthHeader()
                    };

                    await fetch(`${CART_API_URL}/update`, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify({ productId, quantity })
                    });
                } catch (error) {
                    console.error('Error updating cart in backend:', error);
                }
            }
        }
    }
}

// Clear entire cart
async function clearCart() {
    saveLocalCart([]);
    updateCartBadge();
    
    // If user is logged in, also clear from backend
    if (authManager && authManager.isLoggedIn()) {
        try {
            const headers = {
                'Content-Type': 'application/json',
                ...authManager.getAuthHeader()
            };

            await fetch(`${CART_API_URL}/clear`, {
                method: 'POST',
                headers
            });
        } catch (error) {
            console.error('Error clearing cart in backend:', error);
        }
    }
}

// Get cart total
function getCartTotal() {
    const cart = getCart();
    return cart.reduce((total, item) => {
        const itemPrice = item.price || 0;
        const quantity = item.quantity || 0;
        return total + (parseFloat(itemPrice) * quantity);
    }, 0);
}

// Update cart badge count in header
function updateCartBadge() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

    // Update header cart badge
    const headerCartBadge = document.getElementById('header-cart-badge');
    if (headerCartBadge) {
        headerCartBadge.textContent = totalItems;
        headerCartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Initialize cart badge on page load
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for authManager to be initialized
    setTimeout(() => {
        updateCartBadge();
    }, 500);
});

