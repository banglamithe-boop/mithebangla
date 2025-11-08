// Promotional Features JavaScript

// Promotional banners and discount codes
const promotionalBanners = [
    {
        id: 1,
        title: "🥭 Mango Festival - 20% OFF!",
        description: "Get 20% discount on all mango products",
        discountCode: "MANGO20",
        discountPercentage: 20,
        validCategories: ["mangoes"],
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        isActive: true,
        backgroundColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
    },
    {
        id: 2,
        title: "🥛 Dairy Delights - Buy 2 Get 1 Free!",
        description: "Buy any 2 dairy products, get 1 free",
        discountCode: "DAIRYBOGO",
        discountType: "bogo",
        validCategories: ["dairy"],
        validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        isActive: true,
        backgroundColor: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
    },
    {
        id: 3,
        title: "🍬 Sweet Treats - Free Shipping!",
        description: "Free shipping on orders over BDT 500",
        discountCode: "SWEETSHIP",
        discountType: "free_shipping",
        minimumOrder: 500,
        validCategories: ["sweets"],
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        isActive: true,
        backgroundColor: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
    }
];

// Initialize promotional features
document.addEventListener('DOMContentLoaded', function() {
    initializePromotions();
});

function initializePromotions() {
    displayPromotionalBanners();
    setupPromoCodeValidation();
    checkActivePromotions();
}

// Display promotional banners on homepage
function displayPromotionalBanners() {
    const bannerContainer = document.getElementById('promotionalBanners');
    if (!bannerContainer) return;
    
    const activeBanners = promotionalBanners.filter(banner => 
        banner.isActive && new Date() < banner.validUntil
    );
    
    if (activeBanners.length === 0) return;
    
    bannerContainer.innerHTML = activeBanners.map(banner => `
        <div class="promo-banner" style="background: ${banner.backgroundColor}; color: white;">
            <div class="promo-content">
                <h3>${banner.title}</h3>
                <p>${banner.description}</p>
                <div class="promo-code">
                    <span>Use code: </span>
                    <strong>${banner.discountCode}</strong>
                    <button class="copy-code-btn" onclick="copyPromoCode('${banner.discountCode}')">Copy</button>
                </div>
                <div class="promo-validity">
                    Valid until: ${banner.validUntil.toLocaleDateString()}
                </div>
            </div>
        </div>
    `).join('');
    
    // Add promotional banner styles
    const promoStyles = `
        <style>
            .promo-banner {
                margin: 2rem 0;
                padding: 2rem;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                animation: slideInUp 0.6s ease;
            }
            .promo-content {
                text-align: center;
                max-width: 600px;
                margin: 0 auto;
            }
            .promo-banner h3 {
                font-size: 1.8rem;
                margin-bottom: 0.5rem;
                text-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .promo-banner p {
                font-size: 1.1rem;
                margin-bottom: 1rem;
                opacity: 0.9;
            }
            .promo-code {
                background: rgba(255,255,255,0.2);
                padding: 1rem;
                border-radius: 10px;
                margin: 1rem 0;
                display: inline-block;
            }
            .promo-code strong {
                font-size: 1.3rem;
                letter-spacing: 2px;
                margin: 0 0.5rem;
            }
            .copy-code-btn {
                background: white;
                color: #333;
                border: none;
                padding: 0.5rem 1rem;
                border-radius: 5px;
                cursor: pointer;
                font-weight: 600;
                transition: all 0.3s ease;
            }
            .copy-code-btn:hover {
                background: #f8f9fa;
                transform: translateY(-2px);
            }
            .promo-validity {
                font-size: 0.9rem;
                opacity: 0.8;
                margin-top: 1rem;
            }
            @keyframes slideInUp {
                from {
                    transform: translateY(30px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
        </style>
    `;
    
    if (!document.querySelector('#promoBannerStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'promoBannerStyles';
        styleElement.innerHTML = promoStyles;
        document.head.appendChild(styleElement);
    }
}

// Copy promotional code to clipboard
function copyPromoCode(code) {
    navigator.clipboard.writeText(code).then(() => {
        showMessage(`Promo code "${code}" copied to clipboard!`, 'success');
        
        // Add visual feedback
        const button = event.target;
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        button.style.background = '#28a745';
        button.style.color = 'white';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = 'white';
            button.style.color = '#333';
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy code:', err);
        showMessage('Failed to copy promo code', 'error');
    });
}

// Setup promo code validation in checkout
function setupPromoCodeValidation() {
    const promoCodeInput = document.getElementById('promoCode');
    const applyPromoBtn = document.getElementById('applyPromoBtn');
    
    if (!promoCodeInput || !applyPromoBtn) return;
    
    applyPromoBtn.addEventListener('click', validateAndApplyPromoCode);
    promoCodeInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            validateAndApplyPromoCode();
        }
    });
}

