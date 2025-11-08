// Product Management Functions
let allProducts = [];
let filteredProducts = [];

// Sample product data - will be replaced with Firebase data
const sampleProducts = [
    // Dairy Products
    {
        id: 'dairy_001',
        name: 'Fresh Cow Milk',
        category: 'dairy',
        subcategory: 'milk',
        price: 85,
        description: 'Fresh, pure cow milk delivered daily from local farms. Rich in calcium and vitamins.',
        stock: 50,
        unit: 'liter',
        variants: ['500ml', '1liter'],
        image: '🥛',
        isActive: true,
        createdAt: new Date(),
        discount: 0
    },
    {
        id: 'dairy_002',
        name: 'Premium Yogurt',
        category: 'dairy',
        subcategory: 'yogurt',
        price: 120,
        description: 'Thick, creamy yogurt made from pure milk. Perfect for desserts and cooking.',
        stock: 30,
        unit: 'cup',
        variants: ['200g', '400g'],
        image: '🍶',
        isActive: true,
        createdAt: new Date(),
        discount: 10
    },
    {
        id: 'dairy_003',
        name: 'Fresh Paneer',
        category: 'dairy',
        subcategory: 'cheese',
        price: 350,
        description: 'Soft, fresh paneer made daily. Perfect for curries and snacks.',
        stock: 20,
        unit: 'kg',
        variants: ['250g', '500g', '1kg'],
        image: '🧀',
        isActive: true,
        createdAt: new Date(),
        discount: 5
    },
    
    // Traditional Sweets
    {
        id: 'sweets_001',
        name: 'Rosogolla',
        category: 'sweets',
        subcategory: 'bengali',
        price: 25,
        description: 'Soft, spongy cottage cheese balls soaked in sugar syrup. A Bengali classic.',
        stock: 100,
        unit: 'piece',
        variants: ['1piece', '6pieces', '12pieces'],
        image: '🍡',
        isActive: true,
        createdAt: new Date(),
        discount: 0
    },
    {
        id: 'sweets_002',
        name: 'Sandesh',
        category: 'sweets',
        subcategory: 'bengali',
        price: 30,
        description: 'Delicate cottage cheese confection flavored with cardamom and saffron.',
        stock: 80,
        unit: 'piece',
        variants: ['1piece', '6pieces', '12pieces'],
        image: '🍥',
        isActive: true,
        createdAt: new Date(),
        discount: 15
    },
    {
        id: 'sweets_003',
        name: 'Misti Doi',
        category: 'sweets',
        subcategory: 'dessert',
        price: 60,
        description: 'Traditional sweetened yogurt, fermented in earthen pots for authentic flavor.',
        stock: 40,
        unit: 'cup',
        variants: ['150g', '300g'],
        image: '🍮',
        isActive: true,
        createdAt: new Date(),
        discount: 0
    },
    {
        id: 'sweets_004',
        name: 'Kheer',
        category: 'sweets',
        subcategory: 'dessert',
        price: 80,
        description: 'Rich, creamy rice pudding with nuts and cardamom.',
        stock: 25,
        unit: 'bowl',
        variants: ['200g', '400g'],
        image: '🍚',
        isActive: true,
        createdAt: new Date(),
        discount: 10
    },
    
    // Fresh Mangoes
    {
        id: 'mangoes_001',
        name: 'Himsagar Mango',
        category: 'mangoes',
        subcategory: 'premium',
        price: 120,
        description: 'Premium Bengali mango variety. Sweet, juicy with minimal fiber.',
        stock: 60,
        unit: 'kg',
        variants: ['1kg', '2kg', '5kg'],
        image: '🥭',
        isActive: true,
        createdAt: new Date(),
        discount: 0
    },
    {
        id: 'mangoes_002',
        name: 'Langra Mango',
        category: 'mangoes',
        subcategory: 'premium',
        price: 100,
        description: 'Famous variety from Bihar. Sweet and tangy with unique flavor.',
        stock: 45,
        unit: 'kg',
        variants: ['1kg', '2kg', '5kg'],
        image: '🥭',
        isActive: true,
        createdAt: new Date(),
        discount: 5
    },
    {
        id: 'mangoes_003',
        name: 'Alphonso Mango',
        category: 'mangoes',
        subcategory: 'premium',
        price: 200,
        description: 'King of mangoes. Rich, creamy texture with heavenly sweetness.',
        stock: 30,
        unit: 'kg',
        variants: ['1kg', '2kg'],
        image: '🥭',
        isActive: true,
        createdAt: new Date(),
        discount: 0
    }
];

// Initialize products
function initializeProducts() {
    // Load products from Firebase or use sample data
    loadProductsFromFirebase();
    
    // Set up event listeners
    setupProductEventListeners();
    
    // Load category filters
    loadCategoryFilters();
}

// Load products from Firebase
async function loadProductsFromFirebase() {
    try {
        const productsSnapshot = await db.collection('products')
            .where('isActive', '==', true)
            .orderBy('createdAt', 'desc')
            .get();
        
        if (productsSnapshot.empty) {
            // No products in Firebase, use sample data
            allProducts = sampleProducts;
            // Save sample data to Firebase for future use
            saveSampleProductsToFirebase();
        } else {
            allProducts = productsSnapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        }
        
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        
    } catch (error) {
        console.error('Error loading products:', error);
        // Fallback to sample products
        allProducts = sampleProducts;
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
    }
}

