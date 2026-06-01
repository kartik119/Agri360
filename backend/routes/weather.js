const express = require('express');
const router = express.Router();
const axios = require('axios');

router.get('/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const apiKey = process.env.WEATHER_API_KEY;
    
    // If no API key, return mock data
    if (!apiKey || apiKey === '') {
      console.log('⚠️ No weather API key, returning mock data for:', city);
      
      const mockData = {
        name: city.charAt(0).toUpperCase() + city.slice(1),
        main: {
          temp: 25 + Math.floor(Math.random() * 10),
          humidity: 60 + Math.floor(Math.random() * 20),
          pressure: 1013
        },
        weather: [{
          description: 'clear sky',
          main: 'Clear'
        }],
        wind: {
          speed: 3.5
        }
      };
      
      return res.json(mockData);
    }
    
    // If API key exists, fetch real data
    const url = `http://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
    const response = await axios.get(url);
    res.json(response.data);
    
  } catch (err) {
    console.error('Weather error:', err.message);
    res.status(500).json({ msg: 'Error fetching weather data' });
  }
});

module.exports = router;
