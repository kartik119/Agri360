import React, { useState, useEffect } from 'react';
import { priceAPI } from '../utils/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useLanguage } from '../context/LanguageContext';

const Prices = () => {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const { t, language } = useLanguage();

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await priceAPI.getPrices();
        if (response && response.data) {
          setPrices(Array.isArray(response.data) ? response.data : []);
        } else {
          setPrices([]);
        }
        setError('');
      } catch (err) {
        setError(language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ಪಡೆಯಲು ವಿಫಲವಾಗಿದೆ' : language === 'hi' ? 'बाजार की कीमतें प्राप्त करने में विफल' : 'Failed to fetch market prices');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrices();
  }, [language]);

  const getCropIcon = (commodity) => {
    if (!commodity) return '🌱';
    const crop = commodity.toLowerCase();
    if (crop.includes('rice') || crop.includes('paddy')) return '🌾';
    if (crop.includes('wheat')) return '🌾';
    if (crop.includes('cotton')) return '🌸';
    if (crop.includes('soyabean')) return '🫘';
    if (crop.includes('maize') || crop.includes('corn')) return '🌽';
    if (crop.includes('potato')) return '🥔';
    if (crop.includes('tomato')) return '🍅';
    if (crop.includes('onion')) return '🧅';
    if (crop.includes('apple')) return '🍎';
    if (crop.includes('banana')) return '🍌';
    if (crop.includes('mango')) return '🥭';
    return '🌱';
  };

  const getTranslatedCommodity = (commodity) => {
    if (!commodity) return '';
    const c = commodity.toLowerCase();
    if (language === 'kn') {
      if (c.includes('rice') || c.includes('paddy')) return 'ಭತ್ತ (Rice)';
      if (c.includes('wheat')) return 'ಗೋಧಿ (Wheat)';
      if (c.includes('cotton')) return 'ಹತ್ತಿ (Cotton)';
      if (c.includes('soyabean')) return 'ಸೋಯಾಬೀನ್ (Soyabean)';
      if (c.includes('maize') || c.includes('corn')) return 'ಮೆಕ್ಕೆಜೋಳ (Maize)';
      if (c.includes('potato')) return 'ಆಲೂಗಡ್ಡೆ (Potato)';
      if (c.includes('tomato')) return 'ಟೊಮೆಟೊ (Tomato)';
      if (c.includes('onion')) return 'ಈರುಳ್ಳಿ (Onion)';
      if (c.includes('apple')) return 'ಸೇಬು (Apple)';
    } else if (language === 'hi') {
      if (c.includes('rice') || c.includes('paddy')) return 'धान (Rice)';
      if (c.includes('wheat')) return 'गेहूं (Wheat)';
      if (c.includes('cotton')) return 'कपास (Cotton)';
      if (c.includes('soyabean')) return 'सोयाबीन (Soyabean)';
      if (c.includes('maize') || c.includes('corn')) return 'मक्का (Maize)';
      if (c.includes('potato')) return 'आलू (Potato)';
      if (c.includes('tomato')) return 'टमाटर (Tomato)';
      if (c.includes('onion')) return 'प्याज (Onion)';
      if (c.includes('apple')) return 'सेब (Apple)';
    }
    return commodity;
  };

  const filteredPrices = prices.filter(item => {
    if (!item) return false;
    const comm = (item.commodity || '').toLowerCase();
    const mark = (item.market || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    return comm.includes(search) || mark.includes(search);
  });

  const chartData = filteredPrices.slice(0, 10).map(item => ({
    name: getTranslatedCommodity(item.commodity || ''),
    price: parseInt(item.modal_price || 0)
  }));

  if (loading) return <div className="loading" style={{ textAlign: 'center', padding: '50px', fontSize: '18px' }}>⏳ {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ಧಾರಣೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ...' : language === 'hi' ? 'बाजार की कीमतें लोड हो रही हैं...' : 'Loading market prices...'}</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h2>{t('pricesTitle')}</h2>
        <p>{t('pricesSubtitle')}</p>
      </div>

      <div className="price-search-card">
        <input 
          type="text" 
          placeholder={language === 'kn' ? 'ಬೆಳೆ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಹುಡುಕಿ...' : language === 'hi' ? 'फसल या बाजार द्वारा खोजें...' : 'Search by crop or market...'} 
          className="price-search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="price-count">
          {language === 'kn' ? `${filteredPrices.length} ಫಲಿತಾಂಶಗಳು` : language === 'hi' ? `${filteredPrices.length} परिणाम` : `Showing ${filteredPrices.length} records`}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card" style={{ marginBottom: '30px' }}>
        <h3>📈 {language === 'kn' ? 'ಬೆಲೆ ಏರಿಳಿತದ ಟ್ರೆಂಡ್‌ಗಳು (ಟಾಪ್ 10)' : language === 'hi' ? 'कीमतों के रुझान (शीर्ष 10)' : 'Price Trends (Top 10)'}</h3>
        <div style={{ height: '300px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="price" stroke="#2d7a3e" strokeWidth={3} dot={{r: 6}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="modern-table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>{language === 'kn' ? 'ಚಿತ್ರ' : language === 'hi' ? 'चित्र' : 'Crop'}</th>
              <th>{language === 'kn' ? 'ಬೆಳೆ' : language === 'hi' ? 'ಸರಕು' : 'Commodity'}</th>
              <th>{language === 'kn' ? 'ರಾಜ್ಯ' : language === 'hi' ? 'राज्य' : 'State'}</th>
              <th>{language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ' : language === 'hi' ? 'ಮಂಡಿ' : 'Market'}</th>
              <th>{language === 'kn' ? 'ಕನಿಷ್ಠ ಬೆಲೆ' : language === 'hi' ? 'न्यूनतम मूल्य' : 'Min Price'}</th>
              <th>{language === 'kn' ? 'ಗರಿಷ್ಠ ಬೆಲೆ' : language === 'hi' ? 'अधिकतम मूल्य' : 'Max Price'}</th>
              <th>{language === 'kn' ? 'ಸರಾಸರಿ ಬೆಲೆ' : language === 'hi' ? 'औसत मूल्य' : 'Modal Price'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredPrices.map((item, index) => {
              if (!item) return null;
              return (
                <tr key={index}>
                  <td className="icon-cell">{getCropIcon(item.commodity || '')}</td>
                  <td className="crop-name-cell">{getTranslatedCommodity(item.commodity || '')}</td>
                  <td>{item.state || ''}</td>
                  <td>{item.market || ''}</td>
                  <td>₹{item.min_price || 0}/q</td>
                  <td>₹{item.max_price || 0}/q</td>
                  <td className="price-cell">₹{item.modal_price || 0}/q</td>
                </tr>
              );
            })}
            {filteredPrices.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>
                  {language === 'kn' ? 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಫಲಿತಾಂಶ ಸಿಗಲಿಲ್ಲ.' : language === 'hi' ? 'आपकी खोज से मेल खाता कोई परिणाम नहीं मिला।' : 'No prices found matching your search.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Prices;