// Save sample products to Firebase
async function saveSampleProductsToFirebase() {
    try {
        const batch = db.batch();
        
        sampleProducts.forEach(product => {
            const productRef = db.collection('products').doc(product.id);
            batch.set(productRef, {
                ...product,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        });
        
        await batch.commit();
        console.log('Sample products saved to Firebase');
    } catch (error) {
        console.error('Error saving sample products:', error);
    }
}

// Display products in the grid
function displayProducts(products) {
    const productsGrid = document.getElementById('productsGrid');
    
    if (!productsGrid) return; // Exit if grid not found

    if (products.length === 0) {
        productsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <h3>No products found</h3>
                <p>Try adjusting your filters or search terms.</p>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-image">
                <div style="font-size: 4rem;">${product.image}</div>
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-category">${formatCategory(product.category)} • ${product.subcategory}</p>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    ${product.discount > 0 ? 
                        `<span style="text-decoration: line-through; color: #999; font-size: 0.9rem;">BDT ${product.price}</span><br>` : 
                        ''
                    }
                    BDT ${calculateDiscountedPrice(product.price, product.discount)}
                    ${product.discount > 0 ? `<span style="color: #28a745; font-size: 0.9rem;">(${product.discount}% off)</span>` : ''}
                </div>
                <div class="product-stock ${getStockStatusClass(product.stock)}">
                    ${getStockStatusText(product.stock)}
                </div>
                ${product.variants && product.variants.length > 0 ? 
                    `<select class="variant-select" data-product-id="${product.id}" style="width: 100%; padding: 0.5rem; margin-bottom: 1rem; border: 2px solid #e9ecef; border-radius: 8px;">
                        ${product.variants.map(variant => `<option value="${variant}">${variant}</option>`).join('')}
                    </select>` : 
                    ''
                }
                <button class="add-to-cart" 
                        onclick="addToCart('${product.id}')" 
                        ${product.stock === 0 ? 'disabled' : ''}>
                    ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        </div>
    `).join('');
}

// Calculate discounted price
function calculateDiscountedPrice(price, discount) {
    return Math.round(price * (1 - discount / 100));
}

// Get stock status class
function getStockStatusClass(stock) {
    if (stock === 0) return 'out-stock';
    if (stock < 10) return 'low-stock';
    return 'in-stock';
}

// Get stock status text
function getStockStatusText(stock) {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return `Only ${stock} left!`;
    return 'In Stock';
}

// Format category name
function formatCategory(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
}

// Setup product event listeners
function setupProductEventListeners() {
    // Search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(applyFilters, 300));
    }
    
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    // Sort filter
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', applyFilters);
    }
    
    // Price range filter
    const priceRange = document.getElementById('priceRange');
    if (priceRange) {
        const priceDisplay = document.getElementById('priceDisplay');
        priceRange.addEventListener('input', (e) => {
            if (priceDisplay) {
                priceDisplay.textContent = `Max: BDT ${e.target.value}`;
            }
            applyFilters();
        });
    }
    
    // Category cards click handlers
    const categoryCards = document.querySelectorAll('.category-card');
    if (categoryCards && categoryCards.length > 0) {
        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                const categoryFilter = document.getElementById('categoryFilter');
                if (categoryFilter) {
                    categoryFilter.value = category;
                }
                applyFilters();
                scrollToProducts();
            });
        });
    }
}

// Apply filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;
    const sortBy = document.getElementById('sortFilter').value;
    const maxPrice = parseInt(document.getElementById('priceRange').value);
    
    // Filter products
    filteredProducts = allProducts.filter(product => {
        const matchesSearch = product.name.toLowerCase().includes(searchTerm) ||
                            product.description.toLowerCase().includes(searchTerm) ||
                            product.category.toLowerCase().includes(searchTerm);
        
        const matchesCategory = !category || product.category === category;
        
        const discountedPrice = calculateDiscountedPrice(product.price, product.discount);
        const matchesPrice = discountedPrice <= maxPrice;
        
        return matchesSearch && matchesCategory && matchesPrice && product.isActive;
    });
    
    // Sort products
    filteredProducts.sort((a, b) => {
        switch (sortBy) {
            case 'price-low':
                return calculateDiscountedPrice(a.price, a.discount) - calculateDiscountedPrice(b.price, b.discount);
            case 'price-high':
                return calculateDiscountedPrice(b.price, b.discount) - calculateDiscountedPrice(a.price, a.discount);
            case 'newest':
                return new Date(b.createdAt) - new Date(a.createdAt);
            default: // name
                return a.name.localeCompare(b.name);
        }
    });
    
    displayProducts(filteredProducts);
}

// Load category filters
function loadCategoryFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (!categoryFilter) return;

    const categories = [...new Set(allProducts.map(p => p.category))];
    
    categoryFilter.innerHTML = '<option value="">All Categories</option>' +
        categories.map(cat => 
            `<option value="${cat}">${formatCategory(cat)}</option>`
        ).join('');
}

// Filter by category (for category cards)
function filterByCategory(category) {
    document.getElementById('categoryFilter').value = category;
    applyFilters();
    scrollToProducts();
}

// Scroll to products section
function scrollToProducts() {
    document.getElementById('products').scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
    });
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for use in other files
window.productFunctions = {
    allProducts: () => allProducts,
    filteredProducts: () => filteredProducts,
    displayProducts: displayProducts,
    applyFilters: applyFilters,
    filterByCategory: filterByCategory,
    scrollToProducts: scrollToProducts
};