const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

const mockPrices = [
  // Cereals
  { crop: 'Rice (Basmati)', price: 3500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Rice (Non-Basmati)', price: 2500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Wheat', price: 2200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Maize', price: 1800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Barley', price: 1650, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Jowar (Sorghum)', price: 3100, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Bajra (Pearl Millet)', price: 2400, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Ragi (Finger Millet)', price: 3200, unit: 'quintal', market: 'Local Mandi' },
  
  // Pulses
  { crop: 'Chickpea (Chana)', price: 5200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Pigeon Pea (Tur Dal)', price: 6500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Green Gram (Moong)', price: 7200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Black Gram (Urad)', price: 6800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Lentil (Masoor)', price: 5800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Kidney Bean (Rajma)', price: 8500, unit: 'quintal', market: 'Local Mandi' },
  
  // Oilseeds
  { crop: 'Soybean', price: 4200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Groundnut', price: 5500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Mustard', price: 5800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Sunflower', price: 6200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Sesame (Til)', price: 9500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Safflower', price: 5400, unit: 'quintal', market: 'Local Mandi' },
  
  // Cash Crops
  { crop: 'Cotton', price: 5800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Sugarcane', price: 320, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Jute', price: 4500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Tea Leaves', price: 35, unit: 'kg', market: 'Local Mandi' },
  { crop: 'Coffee', price: 6500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Rubber', price: 180, unit: 'kg', market: 'Local Mandi' },
  
  // Vegetables
  { crop: 'Potato', price: 1200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Onion', price: 2500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Tomato', price: 1800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Cabbage', price: 1500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Cauliflower', price: 2000, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Brinjal (Eggplant)', price: 2200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Okra (Bhindi)', price: 3500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Carrot', price: 2800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Radish', price: 1600, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Peas', price: 4500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Beans', price: 3800, unit: 'quintal', market: 'Local Mandi' },
  
  // Fruits
  { crop: 'Mango', price: 4500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Banana', price: 2200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Apple', price: 8500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Grapes', price: 6500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Orange', price: 3500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Pomegranate', price: 7500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Papaya', price: 2000, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Watermelon', price: 1200, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Guava', price: 2500, unit: 'quintal', market: 'Local Mandi' },
  
  // Spices
  { crop: 'Turmeric', price: 7500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Chilli (Red)', price: 9500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Coriander', price: 6800, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Cumin', price: 18500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Ginger', price: 8500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Garlic', price: 6500, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Black Pepper', price: 45000, unit: 'quintal', market: 'Local Mandi' },
  { crop: 'Cardamom', price: 125000, unit: 'quintal', market: 'Local Mandi' }
];

router.get('/', auth, (req, res) => {
  res.json(mockPrices);
});

module.exports = router;
