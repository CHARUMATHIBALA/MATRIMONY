# 💕 Matrimony Platform - Full Featured

A comprehensive matrimony platform built with React, Node.js, Express, and MongoDB. This application helps people find their perfect life partner with advanced search features, profile management, and secure messaging.

## ✨ Features

### 🔑 Authentication
- **Signup & Login** with Bride/Groom selection
- **Profile circle display** immediately after signup/login
- JWT-based secure authentication

### 👤 User Dashboard
- **Gender-based filtering**: Girls see Boys profiles, Boys see Girls profiles
- **Profile cards** with circular profile pictures
- **Basic details** display (name, age, location, education)
- **"See Full Details"** button for complete profile view

### 🛠 Profile Management
- **Profile picture upload** with circular display
- **Multi-photo gallery** system
- **Comprehensive profile editing** (bio, caste, education, job, location, etc.)
- **Personal details management** (height, marital status, mother tongue)

### ⭐ Testimonials System
- **User-generated testimonials** with authentication
- **Success stories** display with photos and messages
- **Public testimonials page** for inspiration

### 🖼 Gallery System
- **Multiple photo uploads** per user
- **Photo gallery** in profile view
- **Image carousel** in profile modal

### 📊 Admin Dashboard
- **User management** (view/block/unblock users)
- **Statistics dashboard** with charts
- **Analytics**: Total users, brides, grooms, active users, testimonials
- **Visual charts** for gender distribution and user status

### 🌐 General Features
- **Responsive design** with Tailwind CSS
- **Modern UI/UX** with beautiful gradients and animations
- **Secure backend** with Node.js + Express + MongoDB
- **Professional navbar** with user dropdown
- **Landing page** with features showcase
- **Mobile-friendly** responsive design

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file (.env):**
   ```env
   MONGO_URI=mongodb://localhost:27017/matrimony
   JWT_SECRET=your_super_secret_jwt_key_here
   PORT=4000
   UPLOAD_DIR=uploads
   ```

4. **Seed the database:**
   ```bash
   npm run seed
   ```

5. **Start the backend server:**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   ```
   http://localhost:5173
   ```

## 👥 Demo Accounts

After running the seed script, you can use these accounts:

### Admin Account
- **Email:** admin@site.test
- **Password:** admin123
- **Access:** Full admin dashboard with user management

### User Accounts
- **Email:** priya@test.com (Bride)
- **Password:** pass123

- **Email:** rahul@test.com (Groom)  
- **Password:** pass123

*And several other demo accounts with realistic data*

## 🏗 Project Structure

```
matrimony_full_featured/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema with enhanced fields
│   │   ├── Testimonial.js   # Testimonial schema
│   │   ├── Message.js       # Messaging system
│   │   └── Shortlist.js     # User shortlisting
│   ├── uploads/             # File upload directory
│   ├── server.js            # Express server with all APIs
│   ├── seed.js              # Database seeding script
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Enhanced navbar with profile
│   │   │   ├── ProfileModal.jsx     # Detailed profile modal
│   │   │   └── Testimonials.jsx     # Testimonials component
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx        # Gender-based profile dashboard
│   │   │   ├── Login.jsx            # Modern login page
│   │   │   ├── Register.jsx         # Enhanced registration
│   │   │   ├── ProfileEdit.jsx      # Comprehensive profile editing
│   │   │   ├── AdminPanel.jsx       # Admin dashboard with charts
│   │   │   └── TestimonialsPage.jsx # Testimonials management
│   │   ├── App.jsx                  # Beautiful landing page
│   │   ├── main.jsx                 # Routing configuration
│   │   └── styles.css               # Tailwind + custom styles
│   ├── tailwind.config.js           # Tailwind configuration
│   └── package.json
└── README.md
```

## 🎨 Design Features

- **Modern Pink Theme** with gradients and professional styling
- **Tailwind CSS** for responsive design
- **Circular profile pictures** throughout the application
- **Card-based layouts** for better visual hierarchy
- **Smooth animations** and hover effects
- **Mobile-first** responsive design
- **Professional typography** and spacing

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### User Management
- `GET /api/me` - Get current user profile
- `PUT /api/me` - Update user profile
- `POST /api/me/profile-picture` - Upload profile picture
- `POST /api/me/photo` - Add photo to gallery

### Profiles
- `GET /api/users` - Get all users (with filters)
- `GET /api/dashboard/profiles` - Get gender-filtered profiles

### Testimonials
- `GET /api/testimonials` - Get all testimonials
- `POST /api/testimonial` - Create testimonial (authenticated)

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/analytics` - Get platform statistics
- `POST /api/admin/block` - Block/unblock user

### Messaging & Shortlisting
- `POST /api/shortlist` - Add to shortlist
- `GET /api/shortlist/my` - Get my shortlist
- `POST /api/message` - Send message
- `GET /api/messages/:userId` - Get conversation

## 🛡 Security Features

- **JWT Authentication** with secure token handling
- **Password hashing** with bcryptjs
- **Input validation** and sanitization
- **File upload security** with multer
- **Admin-only routes** protection
- **CORS configuration** for cross-origin requests

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- **Desktop** (1200px+)
- **Tablet** (768px - 1199px)
- **Mobile** (< 768px)

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or use local MongoDB
2. Configure environment variables
3. Deploy to Heroku, Railway, or similar platform

### Frontend Deployment
1. Build the project: `npm run build`
2. Deploy to Vercel, Netlify, or similar platform
3. Update API endpoints in production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- **React** for the frontend framework
- **Express.js** for the backend API
- **MongoDB** for the database
- **Tailwind CSS** for styling
- **Recharts** for admin dashboard charts

---

**Built with ❤️ for connecting hearts and creating families**