// Validate and apply promotional code
function validateAndApplyPromoCode() {
    const promoCodeInput = document.getElementById('promoCode');
    const code = promoCodeInput.value.trim().toUpperCase();
    
    if (!code) {
        showMessage('Please enter a promo code', 'error');
        return;
    }
    
    const promotion = promotionalBanners.find(p => 
        p.discountCode.toUpperCase() === code && 
        p.isActive && 
        new Date() < p.validUntil
    );
    
    if (!promotion) {
        showMessage('Invalid or expired promo code', 'error');
        return;
    }
    
    // Check if promotion applies to cart items
    const cart = getCart();
    const applicableItems = getApplicableItemsForPromotion(promotion, cart);
    
    if (applicableItems.length === 0) {
        showMessage('This promo code does not apply to items in your cart', 'error');
        return;
    }
    
    // Apply promotion
    applyPromotionToCart(promotion, applicableItems);
    showMessage(`Promo code "${code}" applied successfully!`, 'success');
    
    // Update UI
    displayAppliedPromotion(promotion);
    updateCartDisplay();
}

// Get applicable items for a promotion
function getApplicableItemsForPromotion(promotion, cart) {
    if (!promotion.validCategories || promotion.validCategories.length === 0) {
        return cart.items; // Applies to all items
    }
    
    return cart.items.filter(item => 
        promotion.validCategories.includes(item.category.toLowerCase())
    );
}

// Apply promotion to cart
function applyPromotionToCart(promotion, applicableItems) {
    const cart = getCart();
    
    // Store promotion details in cart
    cart.appliedPromotion = {
        code: promotion.discountCode,
        type: promotion.discountType || 'percentage',
        value: promotion.discountPercentage || 0,
        applicableItems: applicableItems,
        minimumOrder: promotion.minimumOrder || 0
    };
    
    saveCart(cart);
}

// Display applied promotion in cart
function displayAppliedPromotion(promotion) {
    const promoDisplay = document.getElementById('appliedPromotion');
    if (!promoDisplay) return;
    
    promoDisplay.innerHTML = `
        <div class="applied-promotion">
            <div class="promotion-info">
                <span>Applied: ${promotion.title}</span>
                <button class="remove-promo" onclick="removeAppliedPromotion()">Remove</button>
            </div>
        </div>
    `;
    
    // Show promotional savings in total calculation
    updatePromotionalSavings();
}

// Remove applied promotion
function removeAppliedPromotion() {
    const cart = getCart();
    delete cart.appliedPromotion;
    saveCart(cart);
    
    // Clear promo code input
    const promoCodeInput = document.getElementById('promoCode');
    if (promoCodeInput) {
        promoCodeInput.value = '';
    }
    
    // Remove display
    const promoDisplay = document.getElementById('appliedPromotion');
    if (promoDisplay) {
        promoDisplay.innerHTML = '';
    }
    
    updateCartDisplay();
    showMessage('Promotion removed', 'info');
}

// Calculate promotional savings
function calculatePromotionalSavings() {
    const cart = getCart();
    if (!cart.appliedPromotion) return 0;
    
    const promotion = cart.appliedPromotion;
    let savings = 0;
    
    switch (promotion.type) {
        case 'percentage':
            const applicableSubtotal = promotion.applicableItems.reduce((sum, item) => {
                return sum + (item.price * item.quantity);
            }, 0);
            savings = (applicableSubtotal * promotion.value) / 100;
            break;
            
        case 'bogo':
            // Buy One Get One Free logic
            promotion.applicableItems.forEach(item => {
                const freeItems = Math.floor(item.quantity / 2);
                savings += freeItems * item.price;
            });
            break;
            
        case 'free_shipping':
            if (getCartSubtotal() >= promotion.minimumOrder) {
                savings = 120; // Fixed shipping charge
            }
            break;
    }
    
    return Math.round(savings);
}

// Update promotional savings display
function updatePromotionalSavings() {
    const savingsElement = document.getElementById('promotionalSavings');
    const savings = calculatePromotionalSavings();
    
    if (savingsElement && savings > 0) {
        savingsElement.innerHTML = `
            <div class="savings-row">
                <span>Promotional Discount:</span>
                <span style="color: #28a745;">-BDT ${savings}</span>
            </div>
        `;
    }
}

// Check for active promotions and show notifications
function checkActivePromotions() {
    const activePromotions = promotionalBanners.filter(p => 
        p.isActive && new Date() < p.validUntil
    );
    
    if (activePromotions.length > 0 && Math.random() < 0.3) { // 30% chance to show
        const randomPromotion = activePromotions[Math.floor(Math.random() * activePromotions.length)];
        showPromotionNotification(randomPromotion);
    }
}

