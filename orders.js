// Orders Management System
document.addEventListener('DOMContentLoaded', () => {
    const ordersContent = document.getElementById('orders-content');
    
    // Function to get orders from localStorage
    function getOrders() {
        const orders = localStorage.getItem('orders');
        return orders ? JSON.parse(orders) : [];
    }
    
    // Function to format date
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    // Function to format currency
    function formatCurrency(amount) {
        return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    
    // Function to get order status color
    function getStatusColor(status) {
        const statusColors = {
            'pending': '#f0ad4e',
            'confirmed': '#5bc0de',
            'processing': '#5bc0de',
            'shipped': '#5cb85c',
            'delivered': '#5cb85c',
            'cancelled': '#d9534f'
        };
        return statusColors[status.toLowerCase()] || '#999';
    }
    
    // Function to display orders
    function displayOrders() {
        const orders = getOrders();
        
        if (!ordersContent) return;
        
        if (orders.length === 0) {
            ordersContent.innerHTML = `
                <div class="no-orders-container">
                    <div class="no-orders-icon">
                        <i class="fas fa-shopping-bag"></i>
                    </div>
                    <h2>No Orders Yet</h2>
                    <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
                    <a href="index.html" class="shop-now-btn">
                        <i class="fas fa-shopping-bag"></i>
                        Start Shopping
                    </a>
                </div>
            `;
            return;
        }
        
        // Sort orders by date (newest first)
        const sortedOrders = orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
        
        ordersContent.innerHTML = sortedOrders.map((order, index) => {
            const totalAmount = order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const statusColor = getStatusColor(order.status);
            
            return `
                <div class="order-card" data-order-id="${order.orderId}">
                    <div class="order-card-header">
                        <div class="order-info">
                            <div class="order-id">
                                <i class="fas fa-receipt"></i>
                                <span>Order #${order.orderId}</span>
                            </div>
                            <div class="order-date">
                                <i class="fas fa-calendar"></i>
                                <span>${formatDate(order.orderDate)}</span>
                            </div>
                        </div>
                        <div class="order-status" style="background: ${statusColor}20; color: ${statusColor}; border-color: ${statusColor};">
                            <i class="fas fa-circle"></i>
                            <span>${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span>
                        </div>
                    </div>
                    
                    <div class="order-items">
                        ${order.items.map(item => `
                            <div class="order-item">
                                <img src="${item.image || 'https://via.placeholder.com/80x80.png?text=Product'}" alt="${item.title}" class="order-item-image">
                                <div class="order-item-details">
                                    <h3>${item.title}</h3>
                                    <p class="order-item-price">${formatCurrency(item.price)} × ${item.quantity}</p>
                                </div>
                                <div class="order-item-total">
                                    ${formatCurrency(item.price * item.quantity)}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="order-card-footer">
                        <div class="order-total">
                            <span>Total Amount:</span>
                            <strong>${formatCurrency(totalAmount)}</strong>
                        </div>
                        <div class="order-actions">
                            <a href="track.html?orderId=${order.orderId}" class="track-order-btn">
                                <i class="fas fa-truck"></i>
                                Track Order
                            </a>
                            ${order.status === 'delivered' ? `
                                <button class="reorder-btn" data-order-id="${order.orderId}">
                                    <i class="fas fa-redo"></i>
                                    Reorder
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    
                    ${order.deliveryDetails ? `
                        <div class="order-delivery-info">
                            <h4><i class="fas fa-truck"></i> Delivery Address</h4>
                            <p>${order.deliveryDetails.fullName}</p>
                            <p>${order.deliveryDetails.addressLine1}${order.deliveryDetails.addressLine2 ? ', ' + order.deliveryDetails.addressLine2 : ''}</p>
                            <p>${order.deliveryDetails.city}, ${order.deliveryDetails.state} - ${order.deliveryDetails.pincode}</p>
                            <p><i class="fas fa-phone"></i> ${order.deliveryDetails.phoneNumber}</p>
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
        
        // Add reorder functionality
        const reorderButtons = document.querySelectorAll('.reorder-btn');
        reorderButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const orderId = e.currentTarget.dataset.orderId;
                const order = orders.find(o => o.orderId === orderId);
                if (order && typeof addToCart === 'function') {
                    order.items.forEach(item => {
                        for (let i = 0; i < item.quantity; i++) {
                            addToCart({
                                id: item.id,
                                title: item.title,
                                price: item.price,
                                image: item.image
                            });
                        }
                    });
                    alert('Items added to cart!');
                    window.location.href = 'cart.html';
                }
            });
        });
    }
    
    // Load orders on page load
    displayOrders();
    
    // Update header cart badge
    if (typeof updateHeaderCartBadge === 'function') {
        updateHeaderCartBadge();
    } else if (typeof getCart === 'function') {
        const cart = getCart();
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        const headerCartBadge = document.getElementById('header-cart-badge');
        if (headerCartBadge) {
            headerCartBadge.textContent = itemCount;
            headerCartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
        }
    }
});

