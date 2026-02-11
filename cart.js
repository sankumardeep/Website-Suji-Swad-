// Wait for the page to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

    // Check if cart-manager.js is loaded
    if (typeof getCart === 'undefined') {
        console.error('cart-manager.js is not loaded');
    }

    // Select the main container for all cart items
    const cartItemsContainer = document.querySelector('.cart-items-container');
    const estimatedTotalDisplay = document.querySelector('.estimated-total');
    const subtotalAmount = document.querySelector('.subtotal-amount');
    const cartItemCount = document.getElementById('cart-item-count');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    const cartItemsList = document.querySelector('.cart-items-list');
    const checkoutBtn = document.getElementById('checkout-btn');
    const editDeliveryBtn = document.getElementById('edit-delivery-btn');
    const chooseSavedAddressBtn = document.getElementById('choose-saved-address-btn');
    const deliveryModal = document.getElementById('delivery-modal');
    const deliveryModalOverlay = document.getElementById('delivery-modal-overlay');
    const deliveryModalClose = document.getElementById('delivery-modal-close');
    const deliveryForm = document.getElementById('delivery-details-form');
    const deliverySummaryText = document.getElementById('delivery-summary-text');
    const deliverySummaryContent = document.getElementById('delivery-summary-content');
    const noAddressState = document.getElementById('no-address-state');
    const addressDisplay = document.getElementById('address-display');
    const addressDetailsDisplay = document.getElementById('address-details-display');
    
    // Delivery modal tabs
    const deliveryTabs = document.querySelectorAll('.delivery-tab');
    const deliveryTabContents = document.querySelectorAll('.delivery-tab-content');

    // Check URL for product to add (from index.html)
    const urlParams = new URLSearchParams(window.location.search);
    const addProduct = urlParams.get('add');
    
    if (addProduct && typeof addToCart === 'function') {
        try {
            const productData = JSON.parse(decodeURIComponent(addProduct));
            addToCart(productData);
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
            // Reload cart items after adding
            loadCartItems();
        } catch (e) {
            console.error('Error parsing product data:', e);
        }
    }

    // Function to format currency
    function formatCurrency(amount) {
        return `Rs. ${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    // Function to update cart item count
    function updateCartItemCount() {
        const cart = getCart();
        const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        
        if (cartItemCount) {
            cartItemCount.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
        }
        
        // Update header cart badge
        const headerCartBadge = document.getElementById('header-cart-badge');
        if (headerCartBadge) {
            headerCartBadge.textContent = itemCount;
            headerCartBadge.style.display = itemCount > 0 ? 'flex' : 'none';
        }
        
        // Show/hide empty cart message
        if (emptyCartMessage && cartItemsList) {
            if (itemCount === 0) {
                emptyCartMessage.style.display = 'block';
                cartItemsList.querySelector('.cart-item-header').style.display = 'none';
            } else {
                emptyCartMessage.style.display = 'none';
                cartItemsList.querySelector('.cart-item-header').style.display = 'flex';
            }
        }
    }

    // Function to load cart items from localStorage
    function loadCartItems() {
        if (!cartItemsContainer) return;
        
        const cart = typeof getCart === 'function' ? getCart() : [];
        cartItemsContainer.innerHTML = '';
        
        if (cart.length === 0) {
            updateCartItemCount();
            if (emptyCartMessage) {
                emptyCartMessage.style.display = 'block';
            }
            if (cartItemsList) {
                const header = cartItemsList.querySelector('.cart-item-header');
                if (header) {
                    header.style.display = 'none';
                }
            }
            return;
        }
        
        if (emptyCartMessage) {
            emptyCartMessage.style.display = 'none';
        }
        if (cartItemsList) {
            const header = cartItemsList.querySelector('.cart-item-header');
            if (header) {
                header.style.display = 'flex';
            }
        }
        
        cart.forEach(item => {
            const cartItem = document.createElement('div');
            cartItem.className = 'cart-item product-item';
            cartItem.dataset.price = item.price;
            cartItem.dataset.productId = item.id;
            
            cartItem.innerHTML = `
                <div class="cart-product-info">
                    <div class="product-image-wrapper">
                        <img src="${item.image || 'https://via.placeholder.com/100x100.png?text=Product'}" alt="${item.title}">
                    </div>
                    <div class="cart-item-details">
                        <h3>${item.title}</h3>
                        <p class="product-price">Rs. <span class="unit-price">${parseFloat(item.price).toFixed(2)}</span></p>
                    </div>
                </div>
                <div class="cart-quantity-selector">
                    <button class="qty-btn decrease-quantity" type="button" aria-label="Decrease quantity">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="qty-btn increase-quantity" type="button" aria-label="Increase quantity">
                        <i class="fas fa-plus"></i>
                    </button>
                </div>
                <button class="remove-item-desktop delete-item-btn" type="button" aria-label="Remove item">
                    <i class="fas fa-trash-alt"></i>
                </button>
                <div class="cart-item-total">
                    <span class="item-total">Rs. ${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                </div>
            `;
            
            cartItemsContainer.appendChild(cartItem);
        });
        
        updateCart();
    }

    // Function to recalculate all totals
    function updateCart() {
        let overallTotal = 0;
        const items = document.querySelectorAll('.product-item');

        // Find every product item in the cart
        items.forEach(item => {
            // Get the base price from the 'data-price' attribute
            const price = parseFloat(item.dataset.price);
            const productId = item.dataset.productId;

            // Get the current quantity from the 'quantity-display' span
            const quantityDisplay = item.querySelector('.quantity-display');
            let quantity = parseInt(quantityDisplay.textContent) || 1;
            
            // Ensure quantity is at least 1
            if (quantity < 1) {
                quantity = 1;
                quantityDisplay.textContent = quantity;
            }

            // Update quantity in localStorage if cart manager is available
            if (typeof updateCartQuantity === 'function' && productId) {
                updateCartQuantity(productId, quantity);
            }

            // Calculate the total for this single item
            const itemTotal = price * quantity;
            
            // Update the display for this item's total
            const itemTotalElement = item.querySelector('.item-total');
            if (itemTotalElement) {
                itemTotalElement.textContent = formatCurrency(itemTotal);
            }
            
            // Add this item's total to the overall cart total
            overallTotal += itemTotal;
        });

        // Update the final "Estimated total" and subtotal displays
        if (estimatedTotalDisplay) {
            estimatedTotalDisplay.textContent = formatCurrency(overallTotal);
        }
        if (subtotalAmount) {
            subtotalAmount.textContent = formatCurrency(overallTotal);
        }

        // Update cart item count
        updateCartItemCount();

        // Disable checkout if cart is empty
        if (checkoutBtn) {
            if (items.length === 0) {
                checkoutBtn.disabled = true;
                checkoutBtn.style.opacity = '0.5';
                checkoutBtn.style.cursor = 'not-allowed';
            } else {
                checkoutBtn.disabled = false;
                checkoutBtn.style.opacity = '1';
                checkoutBtn.style.cursor = 'pointer';
            }
        }
    }

    // Listen for clicks inside the entire cart items container
    if (cartItemsContainer) {
        cartItemsContainer.addEventListener('click', (event) => {
            const target = event.target;
            
            // Find the parent '.product-item' of the button that was clicked
            const productItem = target.closest('.product-item');

            // If the click was not inside a product item, do nothing
            if (!productItem) return;

            // Find the quantity display for this specific item
            const quantityDisplay = productItem.querySelector('.quantity-display');
            let currentQuantity = parseInt(quantityDisplay.textContent) || 1;

            // --- Handle Increase Quantity ---
            if (target.closest('.increase-quantity')) {
                currentQuantity++;
                quantityDisplay.textContent = currentQuantity;
                updateCart();
                
                // Add animation feedback
                const btn = target.closest('.increase-quantity');
                btn.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    btn.style.transform = '';
                }, 150);
            } 
            // --- Handle Decrease Quantity ---
            else if (target.closest('.decrease-quantity')) {
                // Only decrease if quantity is more than 1
                if (currentQuantity > 1) {
                    currentQuantity--;
                    quantityDisplay.textContent = currentQuantity;
                    updateCart();
                    
                    // Add animation feedback
                    const btn = target.closest('.decrease-quantity');
                    btn.style.transform = 'scale(0.9)';
                    setTimeout(() => {
                        btn.style.transform = '';
                    }, 150);
                }
            } 
            // --- Handle Delete Item ---
            else if (target.closest('.delete-item-btn')) {
                const productId = productItem.dataset.productId;
                
                // Remove from localStorage if cart manager is available
                if (typeof removeFromCart === 'function' && productId) {
                    removeFromCart(productId);
                }
                
                // Add fade out animation
                productItem.style.transition = 'all 0.3s ease';
                productItem.style.opacity = '0';
                productItem.style.transform = 'translateX(-20px)';
                
                setTimeout(() => {
                    productItem.remove();
                    updateCart();
                }, 300);
            }
        });
    }

    // Handle checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            const itemCount = document.querySelectorAll('.product-item').length;
            if (itemCount === 0) {
                alert('Your cart is empty. Please add items to your cart before checkout.');
                return;
            }
            
            // Validate delivery form
            const deliveryForm = document.getElementById('delivery-details-form');
            if (deliveryForm) {
                if (deliveryForm.checkValidity()) {
                    // Get form data
                    const formData = new FormData(deliveryForm);
                    const deliveryDetails = {
                        fullName: formData.get('fullName'),
                        phoneNumber: formData.get('phoneNumber'),
                        emailAddress: formData.get('emailAddress'),
                        addressLine1: formData.get('addressLine1'),
                        addressLine2: formData.get('addressLine2'),
                        city: formData.get('city'),
                        state: formData.get('state'),
                        pincode: formData.get('pincode'),
                        country: formData.get('country'),
                        specialInstructions: formData.get('specialInstructions')
                    };
                    
                    // Get address type
                    const addressType = formData.get('addressType') || 'home';
                    deliveryDetails.addressType = addressType;
                    
                    // Save delivery address if checkbox is checked
                    const saveAddress = document.getElementById('save-address');
                    if (saveAddress && saveAddress.checked) {
                        const savedAddresses = JSON.parse(localStorage.getItem('savedAddresses') || '[]');
                        // Check if address already exists
                        const existingIndex = savedAddresses.findIndex(addr => 
                            addr.addressLine1 === deliveryDetails.addressLine1 &&
                            addr.pincode === deliveryDetails.pincode
                        );
                        
                        if (existingIndex >= 0) {
                            savedAddresses[existingIndex] = deliveryDetails;
                        } else {
                            savedAddresses.push(deliveryDetails);
                        }
                        localStorage.setItem('savedAddresses', JSON.stringify(savedAddresses));
                    }
                    
                    // Display address
                    displayAddress(deliveryDetails);
                    
                    // Close modal
                    deliveryModal.classList.remove('active');
                    document.body.style.overflow = '';
                    
                    // Get cart items
                    const cart = typeof getCart === 'function' ? getCart() : [];
                    const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                    
                    // Create order
                    const order = {
                        orderId: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                        orderDate: new Date().toISOString(),
                        status: 'confirmed',
                        items: cart.map(item => ({
                            id: item.id,
                            title: item.title,
                            price: item.price,
                            quantity: item.quantity,
                            image: item.image
                        })),
                        deliveryDetails: deliveryDetails,
                        totalAmount: totalAmount
                    };
                    
                    // Create order using order manager (saves to local storage and syncs with backend)
                    if (typeof createOrder === 'function') {
                        createOrder(order);
                    } else {
                        // Fallback: save to localStorage
                        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
                        orders.push(order);
                        localStorage.setItem('orders', JSON.stringify(orders));
                    }
                    
                    // Clear cart
                    if (typeof clearCart === 'function') {
                        clearCart();
                    } else {
                        localStorage.removeItem('cart');
                    }
                    
                    // Show checkout confirmation modal
                    showCheckoutConfirmation(order);
                } else {
                    // If form is invalid, open the delivery modal so user can correct fields
                    if (deliveryModal) {
                        deliveryModal.classList.add('active');
                        document.body.style.overflow = 'hidden';
                        // Wait a tick then show browser validation UI
                        setTimeout(() => deliveryForm.reportValidity(), 50);
                    } else {
                        deliveryForm.reportValidity();
                    }
                }
            } else {
                alert('Please fill in all required delivery details.');
            }
        });
    }

    // Delivery modal tab functionality
    if (deliveryTabs.length > 0) {
        deliveryTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const targetTab = this.getAttribute('data-tab');
                
                // Remove active class from all tabs and contents
                deliveryTabs.forEach(t => t.classList.remove('active'));
                deliveryTabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                this.classList.add('active');
                const targetContent = document.getElementById(targetTab + '-address-tab');
                if (targetContent) {
                    targetContent.classList.add('active');
                }
            });
        });
    }
    
    // Open delivery modal when user clicks Add / Edit Address
    if (editDeliveryBtn && deliveryModal) {
        editDeliveryBtn.addEventListener('click', () => {
            deliveryModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            // Switch to new address tab
            const newTab = document.querySelector('.delivery-tab[data-tab="new"]');
            if (newTab) newTab.click();
        });
    }
    
    // Open delivery modal for choosing saved address
    if (chooseSavedAddressBtn && deliveryModal) {
        chooseSavedAddressBtn.addEventListener('click', () => {
            deliveryModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            // Switch to saved addresses tab
            const savedTab = document.querySelector('.delivery-tab[data-tab="saved"]');
            if (savedTab) savedTab.click();
            loadSavedAddresses();
        });
    }

    // Close delivery modal handlers
    if (deliveryModalClose && deliveryModal) {
        deliveryModalClose.addEventListener('click', () => {
            deliveryModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    if (deliveryModalOverlay && deliveryModal) {
        deliveryModalOverlay.addEventListener('click', () => {
            deliveryModal.classList.remove('active');
            document.body.style.overflow = '';
        });
    }
    
    // Load saved addresses function
    function loadSavedAddresses() {
        const savedAddresses = JSON.parse(localStorage.getItem('savedAddresses') || '[]');
        const savedAddressesList = document.getElementById('saved-addresses-list');
        const noSavedAddresses = document.getElementById('no-saved-addresses');
        const savedCount = document.getElementById('saved-count');
        
        if (savedCount) {
            savedCount.textContent = savedAddresses.length;
        }
        
        if (savedAddresses.length === 0) {
            if (savedAddressesList) savedAddressesList.style.display = 'none';
            if (noSavedAddresses) noSavedAddresses.style.display = 'block';
            return;
        }
        
        if (savedAddressesList) savedAddressesList.style.display = 'block';
        if (noSavedAddresses) noSavedAddresses.style.display = 'none';
        
        if (savedAddressesList) {
            savedAddressesList.innerHTML = savedAddresses.map((addr, index) => `
                <div class="saved-address-item" data-index="${index}">
                    <div class="address-header-display">
                        <span class="address-type-badge">${addr.addressType || 'Home'}</span>
                        <button class="btn-edit-address" onclick="editSavedAddress(${index})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                    </div>
                    <div class="address-details-display">
                        <p><strong>${addr.fullName}</strong></p>
                        <p>${addr.addressLine1}${addr.addressLine2 ? ', ' + addr.addressLine2 : ''}</p>
                        <p>${addr.city}, ${addr.state} - ${addr.pincode}</p>
                        <p>${addr.country}</p>
                        ${addr.phoneNumber ? `<p><i class="fas fa-phone"></i> ${addr.phoneNumber}</p>` : ''}
                    </div>
                    <button class="btn-use-address" onclick="useSavedAddress(${index})">
                        <i class="fas fa-check"></i> Use This Address
                    </button>
                </div>
            `).join('');
        }
    }
    
    // Use saved address
    window.useSavedAddress = function(index) {
        const savedAddresses = JSON.parse(localStorage.getItem('savedAddresses') || '[]');
        if (savedAddresses[index]) {
            displayAddress(savedAddresses[index]);
            deliveryModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    };
    
    // Edit saved address
    window.editSavedAddress = function(index) {
        const savedAddresses = JSON.parse(localStorage.getItem('savedAddresses') || '[]');
        if (savedAddresses[index]) {
            const addr = savedAddresses[index];
            // Populate form
            document.getElementById('full-name').value = addr.fullName || '';
            document.getElementById('phone-number').value = addr.phoneNumber || '';
            document.getElementById('email-address').value = addr.emailAddress || '';
            document.getElementById('address-line1').value = addr.addressLine1 || '';
            document.getElementById('address-line2').value = addr.addressLine2 || '';
            document.getElementById('city').value = addr.city || '';
            document.getElementById('state').value = addr.state || '';
            document.getElementById('pincode').value = addr.pincode || '';
            document.getElementById('country').value = addr.country || 'India';
            document.getElementById('special-instructions').value = addr.specialInstructions || '';
            if (addr.addressType) {
                document.querySelector(`input[name="addressType"][value="${addr.addressType}"]`).checked = true;
            }
            // Switch to new address tab
            document.querySelector('.delivery-tab[data-tab="new"]').click();
        }
    };
    
    // Display address in summary
    function displayAddress(address) {
        if (!addressDisplay || !addressDetailsDisplay) return;
        
        noAddressState.style.display = 'none';
        addressDisplay.style.display = 'block';
        
        const addressType = address.addressType || 'Home';
        document.getElementById('address-type-badge').textContent = addressType;
        
        addressDetailsDisplay.innerHTML = `
            <p><strong>${address.fullName}</strong></p>
            <p>${address.addressLine1}${address.addressLine2 ? ', ' + address.addressLine2 : ''}</p>
            <p>${address.city}, ${address.state} - ${address.pincode}</p>
            <p>${address.country}</p>
            ${address.phoneNumber ? `<p><i class="fas fa-phone"></i> ${address.phoneNumber}</p>` : ''}
        `;
        
        // Save current address to session
        sessionStorage.setItem('currentDeliveryAddress', JSON.stringify(address));
    }
    
    // Load saved addresses on page load
    loadSavedAddresses();
    
    // Check if address is already set
    const currentAddress = sessionStorage.getItem('currentDeliveryAddress');
    if (currentAddress) {
        try {
            displayAddress(JSON.parse(currentAddress));
        } catch (e) {
            console.error('Error loading current address:', e);
        }
    }

    // Close delivery modal when clicking outside content
    if (deliveryModal) {
        deliveryModal.addEventListener('click', (e) => {
            if (e.target === deliveryModal) {
                deliveryModal.classList.remove('active');
                document.body.style.overflow = '';
            }
        });
    }

    // Save delivery form from modal
    if (deliveryForm) {
        deliveryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            // Validate
            if (!deliveryForm.checkValidity()) {
                deliveryForm.reportValidity();
                return;
            }

            // Close modal
            if (deliveryModal) {
                deliveryModal.classList.remove('active');
                document.body.style.overflow = '';
            }

            // Update delivery summary
            const formData = new FormData(deliveryForm);
            const addressParts = [];
            if (formData.get('addressLine1')) addressParts.push(formData.get('addressLine1'));
            if (formData.get('addressLine2')) addressParts.push(formData.get('addressLine2'));
            if (formData.get('city')) addressParts.push(formData.get('city'));
            if (formData.get('state')) addressParts.push(formData.get('state'));
            if (formData.get('pincode')) addressParts.push(formData.get('pincode'));

            if (deliverySummaryText) {
                deliverySummaryText.textContent = `${formData.get('fullName')} — ${addressParts.join(', ')}`;
            }
        });
    }
    
    // Function to show checkout confirmation modal
    function showCheckoutConfirmation(order) {
        const modal = document.getElementById('checkout-modal');
        const overlay = document.getElementById('checkout-modal-overlay');
        const orderSummary = document.getElementById('order-summary-modal');
        
        if (!modal || !overlay || !orderSummary) return;
        
        // Build order summary
        orderSummary.innerHTML = `
            <div class="order-summary-item">
                <span><strong>Order ID:</strong></span>
                <span>${order.orderId}</span>
            </div>
            <div class="order-summary-item">
                <span><strong>Total Items:</strong></span>
                <span>${order.items.reduce((sum, item) => sum + item.quantity, 0)}</span>
            </div>
            <div class="order-summary-item">
                <span><strong>Total Amount:</strong></span>
                <span class="order-total-amount">${formatCurrency(order.totalAmount)}</span>
            </div>
            <div class="order-summary-item">
                <span><strong>Delivery Address:</strong></span>
                <span>${order.deliveryDetails.addressLine1}, ${order.deliveryDetails.city}</span>
            </div>
        `;
        
        // Show modal
        modal.classList.add('active');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Update cart display
        loadCartItems();
        
        // Handle continue shopping button (remove old listeners first)
        const continueShoppingBtn = document.getElementById('continue-shopping-btn');
        if (continueShoppingBtn) {
            const newBtn = continueShoppingBtn.cloneNode(true);
            continueShoppingBtn.parentNode.replaceChild(newBtn, continueShoppingBtn);
            newBtn.addEventListener('click', () => {
                window.location.href = 'index.html';
            });
        }
        
        // Close modal on overlay click (remove old listeners first)
        const newOverlay = overlay.cloneNode(true);
        overlay.parentNode.replaceChild(newOverlay, overlay);
        newOverlay.addEventListener('click', () => {
            modal.classList.remove('active');
            newOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Load cart items from localStorage on page load
    loadCartItems();
});