// Show promotion notification
function showPromotionNotification(promotion) {
    const notification = document.createElement('div');
    notification.className = 'promotion-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">🎉</span>
            <div class="notification-text">
                <strong>${promotion.title}</strong>
                <p>${promotion.description}</p>
            </div>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
    
    // Add notification styles
    const notificationStyles = `
        <style>
            .promotion-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 1rem;
                border-radius: 10px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 1000;
                max-width: 300px;
                animation: slideInRight 0.5s ease;
            }
            .notification-content {
                display: flex;
                align-items: flex-start;
                gap: 0.5rem;
            }
            .notification-icon {
                font-size: 1.5rem;
                margin-top: 0.2rem;
            }
            .notification-text {
                flex: 1;
            }
            .notification-text strong {
                display: block;
                margin-bottom: 0.3rem;
            }
            .notification-text p {
                margin: 0;
                font-size: 0.9rem;
                opacity: 0.9;
            }
            .notification-close {
                background: none;
                border: none;
                color: white;
                font-size: 1.5rem;
                cursor: pointer;
                padding: 0;
                line-height: 1;
            }
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        </style>
    `;
    
    if (!document.querySelector('#notificationStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'notificationStyles';
        styleElement.innerHTML = notificationStyles;
        document.head.appendChild(styleElement);
    }
}

// Seasonal promotions (automatically activate based on date)
function checkSeasonalPromotions() {
    const now = new Date();
    const month = now.getMonth();
    
    // Summer mango season (April-August)
    if (month >= 3 && month <= 7) {
        activateMangoSeasonPromotions();
    }
    
    // Winter dairy season (November-February)
    if (month >= 10 || month <= 1) {
        activateWinterDairyPromotions();
    }
    
    // Festival seasons
    if (isFestivalSeason(now)) {
        activateFestivalPromotions();
    }
}

function activateMangoSeasonPromotions() {
    // Add mango-specific promotions
    const mangoPromotions = [
        {
            id: 'mango-season',
            title: "🌞 Summer Mango Festival!",
            description: "Up to 30% off on premium mangoes",
            discountCode: "SUMMERMANGO",
            discountPercentage: 30,
            validCategories: ["mangoes"],
            validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            isActive: true,
            backgroundColor: "linear-gradient(135deg, #ff9a56 0%, #ffad56 100%)"
        }
    ];
    
    // Add to promotional banners if not already present
    mangoPromotions.forEach(promo => {
        if (!promotionalBanners.find(p => p.id === promo.id)) {
            promotionalBanners.push(promo);
        }
    });
}

function activateWinterDairyPromotions() {
    // Add winter dairy promotions
    const winterPromotions = [
        {
            id: 'winter-dairy',
            title: "❄️ Winter Warmth - Dairy Special!",
            description: "20% off on all dairy products",
            discountCode: "WINTERDAIRY",
            discountPercentage: 20,
            validCategories: ["dairy"],
            validUntil: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
            isActive: true,
            backgroundColor: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
        }
    ];
    
    winterPromotions.forEach(promo => {
        if (!promotionalBanners.find(p => p.id === promo.id)) {
            promotionalBanners.push(promo);
        }
    });
}

function isFestivalSeason(date) {
    // Check for major festivals (simplified)
    const month = date.getMonth();
    const day = date.getDate();
    
    // Eid (simplified - would need proper Islamic calendar)
    // Durga Puja (October)
    // Diwali (October-November)
    // Christmas (December)
    
    return (month === 9 && day >= 20) || // Durga Puja season
           (month === 10) || // Diwali season
           (month === 11); // Christmas season
}

function activateFestivalPromotions() {
    const festivalPromotions = [
        {
            id: 'festival-special',
            title: "🎉 Festival Special Offer!",
            description: "15% off on all sweets and special items",
            discountCode: "FESTIVAL15",
            discountPercentage: 15,
            validCategories: ["sweets"],
            validUntil: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
            isActive: true,
            backgroundColor: "linear-gradient(135deg, #ff6b6b 0%, #ffa726 100%)"
        }
    ];
    
    festivalPromotions.forEach(promo => {
        if (!promotionalBanners.find(p => p.id === promo.id)) {
            promotionalBanners.push(promo);
        }
    });
}

// Export functions for global use
window.promotionFunctions = {
    initializePromotions: initializePromotions,
    copyPromoCode: copyPromoCode,
    validateAndApplyPromoCode: validateAndApplyPromoCode,
    removeAppliedPromotion: removeAppliedPromotion,
    calculatePromotionalSavings: calculatePromotionalSavings,
    checkSeasonalPromotions: checkSeasonalPromotions,
    displayPromotionalBanners: displayPromotionalBanners
};