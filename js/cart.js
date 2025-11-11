// Shopping Cart Functions
let cart = [];
let cartModalOpen = false;

// Google Sheets Integration
const saveOrderToGoogleSheet = async (orderData) => {
    const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzAym6jJC68Z-jf-SUYQIudkE3K6yLwmGVrFIHSWbxaQBCmIPjt4ttWxeHnMzAnwdFrQQ/exec";
    
    try {
        const response = await fetch(WEB_APP_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(orderData)
        });
        
        const result = await response.json();
        console.log('Order saved to Google Sheet:', result);
        return result;
    } catch (error) {
        console.error('Error saving order:', error);
        throw error;
    }
};

// Initialize cart from localStorage
function initializeCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
    updateCartUI();
}

// Add product to cart
function addToCart(productId, variant = null, quantity = 1) {
    // Get product details
    const product = allProducts.find(p => p.id === productId);
    if (!product) {
        showMessage('Product not found!', 'error');
        return;
    }
    
    // Check stock availability
    if (product.stock === 0) {
        showMessage('This product is out of stock!', 'error');
        return;
    }
    
    // Get selected variant if not provided
    if (!variant && product.variants && product.variants.length > 0) {
        const variantSelect = document.querySelector(`select[data-product-id="${productId}"]`);
        if (variantSelect) {
            variant = variantSelect.value;
        }
    }
    
    // Check if product already exists in cart
    const existingItem = cart.find(item => 
        item.productId === productId && 
        item.variant === variant
    );
    
    if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > product.stock) {
            showMessage(`Only ${product.stock} items available in stock!`, 'error');
            return;
        }
        existingItem.quantity = newQuantity;
    } else {
        // Add new item
        const newItem = {
            productId: productId,
            name: product.name,
            price: calculateDiscountedPrice(product.price, product.discount),
            originalPrice: product.price,
            variant: variant,
            quantity: quantity,
            image: product.image,
            maxStock: product.stock,
            category: product.category
        };
        cart.push(newItem);
    }
    
    saveCart();
    updateCartUI();
    showMessage('Product added to cart!', 'success');
    
    // Add animation to cart icon
    animateCartIcon();
}

// Remove item from cart
function removeFromCart(productId, variant = null) {
    cart = cart.filter(item => 
        !(item.productId === productId && item.variant === variant)
    );
    saveCart();
    updateCartUI();
    showMessage('Product removed from cart!', 'info');
}

// Update item quantity
function updateCartQuantity(productId, variant, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId, variant);
        return;
    }
    
    const item = cart.find(item => 
        item.productId === productId && item.variant === variant
    );
    
    if (item) {
        if (newQuantity > item.maxStock) {
            showMessage(`Only ${item.maxStock} items available!`, 'error');
            return;
        }
        item.quantity = newQuantity;
        saveCart();
        updateCartUI();
    }
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Process Order and Save to Google Sheets
async function processOrder(customerInfo = {}) {
    if (cart.length === 0) {
        showMessage('Your cart is empty!', 'error');
        return false;
    }

    try {
        const orderData = {
            name: customerInfo.name || 'Customer',
            email: customerInfo.email || 'no-email@example.com',
            product: cart.map(item => `${item.name} (${item.variant || 'No Variant'})`).join(', '),
            quantity: cart.reduce((total, item) => total + item.quantity, 0),
            price: getCartTotal().total
        };

        const result = await saveOrderToGoogleSheet(orderData);
        
        if (result.result === 'success') {
            showMessage('Order placed successfully! Data saved.', 'success');
            clearCart();
            return true;
        } else {
            showMessage('Order placed but data save failed: ' + result.message, 'warning');
            return true;
        }
    } catch (error) {
        showMessage('Order placed but data save failed. Please contact support.', 'warning');
        console.error('Order processing error:', error);
        return true;
    }
}

// Simple Checkout Function (আপনি পরে improve করবেন)
function checkout() {
    // For now, we'll use dummy customer data
    // আপনি পরে form দিয়ে real data নিতে পারবেন
    const customerInfo = {
        name: prompt('Enter your name:') || 'Unknown Customer',
        email: prompt('Enter your email:') || 'unknown@example.com'
    };

    if (customerInfo.name === 'Unknown Customer') {
        showMessage('Please provide your name to continue.', 'error');
        return;
    }

    processOrder(customerInfo);
}

