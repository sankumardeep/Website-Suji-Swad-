// Payment Modals System
document.addEventListener('DOMContentLoaded', () => {
    const paymentOptions = document.querySelectorAll('.payment-option');
    const paymentModal = document.getElementById('payment-modal');
    const paymentModalClose = document.getElementById('payment-modal-close');
    const paymentModalTitle = document.getElementById('payment-modal-title');
    const paymentModalBody = document.getElementById('payment-modal-body');
    
    // Payment form templates
    const paymentForms = {
        upi: `
            <form class="payment-form" id="upi-form">
                <div class="form-group">
                    <label for="upi-id">
                        <i class="fas fa-mobile-alt"></i>
                        UPI ID
                    </label>
                    <input type="text" id="upi-id" name="upiId" placeholder="yourname@paytm" required>
                    <small>Enter your UPI ID (e.g., yourname@paytm, yourname@phonepe)</small>
                </div>
                <div class="form-group">
                    <label for="upi-app">
                        <i class="fas fa-mobile-alt"></i>
                        Select UPI App
                    </label>
                    <select id="upi-app" name="upiApp" required>
                        <option value="">Choose an app</option>
                        <option value="phonepe">PhonePe</option>
                        <option value="paytm">Paytm</option>
                        <option value="gpay">Google Pay</option>
                        <option value="bhim">BHIM UPI</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <div class="payment-amount">
                    <span>Amount to Pay:</span>
                    <strong id="upi-amount">Rs. 0.00</strong>
                </div>
                <button type="submit" class="payment-submit-btn">
                    <i class="fas fa-lock"></i>
                    Pay Now
                </button>
            </form>
        `,
        debit: `
            <form class="payment-form" id="debit-form">
                <div class="form-group">
                    <label for="card-number">
                        <i class="fas fa-credit-card"></i>
                        Card Number
                    </label>
                    <input type="text" id="card-number" name="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" required>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="expiry-date">
                            <i class="fas fa-calendar"></i>
                            Expiry Date
                        </label>
                        <input type="text" id="expiry-date" name="expiryDate" placeholder="MM/YY" maxlength="5" required>
                    </div>
                    <div class="form-group">
                        <label for="cvv">
                            <i class="fas fa-lock"></i>
                            CVV
                        </label>
                        <input type="text" id="cvv" name="cvv" placeholder="123" maxlength="3" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="cardholder-name">
                        <i class="fas fa-user"></i>
                        Cardholder Name
                    </label>
                    <input type="text" id="cardholder-name" name="cardholderName" placeholder="John Doe" required>
                </div>
                <div class="payment-amount">
                    <span>Amount to Pay:</span>
                    <strong id="debit-amount">Rs. 0.00</strong>
                </div>
                <div class="form-group checkbox-group">
                    <label>
                        <input type="checkbox" name="saveCard" id="save-card">
                        Save card for future payments
                    </label>
                </div>
                <button type="submit" class="payment-submit-btn">
                    <i class="fas fa-lock"></i>
                    Pay Now
                </button>
            </form>
        `,
        cod: `
            <form class="payment-form" id="cod-form">
                <div class="cod-info">
                    <div class="cod-icon">
                        <i class="fas fa-money-bill-wave"></i>
                    </div>
                    <h4>Cash on Delivery</h4>
                    <p>Pay when your order arrives at your doorstep</p>
                </div>
                <div class="form-group">
                    <label for="cod-name">
                        <i class="fas fa-user"></i>
                        Full Name
                    </label>
                    <input type="text" id="cod-name" name="codName" placeholder="Enter your full name" required>
                </div>
                <div class="form-group">
                    <label for="cod-phone">
                        <i class="fas fa-phone"></i>
                        Phone Number
                    </label>
                    <input type="tel" id="cod-phone" name="codPhone" placeholder="+91 12345 67890" required>
                </div>
                <div class="form-group">
                    <label for="cod-address">
                        <i class="fas fa-map-marker-alt"></i>
                        Delivery Address
                    </label>
                    <textarea id="cod-address" name="codAddress" rows="4" placeholder="Enter your complete delivery address" required></textarea>
                </div>
                <div class="form-group">
                    <label for="cod-pincode">
                        <i class="fas fa-map-pin"></i>
                        Pincode
                    </label>
                    <input type="text" id="cod-pincode" name="codPincode" placeholder="123456" maxlength="6" required>
                </div>
                <div class="payment-amount cod-amount">
                    <span>Amount to Pay on Delivery:</span>
                    <strong id="cod-amount">Rs. 0.00</strong>
                </div>
                <div class="cod-note">
                    <i class="fas fa-info-circle"></i>
                    <p>Note: An additional ₹50 will be charged for Cash on Delivery orders.</p>
                </div>
                <button type="submit" class="payment-submit-btn cod-submit">
                    <i class="fas fa-check"></i>
                    Confirm Order
                </button>
            </form>
        `
    };
    
    // Open payment modal
    function openPaymentModal(paymentType) {
        paymentModalTitle.textContent = getPaymentTitle(paymentType);
        paymentModalBody.innerHTML = paymentForms[paymentType];
        paymentModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        
        // Update amount
        const cart = getCart();
        const total = calculateTotal(cart);
        const amountElement = paymentModalBody.querySelector(`#${paymentType}-amount`);
        if (amountElement) {
            amountElement.textContent = `Rs. ${total.toFixed(2)}`;
        }
        
        // Add form validation and formatting
        if (paymentType === 'debit') {
            setupDebitCardForm();
        } else if (paymentType === 'upi') {
            setupUPIForm();
        } else if (paymentType === 'cod') {
            setupCODForm();
        }
    }
    
    // Close payment modal
    function closePaymentModal() {
        paymentModal.classList.remove('active');
        document.body.style.overflow = '';
        paymentModalBody.innerHTML = '';
    }
    
    // Get payment title
    function getPaymentTitle(type) {
        const titles = {
            upi: 'UPI Payment',
            debit: 'Debit Card Payment',
            cod: 'Cash on Delivery'
        };
        return titles[type] || 'Payment';
    }
    
    // Setup debit card form
    function setupDebitCardForm() {
        const cardNumber = document.getElementById('card-number');
        const expiryDate = document.getElementById('expiry-date');
        const cvv = document.getElementById('cvv');
        
        if (cardNumber) {
            cardNumber.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\s/g, '');
                value = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = value;
            });
        }
        
        if (expiryDate) {
            expiryDate.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }
        
        if (cvv) {
            cvv.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
        
        const form = document.getElementById('debit-form');
        if (form) {
            form.addEventListener('submit', handleDebitPayment);
        }
    }
    
    // Setup UPI form
    function setupUPIForm() {
        const form = document.getElementById('upi-form');
        if (form) {
            form.addEventListener('submit', handleUPIPayment);
        }
    }
    
    // Setup COD form
    function setupCODForm() {
        const form = document.getElementById('cod-form');
        if (form) {
            form.addEventListener('submit', handleCODPayment);
        }
        
        const pincode = document.getElementById('cod-pincode');
        if (pincode) {
            pincode.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    }
    
    // Handle debit card payment
    function handleDebitPayment(e) {
        e.preventDefault();
        // Simulate payment processing
        showPaymentSuccess('Debit Card');
    }
    
    // Handle UPI payment
    function handleUPIPayment(e) {
        e.preventDefault();
        // Simulate payment processing
        showPaymentSuccess('UPI');
    }
    
    // Handle COD payment
    function handleCODPayment(e) {
        e.preventDefault();
        // Simulate order confirmation
        showPaymentSuccess('Cash on Delivery');
    }
    
    // Show payment success
    function showPaymentSuccess(method) {
        paymentModalBody.innerHTML = `
            <div class="payment-success">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h4>Payment Successful!</h4>
                <p>Your order has been confirmed via ${method}.</p>
                <p>You will receive a confirmation email shortly.</p>
                <button class="payment-submit-btn" onclick="window.location.href='index.html'">
                    Continue Shopping
                </button>
            </div>
        `;
    }
    
    // Calculate total
    function calculateTotal(cart) {
        return cart.reduce((total, item) => {
            return total + (parseFloat(item.price) * item.quantity);
        }, 0);
    }
    
    // Event listeners
    paymentOptions.forEach(option => {
        option.addEventListener('click', () => {
            const paymentType = option.getAttribute('data-payment');
            openPaymentModal(paymentType);
        });
    });
    
    paymentModalClose.addEventListener('click', closePaymentModal);
    
    paymentModal.addEventListener('click', (e) => {
        if (e.target === paymentModal) {
            closePaymentModal();
        }
    });
    
    // Close on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && paymentModal.classList.contains('active')) {
            closePaymentModal();
        }
    });
});

