// Admin Panel JavaScript - Product and Order Management

// Check if user is admin
async function isAdmin() {
    if (!currentUser) return false;
    
    try {
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        return userDoc.exists && userDoc.data().role === 'admin';
    } catch (error) {
        console.error('Error checking admin status:', error);
        return false;
    }
}

// Admin Dashboard
async function showAdminDashboard() {
    if (!await isAdmin()) {
        showMessage('Access denied. Admin privileges required.', 'error');
        return;
    }
    
    const adminModal = document.createElement('div');
    adminModal.id = 'adminModal';
    adminModal.className = 'modal';
    adminModal.style.display = 'block';
    
    adminModal.innerHTML = `
        <div class="modal-content" style="max-width: 95%; max-height: 95vh; overflow-y: auto;">
            <div class="modal-header">
                <h2>🛠️ Admin Dashboard - Mithe Bangla</h2>
                <span class="close" onclick="closeAdminModal()">&times;</span>
            </div>
            <div class="admin-dashboard">
                <div class="admin-stats">
                    <div class="stat-card">
                        <h3 id="totalProducts">0</h3>
                        <p>Total Products</p>
                    </div>
                    <div class="stat-card">
                        <h3 id="totalOrders">0</h3>
                        <p>Total Orders</p>
                    </div>
                    <div class="stat-card">
                        <h3 id="totalRevenue">BDT 0</h3>
                        <p>Total Revenue</p>
                    </div>
                    <div class="stat-card">
                        <h3 id="pendingOrders">0</h3>
                        <p>Pending Orders</p>
                    </div>
                </div>
                
                <div class="admin-tabs">
                    <button class="admin-tab active" onclick="showAdminTab('products')">Products</button>
                    <button class="admin-tab" onclick="showAdminTab('orders')">Orders</button>
                    <button class="admin-tab" onclick="showAdminTab('users')">Users</button>
                    <button class="admin-tab" onclick="showAdminTab('settings')">Settings</button>
                </div>
                
                <div id="adminTabContent">
                    <!-- Content will be loaded dynamically -->
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(adminModal);
    
    // Add admin styles
    const adminStyles = `
        <style>
            .admin-dashboard { padding: 1rem; }
            .admin-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
            .stat-card { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 1.5rem; border-radius: 15px; text-align: center; }
            .stat-card h3 { font-size: 2rem; margin: 0 0 0.5rem 0; }
            .admin-tabs { display: flex; gap: 1rem; margin-bottom: 2rem; border-bottom: 2px solid #e9ecef; }
            .admin-tab { padding: 1rem 2rem; background: none; border: none; cursor: pointer; font-weight: 600; border-bottom: 3px solid transparent; transition: all 0.3s ease; }
            .admin-tab.active { color: #667eea; border-bottom-color: #667eea; }
            .admin-table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
            .admin-table th, .admin-table td { padding: 0.8rem; text-align: left; border-bottom: 1px solid #e9ecef; }
            .admin-table th { background: #f8f9fa; font-weight: 600; }
            .admin-actions { display: flex; gap: 0.5rem; }
            .admin-btn { padding: 0.5rem 1rem; border: none; border-radius: 5px; cursor: pointer; font-size: 0.9rem; }
            .admin-btn-primary { background: #007bff; color: white; }
            .admin-btn-success { background: #28a745; color: white; }
            .admin-btn-danger { background: #dc3545; color: white; }
            .admin-btn-warning { background: #ffc107; color: #212529; }
        </style>
    `;
    
    if (!document.querySelector('#adminStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'adminStyles';
        styleElement.innerHTML = adminStyles;
        document.head.appendChild(styleElement);
    }
    
    // Load initial data
    await loadAdminStats();
    await showAdminTab('products');
}

// Load admin statistics
async function loadAdminStats() {
    try {
        // Get products count
        const productsSnapshot = await db.collection('products').get();
        document.getElementById('totalProducts').textContent = productsSnapshot.size;
        
        // Get orders count and revenue
        const ordersSnapshot = await db.collection('orders').get();
        document.getElementById('totalOrders').textContent = ordersSnapshot.size;
        
        let totalRevenue = 0;
        let pendingOrders = 0;
        
        ordersSnapshot.forEach(doc => {
            const order = doc.data();
            totalRevenue += order.totalAmount || 0;
            if (order.status === 'pending') {
                pendingOrders++;
            }
        });
        
        document.getElementById('totalRevenue').textContent = `BDT ${totalRevenue.toLocaleString()}`;
        document.getElementById('pendingOrders').textContent = pendingOrders;
        
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

// Show admin tab content
async function showAdminTab(tabName) {
    // Update active tab
    document.querySelectorAll('.admin-tab').forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');
    
    const contentDiv = document.getElementById('adminTabContent');
    
    try {
        switch (tabName) {
            case 'products':
                await showProductsTab(contentDiv);
                break;
            case 'orders':
                await showOrdersTab(contentDiv);
                break;
            case 'users':
                await showUsersTab(contentDiv);
                break;
            case 'settings':
                await showSettingsTab(contentDiv);
                break;
        }
    } catch (error) {
        console.error(`Error loading ${tabName} tab:`, error);
        contentDiv.innerHTML = `<p class="error">Error loading ${tabName}. Please try again.</p>`;
    }
}

// Products Tab
async function showProductsTab(contentDiv) {
    const productsSnapshot = await db.collection('products').orderBy('createdAt', 'desc').get();
    const products = productsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    contentDiv.innerHTML = `
        <div class="tab-header">
            <h3>Product Management</h3>
            <button class="admin-btn admin-btn-success" onclick="showAddProductForm()">+ Add New Product</button>
        </div>
        <div class="table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Image</th>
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
                            <td><img src="${product.image || 'https://via.placeholder.com/50x50'}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                            <td>${product.name}</td>
                            <td>${product.category}</td>
                            <td>BDT ${product.price}</td>
                            <td>${product.stock}</td>
                            <td><span class="status ${product.isActive ? 'active' : 'inactive'}">${product.isActive ? 'Active' : 'Inactive'}</span></td>
                            <td class="admin-actions">
                                <button class="admin-btn admin-btn-primary" onclick="showEditProductForm('${product.id}')">Edit</button>
                                <button class="admin-btn ${product.isActive ? 'admin-btn-warning' : 'admin-btn-success'}" onclick="toggleProductStatus('${product.id}', ${!product.isActive})">
                                    ${product.isActive ? 'Deactivate' : 'Activate'}
                                </button>
                                <button class="admin-btn admin-btn-danger" onclick="deleteProduct('${product.id}')">Delete</button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// Orders Tab
async function showOrdersTab(contentDiv) {
    const ordersSnapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
    const orders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    contentDiv.innerHTML = `
        <div class="tab-header">
            <h3>Order Management</h3>
            <div class="order-filters">
                <select onchange="filterOrders(this.value)">
                    <option value="all">All Orders</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>
        </div>
        <div class="table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="ordersTableBody">
                    ${orders.map(order => `
                        <tr data-status="${order.status}">
                            <td>#${order.id.substring(0, 8).toUpperCase()}</td>
                            <td>${order.customerName}<br><small>${order.customerPhone}</small></td>
                            <td>BDT ${order.totalAmount}</td>
                            <td><span class="order-status ${order.status}">${order.status}</span></td>
                            <td>${new Date(order.createdAt?.toDate()).toLocaleDateString()}</td>
                            <td class="admin-actions">
                                <button class="admin-btn admin-btn-primary" onclick="viewOrderDetails('${order.id}')">View</button>
                                <button class="admin-btn admin-btn-success" onclick="updateOrderStatus('${order.id}', '${getNextStatus(order.status)}')">
                                    ${getStatusAction(order.status)}
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Add order status styles
    const orderStyles = `
        <style>
            .order-status { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
            .order-status.pending { background: #fff3cd; color: #856404; }
            .order-status.processing { background: #cce5ff; color: #004085; }
            .order-status.shipped { background: #d1ecf1; color: #0c5460; }
            .order-status.delivered { background: #d4edda; color: #155724; }
            .order-status.cancelled { background: #f8d7da; color: #721c24; }
            .tab-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
            .order-filters select { padding: 0.5rem; border-radius: 5px; border: 1px solid #ddd; }
        </style>
    `;
    
    if (!document.querySelector('#orderStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'orderStyles';
        styleElement.innerHTML = orderStyles;
        document.head.appendChild(styleElement);
    }
}

// Users Tab
async function showUsersTab(contentDiv) {
    const usersSnapshot = await db.collection('users').orderBy('createdAt', 'desc').get();
    const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    contentDiv.innerHTML = `
        <div class="tab-header">
            <h3>User Management</h3>
        </div>
        <div class="table-container">
            <table class="admin-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Role</th>
                        <th>Orders</th>
                        <th>Joined</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${users.map(user => `
                        <tr>
                            <td>${user.name || 'N/A'}</td>
                            <td>${user.email}</td>
                            <td>${user.phone || 'N/A'}</td>
                            <td><span class="user-role ${user.role || 'customer'}">${user.role || 'customer'}</span></td>
                            <td>${user.orderCount || 0}</td>
                            <td>${new Date(user.createdAt?.toDate()).toLocaleDateString()}</td>
                            <td class="admin-actions">
                                <button class="admin-btn admin-btn-primary" onclick="viewUserDetails('${user.id}')">View</button>
                                <button class="admin-btn ${user.role === 'admin' ? 'admin-btn-warning' : 'admin-btn-success'}" onclick="toggleUserRole('${user.id}', '${user.role === 'admin' ? 'customer' : 'admin'}')">
                                    ${user.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    // Add user role styles
    const userStyles = `
        <style>
            .user-role { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
            .user-role.admin { background: #d4edda; color: #155724; }
            .user-role.customer { background: #e2e3e5; color: #383d41; }
        </style>
    `;
    
    if (!document.querySelector('#userStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'userStyles';
        styleElement.innerHTML = userStyles;
        document.head.appendChild(styleElement);
    }
}

// Settings Tab
async function showSettingsTab(contentDiv) {
    const settings = await db.collection('settings').doc('general').get();
    const settingsData = settings.exists ? settings.data() : {};
    
    contentDiv.innerHTML = `
        <div class="tab-header">
            <h3>Store Settings</h3>
        </div>
        <div class="settings-form">
            <form id="settingsForm">
                <div class="form-group">
                    <label>Store Name</label>
                    <input type="text" name="storeName" value="${settingsData.storeName || 'Mithe Bangla'}" required>
                </div>
                <div class="form-group">
                    <label>Store Email</label>
                    <input type="email" name="storeEmail" value="${settingsData.storeEmail || 'info@mithebangla.com'}" required>
                </div>
                <div class="form-group">
                    <label>Store Phone</label>
                    <input type="tel" name="storePhone" value="${settingsData.storePhone || ''}">
                </div>
                <div class="form-group">
                    <label>Shipping Charge (BDT)</label>
                    <input type="number" name="shippingCharge" value="${settingsData.shippingCharge || 120}" required>
                </div>
                <div class="form-group">
                    <label>Store Address</label>
                    <textarea name="storeAddress" rows="3">${settingsData.storeAddress || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Store Description</label>
                    <textarea name="storeDescription" rows="3">${settingsData.storeDescription || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Store Status</label>
                    <select name="storeStatus">
                        <option value="open" ${settingsData.storeStatus === 'open' ? 'selected' : ''}>Open</option>
                        <option value="closed" ${settingsData.storeStatus === 'closed' ? 'selected' : ''}>Closed</option>
                        <option value="maintenance" ${settingsData.storeStatus === 'maintenance' ? 'selected' : ''}>Maintenance</option>
                    </select>
                </div>
                <div class="form-actions">
                    <button type="submit" class="admin-btn admin-btn-success">Save Settings</button>
                    <button type="button" class="admin-btn admin-btn-primary" onclick="exportData()">Export Data</button>
                </div>
            </form>
        </div>
        
        <div class="settings-section">
            <h4>Backup & Restore</h4>
            <div class="backup-actions">
                <button class="admin-btn admin-btn-primary" onclick="createBackup()">Create Backup</button>
                <button class="admin-btn admin-btn-warning" onclick="showRestoreDialog()">Restore Backup</button>
            </div>
        </div>
    `;
    
    // Add settings styles
    const settingsStyles = `
        <style>
            .settings-form { background: white; padding: 2rem; border-radius: 10px; margin-bottom: 2rem; }
            .form-group { margin-bottom: 1.5rem; }
            .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
            .form-group input, .form-group textarea, .form-group select { width: 100%; padding: 0.8rem; border: 1px solid #ddd; border-radius: 5px; }
            .form-actions { display: flex; gap: 1rem; margin-top: 2rem; }
            .settings-section { background: white; padding: 2rem; border-radius: 10px; }
            .backup-actions { display: flex; gap: 1rem; margin-top: 1rem; }
        </style>
    `;
    
    if (!document.querySelector('#settingsStyles')) {
        const styleElement = document.createElement('div');
        styleElement.id = 'settingsStyles';
        styleElement.innerHTML = settingsStyles;
        document.head.appendChild(styleElement);
    }
    
    // Add form submission handler
    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveSettings(new FormData(e.target));
    });
}

// Helper functions
function getNextStatus(currentStatus) {
    const statusFlow = {
        'pending': 'processing',
        'processing': 'shipped',
        'shipped': 'delivered',
        'delivered': 'delivered',
        'cancelled': 'cancelled'
    };
    return statusFlow[currentStatus] || 'pending';
}

function getStatusAction(currentStatus) {
    const actions = {
        'pending': 'Process',
        'processing': 'Ship',
        'shipped': 'Deliver',
        'delivered': 'Completed',
        'cancelled': 'Cancelled'
    };
    return actions[currentStatus] || 'Update';
}

async function filterOrders(status) {
    const rows = document.querySelectorAll('#ordersTableBody tr');
    rows.forEach(row => {
        if (status === 'all' || row.dataset.status === status) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Export functions for global use
window.adminFunctions = {
    showAdminDashboard: showAdminDashboard,
    closeAdminModal: () => document.getElementById('adminModal')?.remove(),
    showAdminTab: showAdminTab,
    loadAdminStats: loadAdminStats,
    toggleProductStatus: async (productId, newStatus) => {
        try {
            await db.collection('products').doc(productId).update({ isActive: newStatus });
            showMessage(`Product ${newStatus ? 'activated' : 'deactivated'} successfully`, 'success');
            await showAdminTab('products');
        } catch (error) {
            console.error('Error toggling product status:', error);
            showMessage('Error updating product status', 'error');
        }
    },
    deleteProduct: async (productId) => {
        if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            try {
                await db.collection('products').doc(productId).delete();
                showMessage('Product deleted successfully', 'success');
                await showAdminTab('products');
            } catch (error) {
                console.error('Error deleting product:', error);
                showMessage('Error deleting product', 'error');
            }
        }
    },
    viewOrderDetails: (orderId) => showMessage(`Order details for ${orderId} - Coming soon!`, 'info'),
    updateOrderStatus: async (orderId, newStatus) => {
        try {
            await db.collection('orders').doc(orderId).update({ 
                status: newStatus,
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            showMessage(`Order status updated to ${newStatus}`, 'success');
            await showAdminTab('orders');
        } catch (error) {
            console.error('Error updating order status:', error);
            showMessage('Error updating order status', 'error');
        }
    },
    viewUserDetails: (userId) => showMessage(`User details for ${userId} - Coming soon!`, 'info'),
    toggleUserRole: async (userId, newRole) => {
        try {
            await db.collection('users').doc(userId).update({ role: newRole });
            showMessage(`User role updated to ${newRole}`, 'success');
            await showAdminTab('users');
        } catch (error) {
            console.error('Error updating user role:', error);
            showMessage('Error updating user role', 'error');
        }
    },
    saveSettings: async (formData) => {
        try {
            const settings = {
                storeName: formData.get('storeName'),
                storeEmail: formData.get('storeEmail'),
                storePhone: formData.get('storePhone'),
                shippingCharge: parseInt(formData.get('shippingCharge')),
                storeAddress: formData.get('storeAddress'),
                storeDescription: formData.get('storeDescription'),
                storeStatus: formData.get('storeStatus'),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            
            await db.collection('settings').doc('general').set(settings, { merge: true });
            showMessage('Settings saved successfully', 'success');
        } catch (error) {
            console.error('Error saving settings:', error);
            showMessage('Error saving settings', 'error');
        }
    },
    exportData: () => showMessage('Export feature coming soon!', 'info'),
    createBackup: () => showMessage('Backup feature coming soon!', 'info'),
    showRestoreDialog: () => showMessage('Restore feature coming soon!', 'info')
};