// Update cart UI
function updateCartUI() {
    const cartCount = document.getElementById('cartCount');
    const cartItems = document.getElementById('cartItems');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTotal = document.getElementById('cartTotal');
    
    // Update cart count
    if (cartCount) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }
    
    // Update cart modal if it's open
    if (cartModalOpen && cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: #666;">
                    <i class="fas fa-shopping-cart" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                    <h3>Your cart is empty</h3>
                    <p>Add some products to get started!</p>
                </div>
            `;
        } else {
            cartItems.innerHTML = cart.map(item => `
                <div class="cart-item">
                    <div class="cart-item-image">
                        <div style="font-size: 1.5rem;">${item.image}</div>
                    </div>
                    <div class="cart-item-info">
                        <div class="cart-item-title">${item.name}</div>
                        ${item.variant ? `<div style="color: #666; font-size: 0.9rem;">${item.variant}</div>` : ''}
                        <div class="cart-item-price">BDT ${item.price}</div>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', '${item.variant}', ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', '${item.variant}', ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">BDT ${(item.price * item.quantity).toFixed(0)}</div>
                    <button class="remove-item" onclick="removeFromCart('${item.productId}', '${item.variant}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('');

            // Add Checkout Button
            cartItems.innerHTML += `
                <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #eee;">
                    <button onclick="checkout()" style="background: #10b981; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 1.1rem; cursor: pointer; width: 100%;">
                        <i class="fas fa-shopping-bag"></i> Place Order
                    </button>
                </div>
            `;
        }
        
        // Update totals
        if (cartSubtotal && cartTotal) {
            const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const shipping = 120; // Fixed shipping charge
            const total = subtotal + shipping;
            
            cartSubtotal.textContent = `BDT ${subtotal.toFixed(0)}`;
            cartTotal.textContent = `BDT ${total.toFixed(0)}`;
        }
    }
}

// Toggle cart modal
function toggleCart() {
    const modal = document.getElementById('cartModal');
    cartModalOpen = !cartModalOpen;
    
    if (cartModalOpen) {
        modal.style.display = 'block';
        updateCartUI();
    } else {
        modal.style.display = 'none';
    }
}

// Animate cart icon
function animateCartIcon() {
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.style.transform = 'scale(1.2)';
    cartIcon.style.transition = 'transform 0.3s ease';
    
    setTimeout(() => {
        cartIcon.style.transform = 'scale(1)';
    }, 300);
}

// Get cart total
function getCartTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 120; // Fixed shipping charge
    return {
        subtotal: subtotal,
        shipping: shipping,
        total: subtotal + shipping,
        items: cart.length
    };
}

// Clear cart
function clearCart() {
    cart = [];
    saveCart();
    updateCartUI();
}

// Get cart summary for checkout
function getCartSummary() {
    return cart.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        variant: item.variant,
        subtotal: item.price * item.quantity
    }));
}

// Apply promotional discount
function applyPromoCode(code) {
    const validCodes = {
        'WELCOME10': 10,
        'SWEET20': 20,
        'MANGO15': 15
    };
    
    if (validCodes[code]) {
        const discount = validCodes[code];
        // Apply discount to cart total
        const cartTotal = getCartTotal();
        const discountAmount = (cartTotal.subtotal * discount / 100);
        const newTotal = cartTotal.subtotal - discountAmount + cartTotal.shipping;
        
        return {
            success: true,
            discount: discount,
            discountAmount: discountAmount,
            newTotal: newTotal
        };
    }
    
    return {
        success: false,
        message: 'Invalid promo code'
    };
}

// Export functions for use in other files
window.cartFunctions = {
    cart: () => cart,
    addToCart: addToCart,
    removeFromCart: removeFromCart,
    updateCartQuantity: updateCartQuantity,
    clearCart: clearCart,
    getCartTotal: getCartTotal,
    getCartSummary: getCartSummary,
    applyPromoCode: applyPromoCode,
    toggleCart: toggleCart,
    checkout: checkout,
    processOrder: processOrder
};

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', initializeCart);
