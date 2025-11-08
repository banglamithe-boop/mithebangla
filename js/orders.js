// Order Tracking and Management JavaScript

// Track an order by order ID
function trackOrder(orderId) {
    if (!orderId || orderId.trim() === '') {
        showMessage('Please enter a valid order ID', 'error');
        return;
    }
    
    showLoadingMessage('Tracking order...');
    
    db.collection('orders').doc(orderId).get()
        .then(doc => {
            hideLoadingMessage();
            
            if (doc.exists) {
                const order = doc.data();
                displayOrderTracking(order, orderId);
            } else {
                showMessage('Order not found. Please check your order ID.', 'error');
            }
        })
        .catch(error => {
            hideLoadingMessage();
            console.error('Error tracking order:', error);
            showMessage('Error tracking order. Please try again.', 'error');
        });
}

// Display order tracking information
function displayOrderTracking(order, orderId) {
    const modal = document.createElement('div');
    modal.id = 'orderTrackingModal';
    modal.className = 'modal';
    modal.style.display = 'block';
    
    const statusSteps = [
        { status: 'pending', label: 'Order Placed', icon: '📋' },
        { status: 'processing', label: 'Processing', icon: '⚙️' },
        { status: 'shipped', label: 'Shipped', icon: '🚚' },
        { status: 'delivered', label: 'Delivered', icon: '✅' }
    ];
    
    const currentStatusIndex = statusSteps.findIndex(step => step.status === order.status);
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <div class="modal-header">
                <h2>📦 Order Tracking - #${orderId.substring(0, 8).toUpperCase()}</h2>
                <span class="close" onclick="closeOrderTrackingModal()">&times;</span>
            </div>
            <div class="order-tracking-content">
                <div class="order-status-timeline">
                    ${statusSteps.map((step, index) => `
                        <div class="status-step ${index <= currentStatusIndex ? 'completed' : ''}">
                            <div class="status-icon">${step.icon}</div>
                            <div class="status-label">${step.label}</div>
                            <div class="status-line"></div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="order-details">
                    <div class="order-info">
                        <h3>Order Information</h3>
                        <p><strong>Order ID:</strong> #${orderId.substring(0, 8).toUpperCase()}</p>
                        <p><strong>Order Date:</strong> ${order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'N/A'}</p>
                        <p><strong>Status:</strong> <span class="order-status ${order.status}">${order.status}</span></p>
                        <p><strong>Total Amount:</strong> BDT ${order.totalAmount}</p>
                    </div>
                    
                    <div class="customer-info">
                        <h3>Customer Information</h3>
                        <p><strong>Name:</strong> ${order.customerName}</p>
                        <p><strong>Phone:</strong> ${order.customerPhone}</p>
                        <p><strong>Email:</strong> ${order.customerEmail || 'N/A'}</p>
                        <p><strong>Address:</strong> ${order.customerAddress}</p>
                    </div>
                    
                    <div class="order-items">
                        <h3>Order Items</h3>
                        ${order.items.map(item => `
                            <div class="order-item">
                                <img src="${item.image}" alt="${item.name}" class="item-image">
                                <div class="item-details">
                                    <h4>${item.name}</h4>
                                    <p>Quantity: ${item.quantity}</p>
                                    <p>Price: BDT ${item.price}</p>
                                    ${item.variant ? `<p>Variant: ${item.variant}</p>` : ''}
                                </div>
                                <div class="item-total">
                                    BDT ${(item.price * item.quantity)}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="order-summary">
                        <h3>Order Summary</h3>
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span>BDT ${order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)}</span>
                        </div>
                        <div class="summary-row">
                            <span>Shipping:</span>
                            <span>BDT ${order.shippingCharge || 120}</span>
                        </div>
                        ${order.discount ? `
                            <div class="summary-row">
                                <span>Discount:</span>
                                <span>-BDT ${order.discount}</span>
                            </div>
                        ` : ''}
                        <div class="summary-row total">
                            <span>Total:</span>
                            <span>BDT ${order.totalAmount}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add tracking styles
    const trackingStyles = `
        <style>
            .order-tracking-content { padding: 2rem; }
            .order-status-timeline { display: flex; justify-content: space-between; margin-bottom: 2rem; position: relative; }
            .status-step { text-align: center; position: relative; flex: 1; }
            .status-icon { font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.3; transition: all 0.3s ease; }
            .status-label { font-size: 0.9rem; font-weight: 600; opacity: 0.3; transition: all 0.3s ease; }
            .status-line { position: absolute; top: 1rem; left: 50%; width: 100%; height: 2px; background: #e9ecef; z-index: -1; }
            .status-step:last-child .status-line { display: none; }
            .status-step.completed .status-icon, .status-step.completed .status-label { opacity: 1; color: #28a745; }
            .status-step.completed .status-line { background: #28a745; }
            .order-details { display: grid; gap: 2rem; }
            .order-info, .customer-info, .order-items, .order-summary { background: #f8f9fa; padding: 1.5rem; border-radius: 10px; }
            .order-info h3, .customer-info h3, .order-items h3, .order-summary h3 { margin-bottom: 1rem; color: #495057; }
            .order-info p, .customer-info p { margin: 0.5rem 0; }
            .order-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: white; border-radius: 8px; margin-bottom: 1rem; }
            .item-image { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; }
            .item-details { flex: 1; }
            .item-details h4 { margin: 0 0 0.5rem 0; }
            .item-details p { margin: 0.2rem 0; font-size: 0.9rem; color: #6c757d; }
            .item-total { font-weight: 600; }
            .summary-row { display: flex; justify-content: space-between; margin: 0.5rem 0; }
            .summary-row.total { font-weight: 600; font-size: 1.1rem; border-top: 2px solid #dee2e6; padding-top: 0.5rem; }
            .order-status { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; text-transform: capitalize; }
            .order-status.pending { background: #fff3cd; color: #856404; }
            .order-status.processing { background: #cce5ff; color: #004085; }
            .order-status.shipped { background: #d1ecf1; color: #0c5460; }
            .order-status.delivered { background: #d4edda; color: #155724; }
            .order-status.cancelled { background: #f8d7da; color: #721c24; }
        </style>
    `;
    
    if (!document.querySelector('#orderTrackingStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'orderTrackingStyles';
        styleElement.innerHTML = trackingStyles;
        document.head.appendChild(styleElement);
    }
}

// Close order tracking modal
function closeOrderTrackingModal() {
    const modal = document.getElementById('orderTrackingModal');
    if (modal) {
        modal.remove();
    }
}

// Show order tracking form
function showOrderTracking() {
    const modal = document.createElement('div');
    modal.id = 'trackingFormModal';
    modal.className = 'modal';
    modal.style.display = 'block';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 400px;">
            <div class="modal-header">
                <h2>📦 Track Your Order</h2>
                <span class="close" onclick="closeTrackingFormModal()">&times;</span>
            </div>
            <div class="modal-body">
                <form id="trackingForm" onsubmit="handleTrackingSubmit(event)">
                    <div class="form-group">
                        <label for="orderId">Order ID</label>
                        <input type="text" id="orderId" name="orderId" placeholder="Enter your order ID" required>
                        <small>You can find your order ID in your order confirmation or email.</small>
                    </div>
                    <div class="form-group">
                        <label for="customerPhone">Phone Number</label>
                        <input type="tel" id="customerPhone" name="customerPhone" placeholder="Enter your phone number" required>
                        <small>This should match the phone number used during checkout.</small>
                    </div>
                    <button type="submit" class="btn btn-primary" style="width: 100%;">Track Order</button>
                </form>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// Handle tracking form submission
function handleTrackingSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const orderId = formData.get('orderId').trim();
    const customerPhone = formData.get('customerPhone').trim();
    
    closeTrackingFormModal();
    trackOrderWithVerification(orderId, customerPhone);
}

// Track order with phone verification
function trackOrderWithVerification(orderId, customerPhone) {
    showLoadingMessage('Verifying and tracking order...');
    
    db.collection('orders').doc(orderId).get()
        .then(doc => {
            hideLoadingMessage();
            
            if (doc.exists) {
                const order = doc.data();
                
                // Verify phone number
                if (order.customerPhone === customerPhone) {
                    displayOrderTracking(order, orderId);
                } else {
                    showMessage('Phone number does not match our records. Please check and try again.', 'error');
                }
            } else {
                showMessage('Order not found. Please check your order ID.', 'error');
            }
        })
        .catch(error => {
            hideLoadingMessage();
            console.error('Error tracking order:', error);
            showMessage('Error tracking order. Please try again.', 'error');
        });
}

// Close tracking form modal
function closeTrackingFormModal() {
    const modal = document.getElementById('trackingFormModal');
    if (modal) {
        modal.remove();
    }
}

// Get user's orders (for logged-in users)
async function getUserOrders() {
    if (!currentUser) {
        showMessage('Please log in to view your orders', 'error');
        return;
    }
    
    try {
        const ordersSnapshot = await db.collection('orders')
            .where('userId', '==', currentUser.uid)
            .orderBy('createdAt', 'desc')
            .get();
        
        const orders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return orders;
    } catch (error) {
        console.error('Error getting user orders:', error);
        showMessage('Error loading your orders', 'error');
        return [];
    }
}

// Display user's orders
async function displayUserOrders() {
    const orders = await getUserOrders();
    
    if (orders.length === 0) {
        showMessage('You have no orders yet', 'info');
        return;
    }
    
    const modal = document.createElement('div');
    modal.id = 'userOrdersModal';
    modal.className = 'modal';
    modal.style.display = 'block';
    
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 800px;">
            <div class="modal-header">
                <h2>📋 My Orders</h2>
                <span class="close" onclick="closeUserOrdersModal()">&times;</span>
            </div>
            <div class="modal-body">
                <div class="orders-list">
                    ${orders.map(order => `
                        <div class="order-card">
                            <div class="order-header">
                                <div>
                                    <h3>Order #${order.id.substring(0, 8).toUpperCase()}</h3>
                                    <p class="order-date">${order.createdAt ? new Date(order.createdAt.toDate()).toLocaleDateString() : 'N/A'}</p>
                                </div>
                                <div class="order-status ${order.status}">${order.status}</div>
                            </div>
                            <div class="order-items-summary">
                                ${order.items.slice(0, 2).map(item => `
                                    <div class="order-item-summary">
                                        <img src="${item.image}" alt="${item.name}">
                                        <span>${item.name} x${item.quantity}</span>
                                    </div>
                                `).join('')}
                                ${order.items.length > 2 ? `<div class="more-items">+${order.items.length - 2} more items</div>` : ''}
                            </div>
                            <div class="order-footer">
                                <div class="order-total">Total: BDT ${order.totalAmount}</div>
                                <button class="btn btn-primary" onclick="displayOrderTracking(${JSON.stringify(order).replace(/"/g, '&quot;')}, '${order.id}')">View Details</button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Add user orders styles
    const userOrdersStyles = `
        <style>
            .orders-list { display: grid; gap: 1rem; }
            .order-card { background: white; border: 1px solid #e9ecef; border-radius: 10px; padding: 1.5rem; transition: all 0.3s ease; }
            .order-card:hover { box-shadow: 0 5px 15px rgba(0,0,0,0.1); }
            .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; }
            .order-date { color: #6c757d; font-size: 0.9rem; margin: 0; }
            .order-items-summary { display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem; padding: 1rem; background: #f8f9fa; border-radius: 8px; }
            .order-item-summary { display: flex; align-items: center; gap: 0.5rem; }
            .order-item-summary img { width: 40px; height: 40px; object-fit: cover; border-radius: 5px; }
            .more-items { font-size: 0.9rem; color: #6c757d; }
            .order-footer { display: flex; justify-content: space-between; align-items: center; }
            .order-total { font-weight: 600; font-size: 1.1rem; }
        </style>
    `;
    
    if (!document.querySelector('#userOrdersStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'userOrdersStyles';
        styleElement.innerHTML = userOrdersStyles;
        document.head.appendChild(styleElement);
    }
}

// Close user orders modal
function closeUserOrdersModal() {
    const modal = document.getElementById('userOrdersModal');
    if (modal) {
        modal.remove();
    }
}

// Cancel order (if allowed)
async function cancelOrder(orderId) {
    if (!confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
        return;
    }
    
    try {
        const orderDoc = await db.collection('orders').doc(orderId).get();
        const order = orderDoc.data();
        
        // Check if order can be cancelled (only pending orders can be cancelled)
        if (order.status !== 'pending') {
            showMessage('Only pending orders can be cancelled', 'error');
            return;
        }
        
        // Update order status
        await db.collection('orders').doc(orderId).update({
            status: 'cancelled',
            cancelledAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Restore product stock
        for (const item of order.items) {
            const productRef = db.collection('products').doc(item.productId);
            await productRef.update({
                stock: firebase.firestore.FieldValue.increment(item.quantity)
            });
        }
        
        showMessage('Order cancelled successfully', 'success');
        
        // Refresh the order display
        closeOrderTrackingModal();
        
    } catch (error) {
        console.error('Error cancelling order:', error);
        showMessage('Error cancelling order', 'error');
    }
}

// Export functions for global use
window.orderFunctions = {
    trackOrder: trackOrder,
    showOrderTracking: showOrderTracking,
    closeOrderTrackingModal: closeOrderTrackingModal,
    displayUserOrders: displayUserOrders,
    closeUserOrdersModal: closeUserOrdersModal,
    cancelOrder: cancelOrder
};