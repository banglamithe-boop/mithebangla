// Checkout Functions
let checkoutData = {};

// Proceed to checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showMessage('Your cart is empty!', 'error');
        return;
    }
    
    if (!currentUser) {
        showMessage('Please login to proceed with checkout', 'error');
        showLogin();
        return;
    }
    
    // Navigate to dedicated checkout page
    window.location.href = 'checkout.html';
}

// Show checkout form
function showCheckoutForm() {
    const cartModal = document.getElementById('cartModal');
    cartModal.style.display = 'none';
    
    // Create checkout modal
    const checkoutModal = document.createElement('div');
    checkoutModal.id = 'checkoutModal';
    checkoutModal.className = 'modal';
    checkoutModal.style.display = 'block';
    
    const cartSummary = getCartSummary();
    const cartTotal = getCartTotal();
    
    checkoutModal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h2>Checkout</h2>
                <span class="close" onclick="closeCheckoutModal()">&times;</span>
            </div>
            <div class="checkout-content">
                <div class="checkout-section">
                    <h3>Delivery Information</h3>
                    <form id="checkoutForm">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <input type="text" id="firstName" placeholder="First Name" required>
                            <input type="text" id="lastName" placeholder="Last Name" required>
                        </div>
                        <input type="email" id="email" placeholder="Email Address" required>
                        <input type="tel" id="phone" placeholder="Phone Number" required>
                        <textarea id="address" placeholder="Delivery Address" rows="3" required></textarea>
                        <input type="text" id="city" placeholder="City" required>
                        <input type="text" id="postalCode" placeholder="Postal Code" required>
                        
                        <h3>Payment Method</h3>
                        <div style="margin-bottom: 1rem;">
                            <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                                <input type="radio" name="paymentMethod" value="cod" checked>
                                <span>💵 Cash on Delivery</span>
                            </label>
                            <p style="margin-left: 1.5rem; color: #666; font-size: 0.9rem;">
                                Pay when you receive your order. Additional BDT 10 handling fee.
                            </p>
                        </div>
                        
                        <h3>Promo Code (Optional)</h3>
                        <div style="display: flex; gap: 0.5rem; margin-bottom: 1rem;">
                            <input type="text" id="promoCode" placeholder="Enter promo code">
                            <button type="button" onclick="applyPromo()" style="padding: 0.5rem 1rem; background: #28a745; color: white; border: none; border-radius: 5px; cursor: pointer;">Apply</button>
                        </div>
                        <div id="promoResult"></div>
                    </form>
                </div>
                
                <div class="checkout-section">
                    <h3>Order Summary</h3>
                    <div class="order-summary">
                        ${cartSummary.map(item => `
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span>${item.name} ${item.variant ? `(${item.variant})` : ''} x ${item.quantity}</span>
                                <span>BDT ${item.subtotal.toFixed(0)}</span>
                            </div>
                        `).join('')}
                        <hr style="margin: 1rem 0;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>Subtotal:</span>
                            <span>BDT ${cartTotal.subtotal.toFixed(0)}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>Shipping:</span>
                            <span>BDT ${cartTotal.shipping}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <span>Cash on Delivery Fee:</span>
                            <span>BDT 10</span>
                        </div>
                        <div id="discountRow" style="display: none; justify-content: space-between; margin-bottom: 0.5rem; color: #28a745;">
                            <span>Discount:</span>
                            <span id="discountAmount">-BDT 0</span>
                        </div>
                        <hr style="margin: 1rem 0;">
                        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.2rem;">
                            <span>Total:</span>
                            <span id="finalTotal">BDT ${(cartTotal.total + 10).toFixed(0)}</span>
                        </div>
                    </div>
                    
                    <button type="submit" form="checkoutForm" style="width: 100%; margin-top: 1rem; padding: 1rem; background: linear-gradient(135deg, #ff6b6b, #ffa726); color: white; border: none; border-radius: 8px; font-size: 1.1rem; font-weight: bold; cursor: pointer;">
                        Place Order
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(checkoutModal);
    
    // Pre-fill user data if available
    if (currentUser) {
        db.collection('users').doc(currentUser.uid).get().then(doc => {
            if (doc.exists) {
                const userData = doc.data();
                document.getElementById('email').value = userData.email || '';
                document.getElementById('phone').value = userData.phone || '';
            }
        });
    }
    
    // Handle form submission
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);
}

// Close checkout modal
function closeCheckoutModal() {
    const checkoutModal = document.getElementById('checkoutModal');
    if (checkoutModal) {
        checkoutModal.remove();
    }
}

