import React, { useState } from 'react';
import { cropAPI } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const Crops = () => {
  const [formData, setFormData] = useState({ soilType: '', cropType: '', weather: '', disease: 'None' });
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const { t, language } = useLanguage();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getFertilizerSuggestions = (data) => {
    const { cropType, soilType, weather, disease } = data;
    
    // Translated fertilizer response logic
    let organic = { 
      name: language === 'kn' ? 'ಕಾಂಪೋಸ್ಟ್ ಮತ್ತು ಬೇವಿನ ಹಿಂಡಿ' : language === 'hi' ? 'कम्पोस्ट और नीम की खली' : 'Compost & Neem Cake', 
      quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 2 ಟನ್' : language === 'hi' ? '2 टन प्रति एकड़' : '2 tons/acre', 
      timing: language === 'kn' ? 'ಬಿತ್ತನೆಗೆ ಮುಂಚಿತವಾಗಿ ಮೂಲ ಅಪ್ಲಿಕೇಶನ್' : language === 'hi' ? 'बुवाई से पहले आधार प्रयोग' : 'Base application before sowing' 
    };
    
    let chemical = { 
      name: 'NPK 10:26:26', 
      quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 50 ಕೆಜಿ' : language === 'hi' ? '50 किलो प्रति एकड़' : '50 kg/acre', 
      timing: language === 'kn' ? 'ಬಿತ್ತನೆ ಸಮಯದಲ್ಲಿ' : language === 'hi' ? 'बुवाई के समय' : 'At the time of sowing' 
    };

    if (cropType === 'Rice') {
      organic = { 
        name: language === 'kn' ? 'ಹಸಿರು ಗೊಬ್ಬರ ಮತ್ತು ಅಜೊಲ್ಲಾ' : language === 'hi' ? 'हरी खाद और अजोला' : 'Green Manure & Azolla', 
        quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 5 ಟನ್' : language === 'hi' ? '5 टन प्रति एकड़' : '5 tons/acre', 
        timing: language === 'kn' ? 'ನಾಟಿ ಮಾಡಲು 2 ವಾರಗಳ ಮೊದಲು ಸೇರಿಸಿ' : language === 'hi' ? 'रोपणी से 2 सप्ताह पहले मिलाएं' : 'Incorporate 2 weeks before transplanting' 
      };
      chemical = { 
        name: language === 'kn' ? 'ಯೂರಿಯಾ (ಸಾರಜನಕ)' : language === 'hi' ? 'यूरिया (नाइट्रोजन)' : 'Urea (Nitrogen)', 
        quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 30 ಕೆಜಿ' : language === 'hi' ? '30 किलो प्रति एकड़' : '30 kg/acre', 
        timing: language === 'kn' ? 'ಸಕ್ರಿಯ ಟಿಲ್ಲರಿಂಗ್ ಹಂತದಲ್ಲಿ ಟಾಪ್ ಡ್ರೆಸ್ಸಿಂಗ್' : language === 'hi' ? 'सक्रिय कल्ले निकलने की अवस्था में टॉप ड्रेसिंग' : 'Top dressing at active tillering stage' 
      };
    } else if (cropType === 'Wheat') {
      organic = { 
        name: language === 'kn' ? 'ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ' : language === 'hi' ? 'गोबर की खाद' : 'Farm Yard Manure', 
        quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 4 ಟನ್' : language === 'hi' ? '4 टन प्रति एकड़' : '4 tons/acre', 
        timing: language === 'kn' ? 'ಭೂಮಿ ಸಿದ್ಧಪಡಿಸುವ ಸಮಯದಲ್ಲಿ' : language === 'hi' ? 'भूमि की तैयारी के दौरान' : 'During land preparation' 
      };
      chemical = { 
        name: 'DAP', 
        quantity: language === 'kn' ? 'ಪ್ರತಿ ಎಕರೆಗೆ 60 ಕೆಜಿ' : language === 'hi' ? '60 किलो प्रति एकड़' : '60 kg/acre', 
        timing: language === 'kn' ? 'ಬಿತ್ತನೆ ಮಾಡುವಾಗ ಬೇಸಲ್ ಡೋಸ್' : language === 'hi' ? 'बुवाई के समय बेसल खुराक' : 'Basal dose at sowing' 
      };
    }

    if (soilType === 'sandy') {
      organic.quantity = language === 'kn' ? 'ನೀರು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವಿಕೆಯನ್ನು ಸುಧಾರಿಸಲು 20% ಹೆಚ್ಚಿಸಿ' : language === 'hi' ? 'जल धारण क्षमता बढ़ाने के लिए 20% बढ़ाएं' : 'Increase by 20% to improve water retention';
      chemical.timing += language === 'kn' ? ' (ಸಣ್ಣ ಪ್ರಮಾಣಗಳಲ್ಲಿ ವಿಭಜಿಸಿ)' : language === 'hi' ? ' (छोटे खुराक में विभाजित करें)' : ' (Split into smaller doses)';
    }

    if (weather === 'heavy_rain') {
      chemical.timing = language === 'kn' ? 'ಕೊಚ್ಚಿ ಹೋಗುವುದನ್ನು ತಡೆಯಲು ಮಳೆ ನಿಲ್ಲುವವರೆಗೆ ಅನ್ವಯಿಸುವುದನ್ನು ವಿಳಂಬಗೊಳಿಸಿ' : language === 'hi' ? 'बहाव को रोकने के लिए बारिश रुकने तक प्रयोग टालें' : 'Delay application until rain stops to prevent leaching';
    }

    if (disease !== 'None') {
      organic.name += ' + Pseudomonas fluorescence';
      chemical.name += language === 'kn' ? ` + ${disease} ಗೆ ನಿರ್ದಿಷ್ಟ ಶಿಲೀಂಧ್ರನಾಶಕ` : language === 'hi' ? ` + ${disease} के लिए विशिष्ट कवकनाशी` : ` + Specific Fungicide for ${disease}`;
    }

    return { organic, chemical };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const suggestions = getFertilizerSuggestions(formData);
      setRecommendations(suggestions);
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>{t('cropsTitle')}</h2>
        <p>{t('cropsSubtitle')}</p>
      </div>

      <div className="crop-form-card">
        <form onSubmit={handleSubmit}>
          <div className="crop-input-grid">
            <div className="crop-input-group">
              <label>🌾 {language === 'kn' ? 'ಬೆಳೆಯ ಪ್ರಕಾರ' : language === 'hi' ? 'फसल का प्रकार' : 'Crop Type'}</label>
              <select name="cropType" value={formData.cropType} onChange={handleChange} required>
                <option value="">{language === 'kn' ? 'ಬೆಳೆಯನ್ನು ಆರಿಸಿ' : language === 'hi' ? 'फसल चुनें' : 'Select Crop'}</option>
                <option value="Rice">{language === 'kn' ? 'ಭತ್ತ (Rice)' : language === 'hi' ? 'धान (Rice)' : 'Rice'}</option>
                <option value="Wheat">{language === 'kn' ? 'ಗೋಧಿ (Wheat)' : language === 'hi' ? 'गेहूं (Wheat)' : 'Wheat'}</option>
                <option value="Tomato">{language === 'kn' ? 'ಟೊಮೆಟೊ (Tomato)' : language === 'hi' ? 'टमाटर (Tomato)' : 'Tomato'}</option>
                <option value="Cotton">{language === 'kn' ? 'ಹತ್ತಿ (Cotton)' : language === 'hi' ? 'कपास (Cotton)' : 'Cotton'}</option>
              </select>
            </div>

            <div className="crop-input-group">
              <label>🌍 {language === 'kn' ? 'ಮಣ್ಣಿನ ಪ್ರಕಾರ' : language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}</label>
              <select name="soilType" value={formData.soilType} onChange={handleChange} required>
                <option value="">{language === 'kn' ? 'ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆರಿಸಿ' : language === 'hi' ? 'मिट्टी का प्रकार चुनें' : 'Select Soil Type'}</option>
                <option value="clay">{language === 'kn' ? 'ಜೇಡಿ ಮಣ್ಣು' : language === 'hi' ? 'चिकनी मिट्टी (Clay)' : 'Clay Soil'}</option>
                <option value="loamy">{language === 'kn' ? 'ರೇಷ್ಮೆ ಮಿಶ್ರಿತ ಮಣ್ಣು' : language === 'hi' ? 'दोमट मिट्टी (Loamy)' : 'Loamy Soil'}</option>
                <option value="sandy">{language === 'kn' ? 'ಮರಳು ಮಿಶ್ರಿತ ಮಣ್ಣು' : language === 'hi' ? 'बलुई मिट्टी (Sandy)' : 'Sandy Soil'}</option>
              </select>
            </div>

            <div className="crop-input-group">
              <label>🌤️ {language === 'kn' ? 'ಪ್ರಸ್ತುತ ಹವಾಮಾನ' : language === 'hi' ? 'वर्तमान मौसम' : 'Current Weather'}</label>
              <select name="weather" value={formData.weather} onChange={handleChange} required>
                <option value="">{language === 'kn' ? 'ಹವಾಮಾನವನ್ನು ಆರಿಸಿ' : language === 'hi' ? 'मौसम चुनें' : 'Select Weather'}</option>
                <option value="clear">{language === 'kn' ? 'ಸ್ವಚ್ಛ / ಬಿಸಿಲು' : language === 'hi' ? 'साफ़ / धूप' : 'Clear / Sunny'}</option>
                <option value="cloudy">{language === 'kn' ? 'ಮೋಡ ಕವಿದ ವಾತಾವರಣ' : language === 'hi' ? 'बादल छाए रहना' : 'Cloudy'}</option>
                <option value="light_rain">{language === 'kn' ? 'ಹಗುರವಾದ ಮಳೆ' : language === 'hi' ? 'हल्की बारिश' : 'Light Rain'}</option>
                <option value="heavy_rain">{language === 'kn' ? 'ಭಾರೀ ಮಳೆ' : language === 'hi' ? 'भारी बारिश' : 'Heavy Rain'}</option>
              </select>
            </div>

            <div className="crop-input-group">
              <label>🦠 {language === 'kn' ? 'ಪತ್ತೆಯಾದ ರೋಗ (ಐಚ್ಛಿಕ)' : language === 'hi' ? 'पाया गया रोग (वैकल्पिक)' : 'Disease Detected (Optional)'}</label>
              <select name="disease" value={formData.disease} onChange={handleChange}>
                <option value="None">{language === 'kn' ? 'ಯಾವುದೂ ಇಲ್ಲ (ಆರೋಗ್ಯಕರ)' : language === 'hi' ? 'कोई नहीं (स्वस्थ)' : 'None (Healthy)'}</option>
                <option value="Blight">{language === 'kn' ? 'ಲೀಫ್ ಬ್ಲೈಟ್ ರೋಗ' : language === 'hi' ? 'लीफ ब्लाइट' : 'Leaf Blight'}</option>
                <option value="Mildew">{language === 'kn' ? 'ಪೌಡರ್ ಮಿಲ್ಡ್ಯೂ ರೋಗ' : language === 'hi' ? 'पाउडरी मिल्ड्यू' : 'Powdery Mildew'}</option>
              </select>
            </div>
          </div>

          <button type="submit" className="crop-submit-btn" disabled={loading}>
            {loading ? '⏳ ...' : t('cropsRecommendBtn')}
          </button>
        </form>
      </div>

      {recommendations && !loading && (
        <div className="crop-results">
          <h3 className="results-title">✨ {language === 'kn' ? `${formData.cropType} ಗೆ ಶಿಫಾರಸು ಮಾಡಿದ ರಸಗೊಬ್ಬರಗಳು` : language === 'hi' ? `${formData.cropType} के लिए अनुशंसित उर्वरक` : `Recommended Fertilizers for ${formData.cropType}`}</h3>
          
          <div className="crop-cards-grid">
            {/* Organic Card */}
            <div className="crop-card" style={{ borderTop: '4px solid #10b981' }}>
              <div className="crop-icon-large">🌿</div>
              <h4 className="crop-name">{language === 'kn' ? 'ಸಾವಯವ ವಿಧಾನ' : language === 'hi' ? 'जैविक दृष्टिकोण' : 'Organic Approach'}</h4>
              <p className="crop-subtitle" style={{ marginTop: '10px', fontSize: '15px' }}>
                <strong>{language === 'kn' ? 'ಗೊಬ್ಬರ:' : language === 'hi' ? 'उर्वरक:' : 'Fertilizer:'}</strong> {recommendations.organic.name}
              </p>
              <p className="crop-subtitle" style={{ margin: '5px 0', fontSize: '15px' }}>
                <strong>{language === 'kn' ? 'ಪ್ರಮಾಣ:' : language === 'hi' ? 'मात्रा:' : 'Quantity:'}</strong> {recommendations.organic.quantity}
              </p>
              <p className="crop-subtitle" style={{ fontSize: '15px', color: '#059669' }}>
                <strong>{language === 'kn' ? 'ಸಮಯ:' : language === 'hi' ? 'समय:' : 'Timing:'}</strong> {recommendations.organic.timing}
              </p>
            </div>

            {/* Chemical Card */}
            <div className="crop-card" style={{ borderTop: '4px solid #3b82f6' }}>
              <div className="crop-icon-large">🧪</div>
              <h4 className="crop-name">{language === 'kn' ? 'ಸಾಂಪ್ರದಾಯಿಕ ರಾಸಾಯನಿಕ ವಿಧಾನ' : language === 'hi' ? 'पारंपरिक रासायनिक दृष्टिकोण' : 'Conventional Approach'}</h4>
              <p className="crop-subtitle" style={{ marginTop: '10px', fontSize: '15px' }}>
                <strong>{language === 'kn' ? 'ಗೊಬ್ಬರ:' : language === 'hi' ? 'उर्वरक:' : 'Fertilizer:'}</strong> {recommendations.chemical.name}
              </p>
              <p className="crop-subtitle" style={{ margin: '5px 0', fontSize: '15px' }}>
                <strong>{language === 'kn' ? 'ಪ್ರಮಾಣ:' : language === 'hi' ? 'मात्रा:' : 'Quantity:'}</strong> {recommendations.chemical.quantity}
              </p>
              <p className="crop-subtitle" style={{ fontSize: '15px', color: '#2563eb' }}>
                <strong>{language === 'kn' ? 'ಸಮಯ:' : language === 'hi' ? 'समय:' : 'Timing:'}</strong> {recommendations.chemical.timing}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Crops;
