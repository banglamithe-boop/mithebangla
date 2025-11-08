// Main JavaScript file - Initialize everything

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    console.log('🛍️ Mithe Bangla E-commerce initializing...');
    
    // Initialize all components
    initializeApp();
    
    // Initialize promotions
    if (typeof initPromotions === 'function') {
        initPromotions();
    }
    
    // Initialize admin panel
    if (typeof initAdminPanel === 'function') {
        initAdminPanel();
    }
});

// Initialize the application
async function initializeApp() {
    try {
        // Show loading message
        showLoadingMessage('Initializing Mithe Bangla...');
        
        // Wait for Firebase to initialize
        await waitForFirebase();
        
        // Initialize products
        initializeProducts();
        
        // Initialize cart
        initializeCart();
        
        // Set up event listeners
        setupGlobalEventListeners();
        
        // Hide loading message
        hideLoadingMessage();
        
        // Show welcome message
        showMessage('Welcome to Mithe Bangla! 🥛🍬🥭', 'success');
        
        console.log('✅ Mithe Bangla initialized successfully!');
        
    } catch (error) {
        console.error('❌ Error initializing app:', error);
        showMessage('Error loading the store. Please refresh the page.', 'error');
    }
}

// Wait for Firebase to be ready
function waitForFirebase() {
    return new Promise((resolve) => {
        const checkFirebase = () => {
            if (typeof firebase !== 'undefined' && firebase.auth) {
                resolve();
            } else {
                setTimeout(checkFirebase, 100);
            }
        };
        checkFirebase();
    });
}

// Set up global event listeners
function setupGlobalEventListeners() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    if (navLinks && navLinks.length > 0) {
        navLinks.forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
    
    // Contact form submission
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactForm);
    }

    // Order tracking form submission
    const orderTrackingForm = document.getElementById('orderTrackingForm');
    if (orderTrackingForm) {
        orderTrackingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (typeof trackOrderFromForm === 'function') {
                trackOrderFromForm();
            }
        });
    }
    
    // Search functionality (already handled in products.js)
    // Cart functionality (already handled in cart.js)
    // Auth functionality (already handled in auth.js)
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Scroll animations
    setupScrollAnimations();
    
    // Admin panel toggle (if user is admin)
    setupAdminPanel();
}

// Handle contact form submission
function handleContactForm(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const contactData = {
        name: formData.get('name') || e.target.querySelector('input[type="text"]').value,
        email: formData.get('email') || e.target.querySelector('input[type="email"]').value,
        message: formData.get('message') || e.target.querySelector('textarea').value,
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    // Save to Firebase
    db.collection('contacts').add(contactData)
        .then(() => {
            showMessage('Thank you for your message! We\'ll get back to you soon.', 'success');
            e.target.reset();
        })
        .catch((error) => {
            console.error('Error saving contact form:', error);
            showMessage('Error sending message. Please try again.', 'error');
        });
}

// Keyboard shortcuts
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + K for search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.focus();
        }
        return; // Exit early if we handled the shortcut
    }
    
    // Escape to close modals
    if (e.key === 'Escape') {
        closeAllModals();
    }
    
    // Ctrl/Cmd + / for help
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        if (typeof showHelp === 'function') {
            showHelp();
        }
    }
}

