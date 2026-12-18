const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const db = require('./models');
const { DEFAULT_CONFIG } = require('./utils/siteConfigDefaults');
const { startDailySyncScheduler } = require('./utils/mandiSync');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',  // Changed from 3000 to 5173
  credentials: true
}));

app.use(express.json({ limit: '5mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Database initialization
const initDatabase = async () => {
  try {
    await db.sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // IMPORTANT: Only use { alter: true } for stable long-term operation
    // This updates tables without deleting data
    await db.sequelize.sync();
    console.log('✅ Database synced successfully');

    // Seed default site config sections if missing
    for (const [key, value] of Object.entries(DEFAULT_CONFIG)) {
      const existing = await db.SiteConfig.findByPk(key);
      if (!existing) {
        await db.SiteConfig.create({ key, value });
      }
    }

    // Seed default admin account if no admin exists yet
    const adminExists = await db.User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);
      await db.User.create({
        name: 'Agri 360 Admin',
        email: 'admin@agri360.com',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('🛡️ Default admin created: admin@agri360.com / Admin@123');
    }

    // Start background daily APMC mandi price sync
    startDailySyncScheduler(db.MandiPrice);
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  }
};

initDatabase();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/weather', require('./routes/weather'));
app.use('/api/crop', require('./routes/crop'));
app.use('/api/market', require('./routes/market'));
app.use('/api/orders', require('./routes/order'));
app.use('/api/disease', require('./routes/disease'));
app.use('/api/config', require('./routes/config'));
app.use('/api/admin', require('./routes/admin'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK',
    database: 'Connected',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!',
    version: '1.0.0',
    database: 'SQLite'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ 
    msg: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ msg: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`💚 Health: http://localhost:${PORT}/api/health`);
});
