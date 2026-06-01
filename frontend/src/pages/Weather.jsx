import React, { useState } from 'react';
import { weatherAPI } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const Weather = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t, language } = useLanguage();

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await weatherAPI.getWeather(city);
      setWeather(response.data);
      setError('');
    } catch (err) {
      setError(language === 'kn' ? 'ಹವಾಮಾನ ಡೇಟಾ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಬೇರೆ ನಗರ ಪ್ರಯತ್ನಿಸಿ.' : language === 'hi' ? 'मौसम डेटा प्राप्त करने में विफल। कृपया दूसरा शहर आज़माएं।' : 'Failed to fetch weather data. Please try another city.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const getWeatherIcon = (description) => {
    const desc = description.toLowerCase();
    if (desc.includes('clear') || desc.includes('sunny')) return '☀️';
    if (desc.includes('cloud')) return '☁️';
    if (desc.includes('rain')) return '🌧️';
    if (desc.includes('storm') || desc.includes('thunder')) return '⛈️';
    if (desc.includes('snow')) return '❄️';
    if (desc.includes('mist') || desc.includes('fog')) return '🌫️';
    return '🌤️';
  };

  const getFarmingAlerts = (weatherData) => {
    const alerts = [];
    const temp = weatherData.main.temp;
    const humidity = weatherData.main.humidity;
    const desc = weatherData.weather[0].description.toLowerCase();
    const windSpeed = weatherData.wind.speed;

    if (desc.includes('rain') || desc.includes('storm')) {
      alerts.push({
        type: 'danger',
        title: language === 'kn' ? 'ಭಾರೀ ಮಳೆ ಮುನ್ನೆಚ್ಚರಿಕೆ' : language === 'hi' ? 'भारी बारिश की चेतावनी' : 'Heavy Rain Warning',
        desc: language === 'kn' ? 'ಇಂದು ರಸಗೊಬ್ಬರಗಳನ್ನು ಹಾಕಬೇಡಿ ಮತ್ತು ಜಮೀನಿನಲ್ಲಿ ಸರಿಯಾದ ನೀರು ಹರಿವಿನ ವ್ಯವಸ್ಥೆ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.' : language === 'hi' ? 'आज उर्वरक डालने से बचें और खेतों में जल निकासी सुनिश्चित करें।' : 'Avoid applying fertilizers today and ensure proper field drainage.',
        icon: '⚠️'
      });
    }
    if (humidity > 75 && temp > 25) {
      alerts.push({
        type: 'warning',
        title: language === 'kn' ? 'ಕೀಟ ಬಾಧೆ ಎಚ್ಚರಿಕೆ' : language === 'hi' ? 'कीट जोखिम अलर्ट' : 'Pest Risk Alert',
        desc: language === 'kn' ? 'ಹೆಚ್ಚಿನ ಆರ್ದ್ರತೆ ಮತ್ತು ಬೆಚ್ಚಗಿನ ತಾಪಮಾನವು ಕೀಟಗಳಿಗೆ ಸೂಕ್ತವಾಗಿದೆ. ಬೆಳೆಗಳನ್ನು ಹತ್ತಿರದಿಂದ ಮೇಲ್ವಿಚಾರಣೆ ಮಾಡಿ.' : language === 'hi' ? 'उच्च आर्द्रता और गर्म तापमान कीटों के लिए आदर्श स्थिति बनाते हैं। फसलों की बारीकी से निगरानी करें।' : 'High humidity and warm temperatures create ideal conditions for pests. Monitor crops closely.',
        icon: '🐛'
      });
    }
    if (temp > 35 && humidity < 40) {
      alerts.push({
        type: 'warning',
        title: language === 'kn' ? 'ಬರ ಪರಿಸ್ಥಿತಿ ಎಚ್ಚರಿಕೆ' : language === 'hi' ? 'सूखे की चेतावनी' : 'Drought Warning',
        desc: language === 'kn' ? 'ಬೆಳೆಗಳ ತಾಪಮಾನ ಒತ್ತಡ ತಡೆಯಲು ನೀರಾವರಿ ಆವರ್ತನವನ್ನು ಹೆಚ್ಚಿಸಿ.' : language === 'hi' ? 'फसलों के हीट स्ट्रेस को रोकने के लिए सिंचाई की आवृत्ति बढ़ाएं।' : 'Increase irrigation frequency to prevent crop heat stress.',
        icon: '🔥'
      });
    }
    if (windSpeed > 10) {
      alerts.push({
        type: 'info',
        title: language === 'kn' ? 'ಭಾರೀ ಗಾಳಿ ಬೀಸುವಿಕೆ ಎಚ್ಚರಿಕೆ' : language === 'hi' ? 'तेज हवा का अलर्ट' : 'High Wind Alert',
        desc: language === 'kn' ? 'ಬಲವಾದ ಗಾಳಿ ಪತ್ತೆಯಾಗಿದೆ. ಕೀಟನಾಶಕಗಳ ಸಿಂಪಡಣೆಯನ್ನು ತಪ್ಪಿಸಿ.' : language === 'hi' ? 'तेज हवाओं का पता चला। कीटनाशक छिड़काव से बचें क्योंकि यह बह जाएगा।' : 'Strong winds detected. Avoid pesticide spraying as it will drift.',
        icon: '💨'
      });
    }
    if (alerts.length === 0) {
      alerts.push({
        type: 'success',
        title: language === 'kn' ? 'ಅನುಕೂಲಕರ ಪರಿಸ್ಥಿತಿಗಳು' : language === 'hi' ? 'अनुकूल परिस्थितियाँ' : 'Favorable Conditions',
        desc: language === 'kn' ? 'ಇಂದು ಬಹುತೇಕ ಕೃಷಿ ಚಟುವಟಿಕೆಗಳಿಗೆ ಹವಾಮಾನವು ಅತ್ಯುತ್ತಮವಾಗಿದೆ.' : language === 'hi' ? 'आज अधिकांश कृषि गतिविधियों के लिए मौसम अनुकूल है।' : 'Weather is optimal for most farming activities today.',
        icon: '✅'
      });
    }
    return alerts;
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>{t('weatherTitle')}</h2>
        <p>{t('weatherSubtitle')}</p>
      </div>

      <div className="weather-search-card">
        <form onSubmit={handleSearch}>
          <div className="search-box">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder={t('weatherPlaceholder')}
              className="weather-input"
              required
            />
            <button type="submit" className="weather-search-btn" disabled={loading}>
              {loading ? '⏳ ...' : t('weatherSearchBtn')}
            </button>
          </div>
        </form>
      </div>

      {error && <div className="error-message">{error}</div>}

      {weather && !loading && (
        <div className="weather-result">
          <div className="weather-main-card">
            <div className="weather-icon-big">
              {getWeatherIcon(weather.weather[0].description)}
            </div>
            <div className="weather-main-info">
              <h1 className="weather-city">{weather.name}</h1>
              <p className="weather-condition">{weather.weather[0].description}</p>
              <div className="weather-temp">{Math.round(weather.main.temp)}°C</div>
            </div>
          </div>

          <div className="weather-details-grid" style={{ marginBottom: '30px' }}>
            <div className="weather-detail-card">
              <div className="detail-icon">🌡️</div>
              <div className="detail-info">
                <h4>{t('weatherTemp')}</h4>
                <p>{Math.round(weather.main.temp)}°C</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">💧</div>
              <div className="detail-info">
                <h4>{t('weatherHumidity')}</h4>
                <p>{weather.main.humidity}%</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">💨</div>
              <div className="detail-info">
                <h4>{t('weatherWind')}</h4>
                <p>{weather.wind.speed} m/s</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">📉</div>
              <div className="detail-info">
                <h4>{t('weatherCondition')}</h4>
                <p>{weather.weather[0].main}</p>
              </div>
            </div>
          </div>

          <div className="card" style={{ marginTop: '20px' }}>
            <h3>{t('weatherAdvisory')}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {getFarmingAlerts(weather).map((alert, idx) => (
                <div key={idx} style={{ 
                  display: 'flex', gap: '15px', alignItems: 'center', padding: '15px', borderRadius: '8px',
                  backgroundColor: alert.type === 'danger' ? '#fde8e8' : alert.type === 'warning' ? '#fdf6b2' : alert.type === 'info' ? '#e1effe' : '#def7ec',
                  border: `1px solid ${alert.type === 'danger' ? '#f98080' : alert.type === 'warning' ? '#e3a008' : alert.type === 'info' ? '#76a9fa' : '#31c48d'}`
                }}>
                  <span style={{ fontSize: '24px' }}>{alert.icon}</span>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', color: '#111928' }}>{alert.title}</h4>
                    <p style={{ margin: 0, fontSize: '14px', color: '#4b5563' }}>{alert.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Weather;
