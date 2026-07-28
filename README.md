# 🛒 Cartify - E-Commerce Web Application

Cartify is a feature-rich, full-stack E-Commerce platform built with **Node.js**, **Express**, **Handlebars (HBS)**, and **MongoDB**. It offers a sleek glassmorphic UI, product catalog, category filtering, cart & checkout system, user profile management, Razorpay payment integration, and a dedicated Admin panel.

---

## ✨ Features

### 👤 User Features
- **User Authentication**: Secure signup and login powered by `bcrypt` password hashing and session management.
- **Product Catalog**: Dynamic product listing with category filtering and instant search capabilities.
- **Shopping Cart**: Real-time quantity updates, item removal, and subtotal calculation.
- **Seamless Checkout**: Order placement supporting **Cash on Delivery (COD)** and **Razorpay Online Payments**.
- **Order Tracking**: View past order history and details.
- **User Profile**: View and update profile details (name, phone, address, gender, password).

### 🛠️ Admin Features
- **Admin Dashboard**: Manage the store product inventory.
- **Product CRUD**: Add new products, edit existing product details, upload product images, and delete items.

---

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB (supports local MongoDB and MongoDB Atlas cluster URIs)
- **Templating Engine**: Express Handlebars (`express-handlebars`)
- **Authentication**: `bcrypt`, `express-session`, `cookie-parser`, `nocache`
- **Payment Gateway**: Razorpay Node.js SDK
- **File Uploads**: `express-fileupload`
- **Styling**: Custom CSS with Glassmorphism aesthetic, Phosphor Icons, Google Fonts (*Outfit*)

---

## 🚀 Getting Started

Follow these steps to clone and run Cartify on your local machine.

### Prerequisites

Ensure you have the following installed on your system:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/)
- [MongoDB](https://www.mongodb.com/) (Local server or MongoDB Atlas cluster connection URI)

---

### Installation & Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Cartify.git
   cd Cartify
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your MongoDB connection string and credentials:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017 # Or your MongoDB Atlas Cluster URI
   DB_NAME=shopping
   SESSION_SECRET=your_secret_key_here
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   ```

4. **Start the Application**
   - For production / standard start:
     ```bash
     npm start
     ```
   - For development with auto-reloading:
     ```bash
     npx nodemon ./bin/www
     ```

5. **Open in Browser**
   Navigate to [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📁 Project Structure

```text
Cartify/
├── bin/                # Server startup script (www)
├── config/             # Database connection configuration (db.js)
├── helpers/            # Business logic and DB queries (product-helpers, user-helpers)
├── public/             # Static assets (CSS, JS, product images)
├── routes/             # Express routes (user.js, admin.js)
├── views/              # Handlebars layout, partials, and views
├── .env.example        # Environment variable template
├── app.js              # Express app configuration & middleware setup
├── package.json        # Project metadata and dependencies
└── README.md           # Project documentation
```

---

## 📄 License

This project is licensed under the MIT License.
