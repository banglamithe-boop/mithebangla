// Authentication Functions
let currentUser = null;
let isLoginMode = true;

// Initialize authentication state
auth.onAuthStateChanged((user) => {
    currentUser = user;
    updateUIForAuthState();
});

function updateUIForAuthState() {
    const userIcon = document.querySelector('.user-icon');
    const userDropdown = document.getElementById('userDropdown');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        // User is logged in
        userDropdown.innerHTML = `
            <a href="#" onclick="viewProfile()">Profile</a>
            <a href="#" onclick="viewOrders()">My Orders</a>
            <a href="#" onclick="logout()" id="logoutBtn">Logout</a>
        `;
        if (logoutBtn) {
            logoutBtn.style.display = 'block';
        }
    } else {
        // User is logged out
        userDropdown.innerHTML = `
            <a href="#" onclick="showLogin()">Login</a>
            <a href="#" onclick="showRegister()">Register</a>
        `;
    }
}

function toggleUserMenu() {
    const dropdown = document.getElementById('userDropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
    }
}

function showLogin() {
    isLoginMode = true;
    document.getElementById('authTitle').textContent = 'Login';
    document.getElementById('authSubmit').textContent = 'Login';
    document.getElementById('registerFields').style.display = 'none';
    document.getElementById('authSwitchText').textContent = "Don't have an account?";
    document.getElementById('authSwitchLink').textContent = 'Register';
    document.getElementById('authModal').style.display = 'block';
}

function showRegister() {
    isLoginMode = false;
    document.getElementById('authTitle').textContent = 'Register';
    document.getElementById('authSubmit').textContent = 'Register';
    document.getElementById('registerFields').style.display = 'block';
    document.getElementById('authSwitchText').textContent = 'Already have an account?';
    document.getElementById('authSwitchLink').textContent = 'Login';
    document.getElementById('authModal').style.display = 'block';
}

function closeAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('authForm').reset();
}

function switchAuthMode() {
    if (isLoginMode) {
        showRegister();
    } else {
        showLogin();
    }
}

// Handle authentication form submission
function setupAuthForm() {
    const authForm = document.getElementById('authForm');
    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;
        const submitBtn = document.getElementById('authSubmit');
        
        // Disable submit button and show loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> Processing...';
        
        try {
            if (isLoginMode) {
                // Login
                await auth.signInWithEmailAndPassword(email, password);
                showMessage('Login successful! Welcome back!', 'success');
            } else {
                // Register
                const name = document.getElementById('authName').value;
                const phone = document.getElementById('authPhone').value;
                
                if (!name || !phone) {
                    throw new Error('Please fill in all fields');
                }
                
                // Create user account
                const userCredential = await auth.createUserWithEmailAndPassword(email, password);
                
                // Create user profile in Firestore
                await db.collection('users').doc(userCredential.user.uid).set({
                    name: name,
                    email: email,
                    phone: phone,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                    role: 'customer'
                });
                
                showMessage('Registration successful! Welcome to Mithe Bangla!', 'success');
            }
            
            closeAuthModal();
            
        } catch (error) {
            console.error('Authentication error:', error);
            showMessage(error.message, 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = isLoginMode ? 'Login' : 'Register';
        }
        });
    }
}

async function logout() {
    try {
        await auth.signOut();
        showMessage('Logged out successfully!', 'info');
        // Clear cart on logout
        localStorage.removeItem('cart');
        updateCartUI();
    } catch (error) {
        console.error('Logout error:', error);
        showMessage('Error logging out. Please try again.', 'error');
    }
}

function viewProfile() {
    if (currentUser) {
        // Show user profile modal or redirect to profile page
        showMessage('Profile feature coming soon!', 'info');
    }
}

function viewOrders() {
    if (currentUser) {
        // Show user orders
        showMessage('Orders feature coming soon!', 'info');
    }
}

// Utility function to show messages
function showMessage(message, type = 'info') {
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Add to page
    document.body.appendChild(messageDiv);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Close dropdown when clicking outside
function setupAuthEventListeners() {
    // Setup auth form
    setupAuthForm();
    
    document.addEventListener('click', (e) => {
        const userIcon = document.querySelector('.user-icon');
        const dropdown = document.getElementById('userDropdown');
        
        if (userIcon && dropdown && !userIcon.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        const authModal = document.getElementById('authModal');
        const cartModal = document.getElementById('cartModal');
        
        if (e.target === authModal) {
            closeAuthModal();
        }
        if (e.target === cartModal && typeof toggleCart === 'function') {
            toggleCart();
        }
    });
}

// Initialize auth event listeners when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupAuthEventListeners);
} else {
    setupAuthEventListeners();
}

// Password reset function
async function resetPassword(email) {
    try {
        await auth.sendPasswordResetEmail(email);
        showMessage('Password reset email sent! Check your inbox.', 'success');
    } catch (error) {
        console.error('Password reset error:', error);
        showMessage(error.message, 'error');
    }
}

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

// Export functions for use in other files
window.authFunctions = {
    currentUser: () => currentUser,
    isAdmin: isAdmin,
    showLogin: showLogin,
    showRegister: showRegister,
    logout: logout
};