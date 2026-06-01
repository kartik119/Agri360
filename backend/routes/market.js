const express = require('express');
const router = express.Router();
const axios = require('axios');

// Comprehensive mock data as offline fallback
const mockPrices = [
  { crop: 'Rice', price: 32, unit: 'kg', market: 'Punjab Mandi', state: 'Punjab' },
  { crop: 'Wheat', price: 24, unit: 'kg', market: 'Uttar Pradesh', state: 'Uttar Pradesh' },
  { crop: 'Maize', price: 21, unit: 'kg', market: 'Karnataka', state: 'Karnataka' },
  { crop: 'Cotton', price: 65, unit: 'kg', market: 'Gujarat', state: 'Gujarat' },
  { crop: 'Sugarcane', price: 3.5, unit: 'kg', market: 'Maharashtra', state: 'Maharashtra' },
  { crop: 'Soybean', price: 48, unit: 'kg', market: 'Madhya Pradesh', state: 'Madhya Pradesh' },
  { crop: 'Onion', price: 28, unit: 'kg', market: 'Lasalgaon', state: 'Maharashtra' },
  { crop: 'Tomato', price: 35, unit: 'kg', market: 'Kolar', state: 'Karnataka' },
  { crop: 'Potato', price: 18, unit: 'kg', market: 'Agra', state: 'Uttar Pradesh' }
];

router.get('/', async (req, res) => {
  // Use user's key or default to a known public sample key for data.gov.in
  const apiKey = process.env.DATA_GOV_API_KEY || '579b464db66ec23bdd000001cdd3946e44ce4aad7209ff7b23ac571b';
  
  try {
    console.log('🌾 Fetching real prices from Government API (data.gov.in)...');
    
    // Call Government Data API (Daily APMC Mandi Prices)
    const response = await axios.get('https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070', {
      params: {
        'api-key': apiKey,
        'format': 'json',
        'limit': 500, // Fetch up to 500 records to have a good variety
        'offset': 0
      },
      timeout: 10000
    });
    
    if (response.data && response.data.records && response.data.records.length > 0) {
      // Transform API data to our frontend format
      const pricesMap = new Map();
      
      response.data.records.forEach(item => {
        // Government data is in Rs per quintal (100kg), convert to per kg
        const pricePerQuintal = parseFloat(item.modal_price || item.Modal_Price || 0);
        const pricePerKg = Math.round((pricePerQuintal / 100) * 10) / 10;
        
        const cropName = item.commodity || item.Commodity;
        
        // Keep only reasonable prices and unique commodities to show variety
        if (pricePerKg > 0 && !pricesMap.has(cropName)) {
            pricesMap.set(cropName, {
                crop: cropName,
                price: pricePerKg,
                unit: 'kg',
                market: item.market || item.Market || 'Indian Mandi',
                state: item.state || item.State || 'India'
            });
        }
      });
      
      const prices = Array.from(pricesMap.values());
      
      if (prices.length > 0) {
        console.log(`✅ Fetched ${prices.length} real prices from Government API`);
        // Return all found crops so frontend search works properly
        return res.json(prices);
      }
    }
    
    console.log('⚠️ API returned no valid data, using mock prices');
    res.json(mockPrices);
    
  } catch (err) {
    console.error('❌ Error fetching from Government API:', err.message);
    console.log('📊 Using mock prices as offline fallback');
    res.json(mockPrices);
  }
});

module.exports = router;