// Apply promo code
function applyPromo() {
    const promoCode = document.getElementById('promoCode').value.trim().toUpperCase();
    const promoResult = document.getElementById('promoResult');
    
    if (!promoCode) {
        promoResult.innerHTML = '<div class="error">Please enter a promo code</div>';
        return;
    }
    
    const result = cartFunctions.applyPromoCode(promoCode);
    
    if (result.success) {
        promoResult.innerHTML = `<div class="success">Promo code applied! ${result.discount}% discount</div>`;
        
        // Update order summary
        const discountRow = document.getElementById('discountRow');
        const discountAmount = document.getElementById('discountAmount');
        const finalTotal = document.getElementById('finalTotal');
        
        discountRow.style.display = 'flex';
        discountAmount.textContent = `-BDT ${result.discountAmount.toFixed(0)}`;
        finalTotal.textContent = `BDT ${result.newTotal.toFixed(0)}`;
        
        // Store discount info for order processing
        checkoutData.discount = result.discount;
        checkoutData.discountAmount = result.discountAmount;
        checkoutData.finalTotal = result.newTotal;
    } else {
        promoResult.innerHTML = `<div class="error">${result.message}</div>`;
    }
}

// Handle checkout form submission
async function handleCheckout(e) {
    e.preventDefault();
    
    if (cart.length === 0) {
        showMessage('Your cart is empty!', 'error');
        return;
    }
    
    // Get form data
    const formData = new FormData(e.target);
    const orderData = {
        customerInfo: {
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            postalCode: document.getElementById('postalCode').value
        },
        paymentMethod: document.querySelector('input[name="paymentMethod"]:checked').value,
        items: cartFunctions.getCartSummary(),
        subtotal: cartFunctions.getCartTotal().subtotal,
        shipping: cartFunctions.getCartTotal().shipping,
        codFee: 10, // Cash on delivery fee
        discount: checkoutData.discount || 0,
        discountAmount: checkoutData.discountAmount || 0,
        total: checkoutData.finalTotal || (cartFunctions.getCartTotal().total + 10),
        status: 'pending',
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        userId: currentUser.uid
    };
    
    // Disable submit button
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading"></span> Processing Order...';
    
    try {
        // Create order in Firebase
        const orderRef = await db.collection('orders').add(orderData);
        
        // Update product stock
        await updateProductStock(orderData.items);
        
        // Clear cart
        cartFunctions.clearCart();
        
        // Show success message
        closeCheckoutModal();
        showOrderSuccess(orderRef.id, orderData);
        
    } catch (error) {
        console.error('Checkout error:', error);
        showMessage('Error processing order. Please try again.', 'error');
        
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Place Order';
    }
}

// Update product stock after order
async function updateProductStock(items) {
    const batch = db.batch();
    
    for (const item of items) {
        const productRef = db.collection('products').doc(item.productId);
        const productDoc = await productRef.get();
        
        if (productDoc.exists) {
            const currentStock = productDoc.data().stock;
            const newStock = Math.max(0, currentStock - item.quantity);
            
            batch.update(productRef, {
                stock: newStock,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
    }
    
    await batch.commit();
}

// Show order success message
function showOrderSuccess(orderId, orderData) {
    const successModal = document.createElement('div');
    successModal.id = 'successModal';
    successModal.className = 'modal';
    successModal.style.display = 'block';
    
    successModal.innerHTML = `
        <div class="modal-content" style="max-width: 500px; text-align: center;">
            <div class="modal-header" style="background: linear-gradient(135deg, #28a745, #20c997);">
                <h2 style="color: white;">Order Placed Successfully!</h2>
                <span class="close" onclick="closeSuccessModal()">&times;</span>
            </div>
            <div style="padding: 2rem;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
                <h3>Thank you for your order!</h3>
                <p style="margin: 1rem 0; color: #666;">
                    Your order has been received and is being processed.
                </p>
                <div style="background: #f8f9fa; padding: 1rem; border-radius: 10px; margin: 1rem 0;">
                    <p><strong>Order ID:</strong> ${orderId}</p>
                    <p><strong>Total Amount:</strong> BDT ${orderData.total.toFixed(0)}</p>
                    <p><strong>Payment Method:</strong> ${orderData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</p>
                </div>
                <p style="color: #666; font-size: 0.9rem;">
                    You will receive an order confirmation email shortly.
                    Our team will contact you to confirm delivery details.
                </p>
                <button onclick="closeSuccessModal()" style="margin-top: 1rem; padding: 0.8rem 2rem; background: #28a745; color: white; border: none; border-radius: 25px; cursor: pointer;">
                    Continue Shopping
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(successModal);
}

// Close success modal
function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) {
        successModal.remove();
    }
    
    // Reload products to update stock
    loadProductsFromFirebase();
}

// Export functions
window.checkoutFunctions = {
    proceedToCheckout: proceedToCheckout,
    showCheckoutForm: showCheckoutForm,
    closeCheckoutModal: closeCheckoutModal,
    applyPromo: applyPromo
};

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    const checkoutModal = document.getElementById('checkoutModal');
    const successModal = document.getElementById('successModal');
    
    if (e.target === checkoutModal) {
        closeCheckoutModal();
    }
    if (e.target === successModal) {
        closeSuccessModal();
    }
});
