# 🛍️ Mithe Bangla - E-commerce Website

A colorful and attractive e-commerce website for dairy products, sweets, and mangoes, built with HTML, CSS, and JavaScript, powered by Firebase.

## 🌟 Features

- **Product Catalog**: Browse products by categories (Dairy, Sweets, Mangoes, and more)
- **Search & Filter**: Advanced search, filtering by category, price range, and sorting options
- **Shopping Cart**: Add to cart with quantity adjustments
- **Guest Checkout**: Order without registration
- **User Registration**: Optional account creation for order tracking
- **Order Management**: Track order status (Pending → Processing → Shipped → Delivered)
- **Admin Panel**: Manage products, orders, and users
- **Cash on Delivery**: Primary payment method with BDT 120 fixed shipping
- **Responsive Design**: Mobile-friendly colorful theme
- **Promotional Features**: Support for discount codes and special offers

## 🚀 Quick Start

### 1. Firebase Setup

1. **Create a Firebase Project**:
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Create Project"
   - Name it "Mithe Bangla"
   - Enable Google Analytics (optional)

2. **Enable Authentication**:
   - Go to "Authentication" → "Get Started"
   - Enable "Email/Password" sign-in method
   - Enable "Anonymous" sign-in method (for guest checkout)

3. **Enable Firestore Database**:
   - Go to "Firestore Database" → "Create Database"
   - Choose "Start in production mode"
   - Select your region (choose closest to your location)

4. **Enable Firebase Storage**:
   - Go to "Storage" → "Get Started"
   - Choose "Start in production mode"

5. **Get Firebase Configuration**:
   - Go to "Project Settings" (gear icon)
   - Under "Your apps", click "Web" icon (</>)
   - Register app with name "Mithe Bangla"
   - Copy the configuration object

### 2. Configure the Website

1. **Update Firebase Configuration**:
   - Open `js/firebase-config.js`
   - Replace the placeholder values with your actual Firebase configuration:
   ```javascript
   const firebaseConfig = {
       apiKey: "YOUR-API-KEY",
       authDomain: "YOUR-PROJECT.firebaseapp.com",
       projectId: "YOUR-PROJECT-ID",
       storageBucket: "YOUR-PROJECT.appspot.com",
       messagingSenderId: "YOUR-SENDER-ID",
       appId: "YOUR-APP-ID"
   };
   ```

2. **Set Up Database Rules**:
   - Go to Firestore Database → Rules tab
   - Replace with these rules:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       // Products - read for all, write for admin
       match /products/{product} {
         allow read: if true;
         allow write: if request.auth != null && 
           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
       }
       
       // Orders - read/write own orders, admin can access all
       match /orders/{order} {
         allow read: if request.auth != null && 
           (request.auth.uid == resource.data.userId || 
            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
         allow create: if true; // Allow guest checkout
         allow update: if request.auth != null && 
           (request.auth.uid == resource.data.userId || 
            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
       }
       
       // Users - read/write own profile, admin can access all
       match /users/{user} {
         allow read: if request.auth != null && 
           (request.auth.uid == user || 
            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
         allow write: if request.auth != null && 
           (request.auth.uid == user || 
            get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
       }
       
       // Contacts - create for all, read for admin
       match /contacts/{contact} {
         allow create: if true;
         allow read: if request.auth != null && 
           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
       }
       
       // Settings - read for all, write for admin
       match /settings/{setting} {
         allow read: if true;
         allow write: if request.auth != null && 
           get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
       }
     }
   }
   ```

### 3. Deploy to Netlify

1. **Prepare for Deployment**:
   - Make sure all files are in the correct structure
   - Test locally by opening `index.html` in a browser
   - Ensure Firebase configuration is correct

2. **Deploy to Netlify**:
   - Go to [Netlify](https://www.netlify.com/)
   - Sign up or log in
   - Click "Add new site" → "Deploy manually"
   - Drag and drop your entire project folder
   - Wait for deployment to complete
   - Your site will be available at a Netlify subdomain

3. **Custom Domain (Optional)**:
   - In Netlify dashboard, go to "Domain settings"
   - Click "Add custom domain"
   - Follow the instructions to connect your domain

## 📁 Project Structure

```
Mithe Bangla/
├── index.html              # Main HTML file
├── css/
│   └── styles.css         # Main stylesheet
├── js/
│   ├── firebase-config.js  # Firebase configuration
│   ├── main.js            # Main application logic
│   ├── auth.js            # Authentication functions
│   ├── products.js        # Product management
│   ├── cart.js            # Shopping cart
│   ├── checkout.js        # Checkout process
│   ├── orders.js          # Order tracking
│   └── admin.js           # Admin panel
├── images/                # Product images (to be added)
└── README.md             # This file
```

## 🎯 Usage

### For Customers

1. **Browse Products**: Navigate through different categories
2. **Search Products**: Use the search bar to find specific items
3. **Add to Cart**: Click "Add to Cart" on any product
4. **Checkout**: Click cart icon and proceed to checkout
5. **Guest Checkout**: Fill in delivery details without registration
6. **Track Orders**: Use "Track Order" feature with order ID and phone number

### For Admin

1. **Create Admin Account**:
   - Register a new account through the website
   - Go to Firebase Console → Firestore Database
   - Find your user document in `users` collection
   - Add field: `role: "admin"`

2. **Access Admin Panel**:
   - Log in with your admin account
   - "Admin" link will appear in navigation
   - Manage products, orders, and users

3. **Add Products**:
   - Go to Admin Panel → Products tab
   - Click "Add New Product"
   - Fill in product details and save

## 🔧 Customization

### Colors and Theme
- Edit `css/styles.css` to customize colors
- The current theme uses gradients and colorful elements inspired by tianas.shop

### Product Categories
- Edit the categories in `js/products.js`
- Add new categories in the `categories` array

### Shipping Charges
- Default shipping charge is BDT 120
- Can be changed in admin panel settings

### Payment Methods
- Currently supports Cash on Delivery only
- Additional payment methods can be added in `js/checkout.js`

## 📱 Responsive Design

The website is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🔒 Security Features

- Secure Firebase authentication
- Protected admin routes
- Input validation
- XSS protection
- Secure database rules

## 📊 Analytics

Consider adding Google Analytics:
1. Create Google Analytics account
2. Add tracking code to `index.html`
3. Monitor user behavior and sales

## 🛠️ Troubleshooting

### Common Issues

1. **Firebase Configuration Error**:
   - Double-check your Firebase configuration values
   - Ensure all Firebase services are enabled

2. **Database Permission Errors**:
   - Check Firestore security rules
   - Ensure proper authentication

3. **Images Not Loading**:
   - Upload product images to Firebase Storage
   - Update image URLs in product data

4. **Orders Not Saving**:
   - Check Firestore database rules
   - Verify checkout form validation

### Getting Help

- Check browser console for error messages
- Review Firebase console logs
- Ensure all files are properly linked

## 📈 Future Enhancements

- Payment gateway integration (bKash, Nagad, cards)
- Email notifications for orders
- Product reviews and ratings
- Wishlist functionality
- Advanced inventory management
- Multi-language support
- Mobile app development

## 📞 Support

For support and questions:
- Email: info@mithebangla.com
- Phone: [Your phone number]
- Address: [Your business address]

---

**🎉 Enjoy your new e-commerce website!**