// Close all modals
function closeAllModals() {
    const modals = ['cartModal', 'authModal', 'checkoutModal', 'successModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    });
}

// Setup scroll animations
function setupScrollAnimations() {
    const elements = document.querySelectorAll('.product-card, .category-card, .about-content, .contact-content');
    if (!elements || elements.length === 0) return;
    
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
}

// Setup admin panel (if user is admin)
async function setupAdminPanel() {
    if (!currentUser) return;
    
    try {
        const isUserAdmin = await isAdmin();
        if (isUserAdmin) {
            // Add admin panel link to navigation
            const navMenu = document.querySelector('.nav-menu');
            if (navMenu) {
                const adminLink = document.createElement('li');
                adminLink.innerHTML = '<a href="#" onclick="showAdminPanel()" class="nav-link">Admin</a>';
                navMenu.appendChild(adminLink);
            }
            
            // Add admin styles
            const adminStyles = `
                <style>
                    .admin-panel {
                        background: white;
                        border-radius: 15px;
                        padding: 2rem;
                        margin: 2rem 0;
                        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                    }
                    .admin-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 2rem;
                        padding-bottom: 1rem;
                        border-bottom: 2px solid #e9ecef;
                    }
                    .admin-tabs {
                        display: flex;
                        gap: 1rem;
                        margin-bottom: 2rem;
                    }
                    .admin-tab {
                        padding: 0.8rem 1.5rem;
                        background: #f8f9fa;
                        border: none;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: all 0.3s ease;
                    }
                    .admin-tab.active {
                        background: linear-gradient(135deg, #ff6b6b, #ffa726);
                        color: white;
                    }
                </style>
            `;
            document.head.insertAdjacentHTML('beforeend', adminStyles);
        }
    } catch (error) {
        console.warn('Error setting up admin panel:', error);
    }
}

// Show admin panel
function showAdminPanel() {
    // Create admin modal
    const adminModal = document.createElement('div');
    adminModal.id = 'adminModal';
    adminModal.className = 'modal';
    adminModal.style.display = 'block';
    
    adminModal.innerHTML = `
        <div class="modal-content" style="max-width: 90%; max-height: 90vh; overflow-y: auto;">
            <div class="modal-header">
                <h2>Admin Panel - Mithe Bangla</h2>
                <span class="close" onclick="closeAdminModal()">&times;</span>
            </div>
            <div class="admin-panel">
                <div class="admin-tabs">
                    <button class="admin-tab active" onclick="showAdminTab('products')">Products</button>
                    <button class="admin-tab" onclick="showAdminTab('orders')">Orders</button>
                    <button class="admin-tab" onclick="showAdminTab('users')">Users</button>
                </div>
                <div id="adminContent">
                    <div id="productsTab">
                        <button onclick="addNewProduct()" style="margin-bottom: 1rem; padding: 0.8rem 1.5rem; background: #28a745; color: white; border: none; border-radius: 8px; cursor: pointer;">Add New Product</button>
                        <div id="productsTable"></div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(adminModal);
    loadAdminProducts();
}

// Load admin products
async function loadAdminProducts() {
    try {
        const productsSnapshot = await db.collection('products').get();
        const products = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const productsTable = document.getElementById('productsTable');
        productsTable.innerHTML = `
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${products.map(product => `
                        <tr>
                            <td>${product.name}</td>
                            <td>${product.category}</td>
                            <td>BDT ${product.price}</td>
                            <td>${product.stock}</td>
                            <td>${product.isActive ? 'Active' : 'Inactive'}</td>
                            <td>
                                <button onclick="editProduct('${product.id}')" style="padding: 0.3rem 0.8rem; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; margin-right: 0.5rem;">Edit</button>
                                <button onclick="deleteProduct('${product.id}')" style="padding: 0.3rem 0.8rem; background: #dc3545; color: white; border: none; border-radius: 4px; cursor: pointer;">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error loading admin products:', error);
        showMessage('Error loading products', 'error');
    }
}

// Show help
function showHelp() {
    alert(`
🛍️ Mithe Bangla - Help & Shortcuts

Keyboard Shortcuts:
• Ctrl/Cmd + K - Focus search
• Esc - Close modals
• Ctrl/Cmd + / - Show this help

Features:
• Browse products by category
• Search and filter products
• Add to cart and checkout
• User registration/login
• Order tracking
• Cash on delivery payment

Need more help? Contact us at info@mithebangla.com
    `);
}

// Utility functions
function showLoadingMessage(message) {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingMessage';
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 2rem;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        z-index: 3000;
        text-align: center;
    `;
    loadingDiv.innerHTML = `
        <div class="loading" style="margin: 0 auto 1rem;"></div>
        <p>${message}</p>
    `;
    document.body.appendChild(loadingDiv);
}

function hideLoadingMessage() {
    const loadingDiv = document.getElementById('loadingMessage');
    if (loadingDiv) {
        loadingDiv.remove();
    }
}

// Export functions for global use
window.mainFunctions = {
    initializeApp: initializeApp,
    showHelp: showHelp,
    showAdminPanel: showAdminPanel,
    closeAdminModal: () => document.getElementById('adminModal')?.remove(),
    showAdminTab: (tab) => {
        // Tab switching logic would go here
        document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
        event.target.classList.add('active');
    },
    addNewProduct: () => showMessage('Add product feature coming soon!', 'info'),
    editProduct: (id) => showMessage(`Edit product ${id} - coming soon!`, 'info'),
    deleteProduct: (id) => {
        if (confirm('Are you sure you want to delete this product?')) {
            showMessage(`Delete product ${id} - coming soon!`, 'info');
        }
    }
};