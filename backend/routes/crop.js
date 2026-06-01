const express = require('express');
const router = express.Router();

router.post('/recommend', (req, res) => {
  const { soilType, season } = req.body;
  
  const recommendations = {
    'clay-summer': ['Rice', 'Cotton', 'Sugarcane', 'Maize'],
    'clay-winter': ['Wheat', 'Mustard', 'Chickpea', 'Peas'],
    'loamy-summer': ['Cotton', 'Soybean', 'Groundnut', 'Vegetables'],
    'loamy-winter': ['Wheat', 'Potato', 'Onion', 'Carrot'],
    'sandy-summer': ['Watermelon', 'Groundnut', 'Pulses', 'Millet'],
    'sandy-winter': ['Potato', 'Carrot', 'Tomato', 'Peas']
  };
  
  const key = `${soilType}-${season}`;
  const crops = recommendations[key] || ['Rice', 'Wheat', 'Vegetables'];
  
  console.log('🌾 Crop recommendation:', { soilType, season, crops });
  
  res.json({ crops });
});

module.exports = router;
