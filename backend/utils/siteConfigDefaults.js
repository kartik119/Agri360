const DEFAULT_CONFIG = {
  branding: {
    siteName: 'Agri 360',
    tagline: 'Smart Farming • Better Tomorrow',
    logoUrl: '/agri360-logo.jpg',
    heroTitle: 'Welcome back',
    heroSubtitle:
      'Monitor weather, discover profitable crops, scan plant health, and manage your farm orders from one place.',
    primaryColor: '#15803d',
    primaryDark: '#0f3d22'
  },
  features: [
    {
      id: 1,
      key: 'weather',
      title: 'Live Weather',
      navLabel: 'Weather',
      tag: 'Forecasts',
      description: 'Check real-time temperature, humidity, and wind conditions for your region.',
      icon: '🌤️',
      path: '/weather',
      tone: 'sky',
      enabled: true
    },
    {
      id: 2,
      key: 'crops',
      title: 'Crop Recommendations',
      navLabel: 'Crops',
      tag: 'Soil & Season',
      description: 'Get tailored crop suggestions matched to your soil type and growing season.',
      icon: '🌱',
      path: '/crops',
      tone: 'emerald',
      enabled: true
    },
    {
      id: 3,
      key: 'prices',
      title: 'Market Prices',
      navLabel: 'Market Prices',
      tag: 'Mandi Rates',
      description: 'Track live agricultural commodity prices across local mandis and markets.',
      icon: '📊',
      path: '/prices',
      tone: 'amber',
      enabled: true
    },
    {
      id: 4,
      key: 'disease',
      title: 'AI Disease Detection',
      navLabel: 'Disease AI',
      tag: 'Leaf Scanner',
      description: 'Upload a crop leaf photo for instant AI diagnosis and treatment guidance.',
      icon: '🔬',
      path: '/disease',
      tone: 'rose',
      enabled: true
    },
    {
      id: 5,
      key: 'order',
      title: 'Order Farm Inputs',
      navLabel: 'Order',
      tag: 'Supplies',
      description: 'Order verified fertilizers, pesticides, seeds, and equipment directly.',
      icon: '🛒',
      path: '/order',
      tone: 'teal',
      enabled: true
    },
    {
      id: 6,
      key: 'my-orders',
      title: 'My Orders',
      navLabel: 'My Orders',
      tag: 'Order Tracking',
      description: 'View order history, delivery status, and manage your active supply orders.',
      icon: '📦',
      path: '/my-orders',
      tone: 'indigo',
      enabled: true
    }
  ],
  cropRules: {
    'clay-kharif': ['Rice', 'Sugarcane', 'Jute', 'Soybean'],
    'clay-rabi': ['Wheat', 'Chickpea', 'Mustard', 'Peas'],
    'clay-zaid': ['Green Gram', 'Vegetables', 'Fodder Maize', 'Watermelon'],
    'loamy-kharif': ['Maize', 'Soybean', 'Cotton', 'Groundnut', 'Turmeric'],
    'loamy-rabi': ['Wheat', 'Potato', 'Onion', 'Mustard', 'Peas'],
    'loamy-zaid': ['Watermelon', 'Cucumber', 'Green Gram', 'Vegetables'],
    'sandy-kharif': ['Millet', 'Groundnut', 'Pulses', 'Sesame'],
    'sandy-rabi': ['Carrot', 'Potato', 'Mustard', 'Cumin'],
    'sandy-zaid': ['Watermelon', 'Muskmelon', 'Cluster Bean', 'Cucumber'],
    'black-kharif': ['Cotton', 'Soybean', 'Maize', 'Pigeon Pea'],
    'black-rabi': ['Wheat', 'Chickpea', 'Sorghum', 'Safflower'],
    'black-zaid': ['Green Gram', 'Groundnut', 'Vegetables'],
    'red-kharif': ['Groundnut', 'Ragi (Finger Millet)', 'Maize', 'Pigeon Pea'],
    'red-rabi': ['Chickpea', 'Tomato', 'Onion', 'Potato'],
    'red-zaid': ['Watermelon', 'Cucumber', 'Vegetables'],
    'alluvial-kharif': ['Rice', 'Sugarcane', 'Maize', 'Vegetables'],
    'alluvial-rabi': ['Wheat', 'Potato', 'Mustard', 'Peas'],
    'alluvial-zaid': ['Green Gram', 'Cucumber', 'Watermelon'],
    'clay-summer': ['Rice', 'Cotton', 'Sugarcane', 'Maize'],
    'clay-winter': ['Wheat', 'Mustard', 'Chickpea', 'Peas'],
    'loamy-summer': ['Cotton', 'Soybean', 'Groundnut', 'Vegetables'],
    'loamy-winter': ['Wheat', 'Potato', 'Onion', 'Carrot'],
    'sandy-summer': ['Watermelon', 'Groundnut', 'Pulses', 'Millet'],
    'sandy-winter': ['Potato', 'Carrot', 'Tomato', 'Peas']
  },
  marketConfig: {
    mode: 'merge',
    items: [
      { crop: 'Rice', price: 32, unit: 'kg', market: 'Punjab Mandi', state: 'Punjab' },
      { crop: 'Wheat', price: 24, unit: 'kg', market: 'Uttar Pradesh', state: 'Uttar Pradesh' },
      { crop: 'Maize', price: 21, unit: 'kg', market: 'Karnataka', state: 'Karnataka' },
      { crop: 'Cotton', price: 65, unit: 'kg', market: 'Gujarat', state: 'Gujarat' },
      { crop: 'Sugarcane', price: 3.5, unit: 'kg', market: 'Maharashtra', state: 'Maharashtra' },
      { crop: 'Soybean', price: 48, unit: 'kg', market: 'Madhya Pradesh', state: 'Madhya Pradesh' },
      { crop: 'Onion', price: 28, unit: 'kg', market: 'Lasalgaon', state: 'Maharashtra' },
      { crop: 'Tomato', price: 35, unit: 'kg', market: 'Kolar', state: 'Karnataka' },
      { crop: 'Potato', price: 18, unit: 'kg', market: 'Agra', state: 'Uttar Pradesh' }
    ]
  },
  diseases: {
    leaf_blight: {
      name: 'Leaf Blight',
      severity: 'High',
      scientificName: 'Alternaria solani',
      symptoms: 'Brown spots on leaves, yellowing, leaf curling, concentric rings on lesions',
      causes: 'Fungal infection caused by Alternaria species, thrives in high humidity and poor air circulation',
      affectedCrops: ['Tomato', 'Potato', 'Wheat', 'Rice'],
      pesticides: [
        { name: 'Mancozeb 75% WP', dosage: '2g per liter of water', application: 'Spray on affected leaves every 7-10 days', timing: 'Early morning or evening' },
        { name: 'Copper Oxychloride 50% WP', dosage: '3g per liter', application: 'Foliar spray, repeat after 2 weeks', timing: 'Avoid during flowering' }
      ],
      organicSolutions: ['Neem oil spray (5ml/liter)', 'Baking soda solution (1 tsp/liter)', 'Remove and destroy infected leaves', 'Garlic extract spray'],
      prevention: 'Ensure proper plant spacing (30-45 cm), avoid overhead watering, improve drainage, use disease-resistant varieties, crop rotation every 3-4 years',
      treatmentDuration: '2-3 weeks with regular application',
      yield_impact: 'Can reduce yield by 30-50% if untreated'
    },
    powdery_mildew: {
      name: 'Powdery Mildew',
      severity: 'Medium',
      scientificName: 'Erysiphe cichoracearum',
      symptoms: 'White powdery coating on leaves and stems, stunted growth, leaf distortion, premature leaf drop',
      causes: 'Fungal disease spread by airborne spores, favored by dry days and cool nights with high humidity',
      affectedCrops: ['Cucumber', 'Pumpkin', 'Grapes', 'Roses'],
      pesticides: [
        { name: 'Sulfur 80% WP', dosage: '2.5g per liter', application: 'Dust or spray on affected parts', timing: 'Apply when first symptoms appear' },
        { name: 'Myclobutanil 10% WP', dosage: '1ml per liter', application: 'Foliar spray, 2-3 applications at 10-day intervals', timing: 'Before disease spreads' }
      ],
      organicSolutions: ['Milk spray (1:9 water ratio)', 'Potassium bicarbonate spray', 'Neem oil', 'Sulfur dust'],
      prevention: 'Proper air circulation between plants, avoid overcrowding, water at base not leaves, prune affected areas, grow resistant cultivars',
      treatmentDuration: '10-14 days',
      yield_impact: 'Can reduce yield by 20-40%'
    },
    bacterial_spot: {
      name: 'Bacterial Spot',
      severity: 'High',
      scientificName: 'Xanthomonas campestris',
      symptoms: 'Dark spots with yellow halos on leaves, water-soaked lesions, fruit spots, severe leaf drop',
      causes: 'Bacterial pathogen spread through water splash, contaminated tools, and infected seeds',
      affectedCrops: ['Tomato', 'Pepper', 'Peach', 'Plum'],
      pesticides: [
        { name: 'Streptomycin Sulfate 90% SP', dosage: '0.5g per liter', application: 'Spray every 5-7 days', timing: 'Start at first sign of disease' },
        { name: 'Copper Hydroxide 77% WP', dosage: '2g per liter', application: 'Preventive and curative spray', timing: 'Weekly application' }
      ],
      organicSolutions: ['Copper-based organic fungicides', 'Remove and burn infected plant parts', 'Hot water seed treatment', 'Bordeaux mixture'],
      prevention: 'Use certified disease-free seeds, drip irrigation instead of overhead, sanitize tools with 10% bleach, crop rotation, avoid working with wet plants',
      treatmentDuration: '3-4 weeks',
      yield_impact: 'Can cause 50-70% yield loss if severe'
    },
    rust: {
      name: 'Rust Disease',
      severity: 'Medium',
      scientificName: 'Puccinia spp.',
      symptoms: 'Orange/brown/yellow pustules on leaf undersides, pale green patches on upper surface, premature defoliation',
      causes: 'Fungal disease spread by wind-borne spores, favored by moisture on leaves and moderate temperatures',
      affectedCrops: ['Wheat', 'Coffee', 'Beans', 'Roses'],
      pesticides: [
        { name: 'Propiconazole 25% EC', dosage: '1ml per liter', application: 'Spray at first sign of infection', timing: 'Repeat after 15 days' },
        { name: 'Triadimefon 25% WP', dosage: '1.5ml per liter', application: 'Foliar spray', timing: 'Apply before heavy infection' }
      ],
      organicSolutions: ['Garlic-chili spray', 'Sulfur fungicide', 'Remove affected leaves immediately', 'Bicarbonate spray'],
      prevention: 'Avoid evening watering, ensure good air circulation, plant rust-resistant varieties, remove volunteer plants, balanced fertilization',
      treatmentDuration: '2-3 weeks',
      yield_impact: '15-30% yield reduction possible'
    },
    healthy: {
      name: 'Healthy Plant',
      severity: 'None',
      scientificName: 'N/A',
      symptoms: 'No disease symptoms detected. Plant appears healthy with vibrant green color',
      causes: 'Good agricultural practices and optimal growing conditions',
      affectedCrops: ['All crops'],
      pesticides: [],
      organicSolutions: ['Continue regular monitoring', 'Maintain current care practices', 'Weekly health checks'],
      prevention: 'Maintain current practices: proper watering, balanced nutrition, pest monitoring, good sanitation',
      treatmentDuration: 'No treatment needed',
      yield_impact: 'Optimal yield expected'
    }
  }
};

async function getSectionConfig(SiteConfig, key) {
  const row = await SiteConfig.findByPk(key);
  if (row && row.value !== null && row.value !== undefined) {
    return row.value;
  }
  return DEFAULT_CONFIG[key];
}

async function getFullPublicConfig(SiteConfig) {
  const rows = await SiteConfig.findAll();
  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    branding: map.get('branding') || DEFAULT_CONFIG.branding,
    features: map.get('features') || DEFAULT_CONFIG.features,
    cropRules: map.get('cropRules') || DEFAULT_CONFIG.cropRules,
    marketConfig: map.get('marketConfig') || DEFAULT_CONFIG.marketConfig,
    diseases: map.get('diseases') || DEFAULT_CONFIG.diseases
  };
}

module.exports = {
  DEFAULT_CONFIG,
  getSectionConfig,
  getFullPublicConfig
};
