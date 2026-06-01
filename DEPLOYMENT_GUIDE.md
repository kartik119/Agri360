# Agri360 Platform Upgrade - Deployment Guide

Welcome to the upgraded Agri360 platform! We have successfully migrated the architecture to MongoDB and integrated advanced AI-driven features with a modern, responsive frontend powered by Tailwind CSS and Framer Motion.

## 🌟 New Features Added
1. **Kannada Voice Assistant**: Interactive floating speech bot for farmers to ask queries and hear responses in Kannada.
2. **Offline Support (PWA)**: App is installable on mobile devices and caches essential data.
3. **Smart Disease Detection**: Mobile-ready camera upload with instant AI analysis.
4. **Mandi Price Dashboard**: Live prices with trend graphs and min/max stats.
5. **Weather & Farming Alerts**: Dynamic advisories based on humidity, temperature, and wind.
6. **Smart Fertilizer Engine**: Multivariable recommendation system.
7. **Admin Dashboard**: Comprehensive stats and charts using Recharts.
8. **MongoDB Backend**: Switched from SQLite/Sequelize to MongoDB/Mongoose.

---

## 📂 Project Structure

```text
agri360/
├── backend/
│   ├── models/
│   │   ├── User.js (Mongoose Schema)
│   │   ├── Order.js (Mongoose Schema)
│   │   └── index.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── crop.js
│   │   ├── disease.js (Cloudinary Upload)
│   │   ├── market.js
│   │   ├── order.js
│   │   └── weather.js
│   ├── controllers/
│   │   └── authController.js
│   ├── server.js (MongoDB Connection)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── VoiceAssistant.jsx (Kannada Speech)
    │   ├── pages/
    │   │   ├── AdminDashboard.jsx
    │   │   ├── Crops.jsx (Fertilizer Engine)
    │   │   ├── DiseaseDetection.jsx
    │   │   ├── Prices.jsx (Mandi Dashboard)
    │   │   └── Weather.jsx (Smart Alerts)
    │   └── App.jsx
    ├── tailwind.config.js
    ├── vite.config.js (PWA Setup)
    └── package.json
```

---

## 🚀 Installation & Setup

### 1. Prerequisites
- Node.js (v18+)
- MongoDB (Local instance or Atlas URI)
- Cloudinary Account (for image uploads)
- OpenWeather API Key (optional but recommended)

### 2. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Ensure your `.env` file contains the following variables:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/agri360
JWT_SECRET=your_super_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
WEATHER_API_KEY=your_openweather_key
```

Start the backend server:
```bash
npm start
# Expected Output: ✅ MongoDB connected successfully
```

### 3. Frontend Setup
Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

Start the development server:
```bash
npm run dev
```

---

## ☁️ Deployment Steps

### Backend Deployment (Render / Heroku)
1. Push the repository to GitHub.
2. Connect the repository to your hosting provider (e.g., Render).
3. Set the Root Directory to `backend`.
4. Set the Build Command to `npm install`.
5. Set the Start Command to `node server.js`.
6. Add all Environment Variables (`MONGODB_URI`, `CLOUDINARY_*`, etc.) to the platform dashboard.

### Frontend Deployment (Vercel / Netlify)
1. Import the project into Vercel/Netlify.
2. Set the Root Directory to `frontend`.
3. The Build Command should automatically be detected as `npm run build`.
4. The Publish Directory should be `dist`.
5. Deploy! The PWA service worker will automatically be generated during the build process, enabling offline access.

---

## 🎨 UI Enhancements
- **Color Palette**: We integrated a customized `agrigreen` palette representing trust, nature, and growth.
- **Micro-interactions**: Components feature smooth `framer-motion` entrances and hover effects.
- **Mobile First**: Tables are wrapped in horizontally scrollable containers, and navigation is optimized for touch.
