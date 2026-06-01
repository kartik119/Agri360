import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // Login & Register Pages
    loginHeader: 'Welcome Back! 👋',
    loginSub: 'Login to continue to your account',
    loginEmail: 'Email Address',
    loginPass: 'Password',
    loginBtn: 'Login Now',
    loginFooter: "Don't have an account?",
    loginCreate: 'Create Account',
    brandSub: 'Your Complete Farming Solution',
    brandFeat1: 'Real-time Weather',
    brandFeat2: 'Crop Recommendations',
    brandFeat3: 'Market Prices',
    brandFeat4: 'Order Supplies',

    regTitle: 'Create Account 🌱',
    regSub: 'Join thousands of farmers growing smarter',
    regName: 'Full Name',
    regPhone: 'Phone Number',
    regRegion: 'Your Region',
    regBtn: 'Create Account',
    regFooter: 'Already have an account?',
    regLogin: 'Login Here',
    regBrandTitle: 'Join Agri 360',
    regBrandSub: 'Start Your Smart Farming Journey Today',
    regBrandFeat1: 'Free Forever',
    regBrandFeat2: 'Real-time Data',
    regBrandFeat3: 'Expert Guidance',
    regBrandFeat4: 'Quick Setup',

    // Navbar
    navDashboard: 'Dashboard',
    navWeather: 'Weather',
    navCrops: 'Crops',
    navPrices: 'Prices',
    navDisease: 'Disease',
    navVoice: '🎙️ Voice',
    navOrder: 'Order',
    navMyOrders: 'My Orders',
    navAdmin: 'Admin',
    navLogout: 'Logout',

    // Dashboard
    dashGreeting: 'Welcome back, ',
    dashSubtitle: 'Your farming assistant at your fingertips',
    dashAccountType: 'Account Type',
    dashRegion: 'Region',
    dashStatus: 'Status',
    dashActive: 'Active',
    dashNotSet: 'Not Set',

    // Dashboard Features
    featWeatherTitle: 'Weather',
    featWeatherDesc: 'Check real-time weather conditions for your region',
    featCropsTitle: 'Crop Recommendations',
    featCropsDesc: 'Get personalized crop suggestions based on soil and season',
    featPricesTitle: 'Market Prices',
    featPricesDesc: 'View current market prices for agricultural products',
    featDiseaseTitle: 'Disease Detection',
    featDiseaseDesc: 'Scan crop leaves to detect diseases and get treatment',
    featOrderTitle: 'Order Inputs',
    featOrderDesc: 'Order fertilizers, pesticides, and other farming inputs',

    // Weather Page
    weatherTitle: '🌤️ Real-time Weather Forecast',
    weatherSubtitle: 'Stay updated with current conditions and smart farming advisory',
    weatherPlaceholder: 'Enter your city...',
    weatherSearchBtn: 'Get Forecast',
    weatherAdvisory: '💡 Smart Farming Advisory',
    weatherTemp: 'Temperature',
    weatherHumidity: 'Humidity',
    weatherWind: 'Wind Speed',
    weatherCondition: 'Conditions',

    // Crops Page
    cropsTitle: '🌱 Crop Recommendation Engine',
    cropsSubtitle: 'Find the best crops and fertilizers for your soil and season',
    cropsN: 'Nitrogen (N) - Soil Nutrient',
    cropsP: 'Phosphorus (P) - Soil Nutrient',
    cropsK: 'Potassium (K) - Soil Nutrient',
    cropsPh: 'pH Level of Soil',
    cropsRain: 'Average Rainfall (mm)',
    cropsCity: 'City / Region',
    cropsRecommendBtn: '🌾 Generate Recommendations',
    cropsResultTitle: '⚡ Recommended Crops & Fertilizers',
    cropsBestCrop: 'Best Recommended Crop',
    cropsFertilizer: 'Recommended Fertilizer',

    // Prices Page
    pricesTitle: '💰 Agricultural Mandi Prices',
    pricesSubtitle: 'Check daily commodity rates across different markets',
    priceColCommodity: 'Commodity',
    priceColMarket: 'Market',
    priceColPrice: 'Price (per Quintal)',
    priceColTrend: 'Trend',
    priceUp: 'Up',
    priceDown: 'Down',

    // Disease Page
    diseaseTitle: '🔬 Leaf Disease Detection AI',
    diseaseSubtitle: 'Upload leaf photos to identify crop diseases and get expert remedies',
    diseaseUploadBox: '📸 Click or drag leaf photo here to analyze',
    diseaseSupported: 'Supported formats: JPG, PNG',
    diseaseAnalyzeBtn: '🔬 Start AI Analysis',
    diseaseReportTitle: '📋 AI Analysis Report',
    diseaseDetected: 'Detected Disease',
    diseaseTreatment: 'Organic Treatment',
    diseaseChemical: 'Chemical Cure',
    diseaseDuration: 'Treatment Duration',

    // Order Page
    orderTitle: '🛒 Order Farming Inputs',
    orderSubtitle: 'Get premium seeds, organic fertilizers, and biological pesticides delivered',
    orderSelectCat: 'Select Input Category',
    orderFertilizer: 'Fertilizer',
    orderSeeds: 'Premium Seeds',
    orderPesticides: 'Organic Pesticides',
    orderInputName: 'Input Name / Brand',
    orderQty: 'Quantity (kg / liters)',
    orderAddress: 'Delivery Address',
    orderPhone: 'Contact Number',
    orderSubmitBtn: '🚚 Place Order Now',

    // My Orders Page
    myOrdersTitle: '📦 My Placed Orders',
    myOrdersSubtitle: 'Track your deliveries and order history',
    myOrdersEmpty: 'No orders placed yet',
    myOrdersBtn: 'Order Now',
    myOrderNo: 'Order #',
    myOrderDate: 'Placed on',
    myOrderStatus: 'Status'
  },
  kn: {
    // Login & Register Pages
    loginHeader: 'ಮತ್ತೆ ಸ್ವಾಗತ! 👋',
    loginSub: 'ನಿಮ್ಮ ಖಾತೆಗೆ ಪ್ರವೇಶಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ',
    loginEmail: 'ಇಮೇಲ್ ವಿಳಾಸ',
    loginPass: 'ಪಾಸ್‌ವರ್ಡ್',
    loginBtn: 'ಈಗಲೇ ಲಾಗಿನ್ ಮಾಡಿ',
    loginFooter: 'ಖಾತೆ ಹೊಂದಿಲ್ಲವೇ?',
    loginCreate: 'ಖಾತೆ ತೆರೆಯಿರಿ',
    brandSub: 'ನಿಮ್ಮ ಪರಿಪೂರ್ಣ ಕೃಷಿ ಪರಿಹಾರ',
    brandFeat1: 'ನೈಜ-ಸಮಯದ ಹವಾಮಾನ',
    brandFeat2: 'ಬೆಳೆ ಶಿಫಾರಸುಗಳು',
    brandFeat3: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    brandFeat4: 'ಕೃಷಿ ಪರಿಕರಗಳು',

    regTitle: 'ಖಾತೆ ತೆರೆಯಿರಿ 🌱',
    regSub: 'ಸಾವಿರಾರು ಕೃಷಿಕರೊಂದಿಗೆ ಜಾಣತನದಿಂದ ಬೆಳೆಯಿರಿ',
    regName: 'ಪೂರ್ಣ ಹೆಸರು',
    regPhone: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
    regRegion: 'ನಿಮ್ಮ ಪ್ರದೇಶ',
    regBtn: 'ಖಾತೆ ತೆರೆಯಿರಿ',
    regFooter: 'ಈಗಾಗಲೇ ಖಾತೆ ಹೊಂದಿದ್ದೀರಾ?',
    regLogin: 'ಇಲ್ಲಿ ಲಾಗಿನ್ ಮಾಡಿ',
    regBrandTitle: 'Agri 360 ಗೆ ಸೇರಿ',
    regBrandSub: 'ಇಂದೇ ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಕೃಷಿ ಪ್ರಯಾಣವನ್ನು ಪ್ರಾರಂಭಿಸಿ',
    regBrandFeat1: 'ಯಾವಾಗಲೂ ಉಚಿತ',
    regBrandFeat2: 'ನೈಜ-ಸಮಯದ ಡೇಟಾ',
    regBrandFeat3: 'ತಜ್ಞರ ಮಾರ್ಗದರ್ಶನ',
    regBrandFeat4: 'ಸುಲಭ ಸಂಯೋಜನೆ',

    // Navbar
    navDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    navWeather: 'ಹವಾಮಾನ',
    navCrops: 'ಬೆಳೆಗಳು',
    navPrices: 'ಬೆಲೆಗಳು',
    navDisease: 'ರೋಗ ಪತ್ತೆ',
    navVoice: '🎙️ ಧ್ವನಿ',
    navOrder: 'ಖರೀದಿ',
    navMyOrders: 'ನನ್ನ ಆರ್ಡರ್‌ಗಳು',
    navAdmin: 'ಅಡ್ಮಿನ್',
    navLogout: 'ಲಾಗ್ ಔಟ್',

    // Dashboard
    dashGreeting: 'ಮತ್ತೆ ಸ್ವಾಗತ, ',
    dashSubtitle: 'ನಿಮ್ಮ ಬೆರಳ ತುದಿಯಲ್ಲಿ ಕೃಷಿ ಸಹಾಯಕಿ',
    dashAccountType: 'ಖಾತೆ ಪ್ರಕಾರ',
    dashRegion: 'ಪ್ರದೇಶ',
    dashStatus: 'ಸ್ಥಿತಿ',
    dashActive: 'ಸಕ್ರಿಯ',
    dashNotSet: 'ಹೊಂದಿಸಿಲ್ಲ',

    // Dashboard Features
    featWeatherTitle: 'ಹವಾಮಾನ ಮಾಹಿತಿ',
    featWeatherDesc: 'ನಿಮ್ಮ ಪ್ರದೇಶದ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    featCropsTitle: 'ಬೆಳೆ ಶಿಫಾರಸು',
    featCropsDesc: 'ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನದ ಆಧಾರದ ಮೇಲೆ ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಬೆಳೆ ಸಲಹೆ ಪಡೆಯಿರಿ',
    featPricesTitle: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    featPricesDesc: 'ಕೃಷಿ ಉತ್ಪನ್ನಗಳ ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ ಮತ್ತು ಟ್ರೆಂಡ್‌ಗಳನ್ನು ವೀಕ್ಷಿಸಿ',
    featDiseaseTitle: 'ರೋಗ ಪತ್ತೆ ಹಚ್ಚುವಿಕೆ',
    featDiseaseDesc: 'ಬೆಳೆಗಳ ರೋಗಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಮತ್ತು ಪರಿಹಾರ ಪಡೆಯಲು ಎಲೆಯನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
    featOrderTitle: 'ಗೊಬ್ಬರ ಮತ್ತು ಔಷಧ ಖರೀದಿ',
    featOrderDesc: 'ಉತ್ತಮ ಗುಣಮಟ್ಟದ ಗೊಬ್ಬರಗಳು, ಬೀಜಗಳು ಮತ್ತು ಕೀಟನಾಶಕಗಳನ್ನು ಆರ್ಡರ್ ಮಾಡಿ',

    // Weather Page
    weatherTitle: '🌤️ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ',
    weatherSubtitle: 'ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಪರಿಸ್ಥಿತಿಗಳು ಮತ್ತು ಕೃಷಿ ಸಲಹೆಗಳೊಂದಿಗೆ ನವೀಕೃತವಾಗಿರಿ',
    weatherPlaceholder: 'ನಿಮ್ಮ ನಗರದ ಹೆಸರು ನಮೂದಿಸಿ...',
    weatherSearchBtn: 'ಮುನ್ಸೂಚನೆ ಪಡೆಯಿರಿ',
    weatherAdvisory: '💡 ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ',
    weatherTemp: 'ತಾಪಮಾನ',
    weatherHumidity: 'ಆರ್ದ್ರತೆ',
    weatherWind: 'ಗಾಳಿಯ ವೇಗ',
    weatherCondition: 'ವಾತಾವರಣ',

    // Crops Page
    cropsTitle: '🌱 ಬೆಳೆ ಶಿಫಾರಸು ಎಂಜಿನ್',
    cropsSubtitle: 'ನಿಮ್ಮ ಮಣ್ಣು ಮತ್ತು ಹಂಗಾಮಿಗೆ ಸೂಕ್ತವಾದ ಅತ್ಯುತ್ತಮ ಬೆಳೆ ಮತ್ತು ಗೊಬ್ಬರವನ್ನು ಕಂಡುಕೊಳ್ಳಿ',
    cropsN: 'ಸಾರಜನಕ (N) - ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ',
    cropsP: 'ರಂಜಕ (P) - ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ',
    cropsK: 'ಪೊಟ್ಯಾಸಿಯಮ್ (K) - ಮಣ್ಣಿನ ಪೋಷಕಾಂಶ',
    cropsPh: 'ಮಣ್ಣಿನ ರಸಸಾರ (pH) ಮಟ್ಟ',
    cropsRain: 'ಸರಾಸರಿ ಮಳೆ (mm)',
    cropsCity: 'ನಗರ / ಪ್ರದೇಶ',
    cropsRecommendBtn: '🌾 ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆದುಕೊಳ್ಳಿ',
    cropsResultTitle: '⚡ ಶಿಫಾರಸು ಮಾಡಲಾದ ಬೆಳೆ ಮತ್ತು ಗೊಬ್ಬರ',
    cropsBestCrop: 'ಅತ್ಯುತ್ತಮ ಬೆಳೆ ಶಿಫಾರಸು',
    cropsFertilizer: 'ಶಿಫಾರಸು ಮಾಡಿದ ಗೊಬ್ಬರ',

    // Prices Page
    pricesTitle: '💰 ಮಾರುಕಟ್ಟೆ ಮಂಡಿ ಬೆಲೆಗಳು',
    pricesSubtitle: 'ವಿವಿಧ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ದೈನಂದಿನ ಸರಕುಗಳ ಬೆಲೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ',
    priceColCommodity: 'ಬೆಳೆ / ಸರಕು',
    priceColMarket: 'ಮಾರುಕಟ್ಟೆ',
    priceColPrice: 'ಬೆಲೆ (ಪ್ರತಿ ಕ್ವಿಂಟಾಲ್‌ಗೆ)',
    priceColTrend: 'ಬದಲಾವಣೆ ಟ್ರೆಂಡ್',
    priceUp: 'ಏರಿಕೆ',
    priceDown: 'ಇಳಿಕೆ',

    // Disease Page
    diseaseTitle: '🔬 ಎಲೆ ರೋಗ ಪತ್ತೆಹಚ್ಚುವ AI ತಂತ್ರಜ್ಞಾನ',
    diseaseSubtitle: 'ಬೆಳೆ ರೋಗಗಳನ್ನು ಗುರುತಿಸಲು ಮತ್ತು ಪರಿಹಾರಗಳನ್ನು ಪಡೆಯಲು ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    diseaseUploadBox: '📸 ವಿಶ್ಲೇಷಿಸಲು ಎಲೆಯ ಫೋಟೋವನ್ನು ಇಲ್ಲಿ ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಹಾಕಿ',
    diseaseSupported: 'ಬೆಂಬಲಿತ ಫೈಲ್ ಮಾದರಿಗಳು: JPG, PNG',
    diseaseAnalyzeBtn: '🔬 AI ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ',
    diseaseReportTitle: '📋 AI ವಿಶ್ಲೇಷಣಾ ವರದಿ',
    diseaseDetected: 'ಪತ್ತೆಯಾದ ರೋಗ',
    diseaseTreatment: 'ಸಾವಯವ ಚಿಕಿತ್ಸೆ',
    diseaseChemical: 'ರಾಸಾಯನಿಕ ಮದ್ದು',
    diseaseDuration: 'ಚಿಕಿತ್ಸೆಯ ಅವಧಿ',

    // Order Page
    orderTitle: '🛒 ಕೃಷಿ ಪರಿಕರಗಳ ಖರೀದಿ',
    orderSubtitle: 'ಉತ್ತಮ ಗುಣಮಟ್ಟದ ಬೀಜಗಳು, ಸಾವಯವ ಗೊಬ್ಬರಗಳು ಮತ್ತು ಕೀಟನಾಶಕಗಳನ್ನು ಮನೆಗೆ ತರಿಸಿಕೊಳ್ಳಿ',
    orderSelectCat: 'ಪರಿಕರಗಳ ವಿಭಾಗವನ್ನು ಆರಿಸಿ',
    orderFertilizer: 'ರಾಸಾಯನಿಕ / ಸಾವಯವ ಗೊಬ್ಬರ',
    orderSeeds: 'ಉತ್ತಮ ಬೀಜಗಳು',
    orderPesticides: 'ಕೀಟನಾಶಕಗಳು',
    orderInputName: 'ಪರಿಕರದ ಹೆಸರು / ಬ್ರಾಂಡ್',
    orderQty: 'ಪ್ರಮಾಣ (ಕೆಜಿ / ಲೀಟರ್)',
    orderAddress: 'ತಲುಪಿಸಬೇಕಾದ ವಿಳಾಸ',
    orderPhone: 'ಸಂಪರ್ಕ ಸಂಖ್ಯೆ',
    orderSubmitBtn: '🚚 ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ',

    // My Orders Page
    myOrdersTitle: '📦 ನನ್ನ ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು',
    myOrdersSubtitle: 'ನಿಮ್ಮ ಆರ್ಡರ್‌ಗಳ ವಿತರಣಾ ಸ್ಥಿತಿಯನ್ನು ಇಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    myOrdersEmpty: 'ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಮಾಡಿಲ್ಲ',
    myOrdersBtn: 'ಈಗಲೇ ಆರ್ಡರ್ ಮಾಡಿ',
    myOrderNo: 'ಆರ್ಡರ್ ಸಂಖ್ಯೆ',
    myOrderDate: 'ಖರೀದಿಸಿದ ದಿನಾಂಕ',
    myOrderStatus: 'ಸ್ಥಿತಿ'
  },
  hi: {
    // Login & Register Pages
    loginHeader: 'स्वागत है! 👋',
    loginSub: 'अपने खाते में जारी रखने के लिए लॉगिन करें',
    loginEmail: 'ईमेल पता',
    loginPass: 'पासवर्ड',
    loginBtn: 'अभी लॉगिन करें',
    loginFooter: 'खाता नहीं है?',
    loginCreate: 'खाता बनाएँ',
    brandSub: 'आपका संपूर्ण कृषि समाधान',
    brandFeat1: 'वास्तविक समय मौसम',
    brandFeat2: 'फसल की सिफारिशें',
    brandFeat3: 'मंडी भाव',
    brandFeat4: 'कृषि सामग्री',

    regTitle: 'खाता बनाएँ 🌱',
    regSub: 'हजारों किसानों के साथ स्मार्ट खेती शुरू करें',
    regName: 'पूरा नाम',
    regPhone: 'मोबाइल नंबर',
    regRegion: 'आपका क्षेत्र',
    regBtn: 'खाता बनाएँ',
    regFooter: 'पहले से ही खाता है?',
    regLogin: 'यहाँ लॉगिन करें',
    regBrandTitle: 'Agri 360 से जुड़ें',
    regBrandSub: 'आज ही अपनी स्मार्ट खेती की यात्रा शुरू करें',
    regBrandFeat1: 'हमेशा मुफ्त',
    regBrandFeat2: 'वास्तविक समय डेटा',
    regBrandFeat3: 'विशेषज्ञ मार्गदर्शन',
    regBrandFeat4: 'त्वरित सेटअप',

    // Navbar
    navDashboard: 'डैशबोर्ड',
    navWeather: 'मौसम',
    navCrops: 'फसलें',
    navPrices: 'मंडी भाव',
    navDisease: 'रोग पहचान',
    navVoice: '🎙️ आवाज़',
    navOrder: 'ऑर्डर',
    navMyOrders: 'मेरे ऑर्डर्स',
    navAdmin: 'एडमिन',
    navLogout: 'लॉग आउट',

    // Dashboard
    dashGreeting: 'स्वागत है, ',
    dashSubtitle: 'आपका कृषि सहायक आपकी उंगलियों पर',
    dashAccountType: 'खाते का प्रकार',
    dashRegion: 'क्षेत्र',
    dashStatus: 'स्थिति',
    dashActive: 'सक्रिय',
    dashNotSet: 'निर्धारित नहीं',

    // Dashboard Features
    featWeatherTitle: 'मौसम की जानकारी',
    featWeatherDesc: 'अपने क्षेत्र के वास्तविक समय के मौसम की जांच करें',
    featCropsTitle: 'फसल की सिफारिशें',
    featCropsDesc: 'मिट्टी और मौसम के आधार पर व्यक्तिगत फसल सुझाव प्राप्त करें',
    featPricesTitle: 'मंडी भाव',
    featPricesDesc: 'कृषि उत्पादों के दैनिक मंडी भाव और रुझान देखें',
    featDiseaseTitle: 'फसल रोग पहचान',
    featDiseaseDesc: 'फसलों के रोगों का पता लगाने और उपचार पाने के लिए पत्ती को स्कैन करें',
    featOrderTitle: 'उर्वरक और बीज खरीदें',
    featOrderDesc: 'प्रीमियम बीज, जैविक उर्वरक और कीटनाशकों का ऑर्डर दें',

    // Weather Page
    weatherTitle: '🌤️ वास्तविक समय मौसम पूर्वानुमान',
    weatherSubtitle: 'मौसम की स्थिति और स्मार्ट कृषि सलाह के साथ हमेशा अपडेट रहें',
    weatherPlaceholder: 'अपने शहर का नाम दर्ज करें...',
    weatherSearchBtn: 'पूर्वानुमान प्राप्त करें',
    weatherAdvisory: '💡 स्मार्ट कृषि सलाह',
    weatherTemp: 'तापमान',
    weatherHumidity: 'आर्द्रता',
    weatherWind: 'हवा की गति',
    weatherCondition: 'मौसम की स्थिति',

    // Crops Page
    cropsTitle: '🌱 फसल सिफारिश प्रणाली',
    cropsSubtitle: 'अपनी मिट्टी और मौसम के लिए सबसे अच्छी फसल और उर्वरक खोजें',
    cropsN: 'नाइट्रोजन (N) - मिट्टी का पोषक तत्व',
    cropsP: 'फास्फोरस (P) - मिट्टी का पोषक तत्व',
    cropsK: 'पोटेशियम (K) - मिट्टी का पोषक तत्व',
    cropsPh: 'मिट्टी का पीएच (pH) स्तर',
    cropsRain: 'औसत वर्षा (mm)',
    cropsCity: 'शहर / क्षेत्र',
    cropsRecommendBtn: '🌾 सिफारिशें प्राप्त करें',
    cropsResultTitle: '⚡ अनुशंसित फसल और उर्वरक',
    cropsBestCrop: 'सर्वोत्तम अनुशंसित फसल',
    cropsFertilizer: 'अनुशंसित उर्वरक',

    // Prices Page
    pricesTitle: '💰 कृषि मंडी भाव दैनिक',
    pricesSubtitle: 'विभिन्न बाजारों में दैनिक कृषि वस्तुओं की कीमतें जांचें',
    priceColCommodity: 'फसल / उत्पाद',
    priceColMarket: 'मंडी / बाजार',
    priceColPrice: 'कीमत (प्रति क्विंटल)',
    priceColTrend: 'बदलाव का रुझान',
    priceUp: 'तेज़ी',
    priceDown: 'मंदी',

    // Disease Page
    diseaseTitle: '🔬 पत्ती रोग पहचान AI',
    diseaseSubtitle: 'फसल रोगों की पहचान करने और उपचार पाने के लिए पत्ती की फोटो अपलोड करें',
    diseaseUploadBox: '📸 विश्लेषण के लिए पत्ती की फोटो यहां क्लिक करें या खींचें',
    diseaseSupported: 'समर्थित प्रारूप: JPG, PNG',
    diseaseAnalyzeBtn: '🔬 AI विश्लेषण शुरू करें',
    diseaseReportTitle: '📋 AI विश्लेषण रिपोर्ट',
    diseaseDetected: 'पाया गया रोग',
    diseaseTreatment: 'जैविक उपचार',
    diseaseChemical: 'रासायनिक उपचार',
    diseaseDuration: 'उपचार की अवधि',

    // Order Page
    orderTitle: '🛒 कृषि सामग्री ऑर्डर करें',
    orderSubtitle: 'प्रीमियम बीज, जैविक खाद और जैविक कीटनाशक सीधे अपने घर मंगाएं',
    orderSelectCat: 'सामग्री श्रेणी चुनें',
    orderFertilizer: 'जैविक या रासायनिक खाद',
    orderSeeds: 'प्रीमियम बीज',
    orderPesticides: 'जैविक कीटनाशक',
    orderInputName: 'सामग्री का नाम / ब्रांड',
    orderQty: 'मात्रा (किलोग्राम / लीटर)',
    orderAddress: 'वितरण का पता',
    orderPhone: 'संपर्क नंबर',
    orderSubmitBtn: '🚚 अभी ऑर्डर करें',

    // My Orders Page
    myOrdersTitle: '📦 मेरे दिए गए ऑर्डर्स',
    myOrdersSubtitle: 'अपने ऑर्डर्स की डिलीवरी स्थिति और इतिहास को ट्रैक करें',
    myOrdersEmpty: 'अभी तक कोई ऑर्डर नहीं दिया गया',
    myOrdersBtn: 'अभी ऑर्डर करें',
    myOrderNo: 'ऑर्डर संख्या',
    myOrderDate: 'ऑर्डर की तिथि',
    myOrderStatus: 'स्थिति'
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem('agri360-lang') || 'en';
  });

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('agri360-lang', lang);
  };

  const t = (key) => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
