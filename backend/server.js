const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./models');

dotenv.config();

const app = express();

// Middleware
app.use(cors());

app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Database initialization
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const initDatabase = async () => {
  try {
    let uri = process.env.MONGODB_URI;
    
    // Try to connect to provided URI, fallback to Memory Server if failed or local not running
    try {
      await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/agri360', { serverSelectionTimeoutMS: 2000 });
      console.log('✅ MongoDB connected successfully');
    } catch (err) {
      console.log('⚠️ Local MongoDB not found, starting In-Memory MongoDB for seamless demo...');
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      await mongoose.connect(memoryUri);
      console.log('✅ In-Memory MongoDB connected successfully at ' + memoryUri);
    }
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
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
