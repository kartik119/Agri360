const express = require('express');
const router = express.Router();
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
const auth = require('../middleware/auth');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'demo',
  api_key: process.env.CLOUDINARY_API_KEY || '1234567890',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'secret'
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'agri360_diseases',
    allowed_formats: ['jpg', 'png', 'jpeg']
  }
});

const upload = multer({ storage: storage });

// Mock disease data for AI prediction
const diseases = [
  {
    name: 'Leaf Blight',
    confidence: 94.2,
    symptoms: 'Brown spots on leaves with yellow halos, drying of leaf edges.',
    treatment: 'Remove infected leaves. Apply copper-based fungicide.',
    fertilizers: 'Reduce nitrogen, apply potassium-rich fertilizers.'
  },
  {
    name: 'Powdery Mildew',
    confidence: 89.5,
    symptoms: 'White powdery spots on leaves and stems.',
    treatment: 'Apply sulfur-based fungicides or neem oil.',
    fertilizers: 'Ensure balanced NPK, avoid excessive nitrogen.'
  },
  {
    name: 'Healthy Crop',
    confidence: 98.1,
    symptoms: 'None',
    treatment: 'Maintain current practices.',
    fertilizers: 'Continue with standard fertilizer schedule.'
  }
];

router.post('/analyze', auth, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ msg: 'Please upload an image' });
    }

    // Simulate AI processing delay
    setTimeout(() => {
      // Randomly pick a result for demo purposes
      const result = diseases[Math.floor(Math.random() * diseases.length)];
      
      res.json({
        success: true,
        imageUrl: req.file.path,
        analysis: result
      });
    }, 2000);

  } catch (err) {
    console.error('Error in disease analysis:', err.message);
    res.status(500).json({ msg: 'Server error during analysis' });
  }
});

module.exports = router;
