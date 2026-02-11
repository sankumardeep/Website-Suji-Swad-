// ====================================
// === ORDER MANAGEMENT SYSTEM ===
// ====================================

const ORDER_API_URL = 'http://localhost:5001/api/orders';
const ADDRESS_API_URL = 'http://localhost:5001/api/address';

// Get orders from localStorage
function getLocalOrders() {
    try {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    } catch (error) {
        console.error('Error reading local orders:', error);
        return [];
    }
}

// Save orders to localStorage
function saveLocalOrders(orders) {
    try {
        localStorage.setItem('orders', JSON.stringify(orders));
    } catch (error) {
        console.error('Error saving local orders:', error);
    }
}

// Get orders - returns local orders for immediate use
function getOrders() {
    return getLocalOrders();
}

// Create a new order
async function createOrder(orderData) {
    console.log('createOrder called with:', orderData);
    
    try {
        // Save to local storage first
        const orders = getLocalOrders();
        orders.push(orderData);
        saveLocalOrders(orders);
        console.log('Order saved locally:', orders);
        
        // If user is logged in, sync with backend
        if (authManager && authManager.isLoggedIn()) {
            console.log('User is logged in, syncing order with backend...');
            try {
                const headers = {
                    'Content-Type': 'application/json',
                    ...authManager.getAuthHeader()
                };

                console.log('Order request headers:', headers);
                console.log('Order request body:', {
                    items: orderData.items,
                    deliveryDetails: orderData.deliveryDetails,
                    totalAmount: orderData.totalAmount
                });

                const response = await fetch(ORDER_API_URL, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify({
                        items: orderData.items,
                        deliveryDetails: orderData.deliveryDetails,
                        totalAmount: orderData.totalAmount
                    })
                });

                console.log('Order response status:', response.status);
                const responseData = await response.json();
                console.log('Order response data:', responseData);

                if (!response.ok) {
                    console.error('Failed to sync order with backend:', responseData);
                    return orderData;
                }

                const backendOrder = await response.json();
                console.log('Order successfully synced with backend');
                return backendOrder.order || orderData;
            } catch (error) {
                console.error('Error syncing order to backend:', error);
                return orderData;
            }
        } else {
            console.log('User is not logged in, order saved locally only');
        }
        
        return orderData;
    } catch (error) {
        console.error('Error creating order:', error);
        return null;
    }
}

// Save delivery address
async function saveDeliveryAddress(addressData) {
    console.log('=== SAVE DELIVERY ADDRESS ===');
    console.log('addressData:', addressData);
    
    try {
        // Save to localStorage
        localStorage.setItem('deliveryAddress', JSON.stringify(addressData));
        console.log('✓ Address saved locally');
        
        // Check if user is logged in
        console.log('authManager exists:', !!authManager);
        console.log('authManager.isLoggedIn():', authManager && authManager.isLoggedIn());
        console.log('Current user:', authManager && authManager.getCurrentUser());
        console.log('Current token:', authManager && authManager.getToken());
        
        // If user is logged in, sync with backend
        if (authManager && authManager.isLoggedIn()) {
            console.log('✓ User is logged in, syncing address with backend...');
            try {
                const token = authManager.getToken();
                console.log('Token from authManager:', token);
                
                const headers = {
                    'Content-Type': 'application/json',
                    ...authManager.getAuthHeader()
                };

                console.log('Final headers being sent:', headers);
                console.log('ADDRESS_API_URL:', ADDRESS_API_URL);
                console.log('Request body:', addressData);

                const response = await fetch(ADDRESS_API_URL, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(addressData)
                });

                console.log('✓ Response received');
                console.log('Response status:', response.status);
                console.log('Response ok:', response.ok);
                
                const responseData = await response.json();
                console.log('Response data:', responseData);

                if (!response.ok) {
                    console.error('✗ Failed to save address to backend:', responseData);
                } else {
                    console.log('✓ Address successfully saved to backend');
                }
            } catch (error) {
                console.error('✗ Error syncing address to backend:', error);
            }
        } else {
            console.log('✗ User is not logged in, address saved locally only');
        }
        
        return addressData;
    } catch (error) {
        console.error('✗ Error saving delivery address:', error);
        return null;
    }
}

// Get saved delivery address
function getDeliveryAddress() {
    try {
        const address = localStorage.getItem('deliveryAddress');
        return address ? JSON.parse(address) : null;
    } catch (error) {
        console.error('Error reading delivery address:', error);
        return null;
    }
}

// Fetch orders from backend
async function fetchOrdersFromBackend() {
    if (!authManager || !authManager.isLoggedIn()) {
        return [];
    }

    try {
        const headers = {
            'Content-Type': 'application/json',
            ...authManager.getAuthHeader()
        };

        const response = await fetch(ORDER_API_URL, {
            method: 'GET',
            headers
        });

        if (!response.ok) {
            console.error('Failed to fetch orders from backend');
            return [];
        }

        const data = await response.json();
        return data.orders || [];
    } catch (error) {
        console.error('Error fetching orders from backend:', error);
        return [];
    }
}

// Sync orders from backend to local storage (call this on page load for logged-in users)
async function syncOrdersFromBackend() {
    if (!authManager || !authManager.isLoggedIn()) {
        return;
    }

    try {
        const backendOrders = await fetchOrdersFromBackend();
        if (backendOrders.length > 0) {
            saveLocalOrders(backendOrders);
        }
    } catch (error) {
        console.error('Error syncing orders from backend:', error);
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Sync orders if user is logged in
    setTimeout(() => {
        if (authManager && authManager.isLoggedIn()) {
            syncOrdersFromBackend();
        }
    }, 500);
});
