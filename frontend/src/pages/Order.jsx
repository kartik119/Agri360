import React, { useState } from 'react';
import { orderAPI } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const Order = () => {
  const [formData, setFormData] = useState({
    productType: '',
    productName: '',
    quantity: '',
    contactNumber: '',
    customerEmail: '',
    address: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t, language } = useLanguage();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleProductTypeChange = (type) => {
    setFormData({ ...formData, productType: type });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.productType) {
      setError(language === 'kn' ? 'ದಯವಿಟ್ಟು ಉತ್ಪನ್ನದ ವಿಭಾಗವನ್ನು ಆರಿಸಿ' : language === 'hi' ? 'कृपया उत्पाद का प्रकार चुनें' : 'Please select a product type');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const response = await orderAPI.createOrder(formData);
      
      const successMsg = language === 'kn' 
        ? '✅ ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ! ನಾವು ಶೀಘ್ರದಲ್ಲೇ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತೇವೆ.'
        : language === 'hi'
        ? '✅ ऑर्डर सफलतापूर्वक दिया गया! हम जल्द ही आपसे संपर्क करेंगे।'
        : response.data.msg || '✅ Order placed successfully! We will contact you soon.';
      
      setSuccess(successMsg);
      
      // WhatsApp Auto-Formatting
      const cleanPhone = formData.contactNumber.replace(/\D/g, '');
      const waNumber = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
      
      const waMessage = language === 'kn'
        ? `*Agri360 ಆರ್ಡರ್ ದೃಢೀಕರಣ* 🌿\n\nನಮಸ್ಕಾರ! ನಿಮ್ಮ ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ.\n\n*ಉತ್ಪನ್ನ:* ${formData.productName}\n*ಪ್ರಮಾಣ:* ${formData.quantity}\n*ಮೂಲ ಅಂದಾಜು:* ₹${parseInt(formData.quantity) * 50}\n*ತಲುಪಿಸುವ ವಿಳಾಸ:* ${formData.address}\n\nAgri360 ಆಯ್ಕೆ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು!`
        : language === 'hi'
        ? `*Agri360 ऑर्डर पुष्टि* 🌿\n\nनमस्ते! आपका ऑर्डर सफलतापूर्वक दिया गया है।\n\n*उत्पाद:* ${formData.productName}\n*मात्रा:* ${formData.quantity}\n*अनुमानित राशि:* ₹${parseInt(formData.quantity) * 50}\n*वितरण का पता:* ${formData.address}\n\nAgri360 चुनने के लिए धन्यवाद!`
        : `*Agri360 Order Confirmation* 🌿\n\nHi! Your order has been placed successfully.\n\n*Product:* ${formData.productName}\n*Quantity:* ${formData.quantity} units\n*Total Estimate:* ₹${parseInt(formData.quantity) * 50}\n*Delivery Address:* ${formData.address}\n\nThank you for choosing Agri360!`;

      const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;
      
      setFormData(prev => ({ ...prev, whatsappLink: waLink }));

      setFormData({
        productType: '',
        productName: '',
        quantity: '',
        contactNumber: '',
        customerEmail: '',
        address: '',
        whatsappLink: waLink
      });

      setTimeout(() => {
        setSuccess('');
        setFormData(prev => ({ ...prev, whatsappLink: '' }));
      }, 10000);
      
    } catch (err) {
      const errorMsg = err.response?.data?.msg || (language === 'kn' ? '❌ ಆರ್ಡರ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : language === 'hi' ? '❌ ऑर्डर देने में विफल। कृपया पुन: प्रयास करें।' : '❌ Failed to place order. Please try again.');
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const productIcons = {
    fertilizer: '🌱',
    pesticide: '🐛',
    seeds: '🌾',
    equipment: '🚜'
  };

  const getProductTypeName = (type) => {
    if (language === 'kn') {
      if (type === 'fertilizer') return 'ಗೊಬ್ಬರ (Fertilizer)';
      if (type === 'pesticide') return 'ಕೀಟನಾಶಕ (Pesticide)';
      if (type === 'seeds') return 'ಬೀಜಗಳು (Seeds)';
      if (type === 'equipment') return 'ಉಪಕರಣಗಳು (Equipment)';
    } else if (language === 'hi') {
      if (type === 'fertilizer') return 'उर्वरक (Fertilizer)';
      if (type === 'pesticide') return 'कीटनाशक (Pesticide)';
      if (type === 'seeds') return 'बीज (Seeds)';
      if (type === 'equipment') return 'उपकरण (Equipment)';
    }
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>{t('orderTitle')}</h2>
        <p>{t('orderSubtitle')}</p>
      </div>

      <div className="order-form-card">
        {success && (
          <div className="success-message-big" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
            <div>{success}</div>
            {formData.whatsappLink && (
              <a 
                href={formData.whatsappLink} 
                target="_blank" 
                rel="noreferrer"
                style={{ 
                  background: '#25D366', 
                  color: 'white', 
                  padding: '10px 20px', 
                  borderRadius: '5px', 
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                📱 {language === 'kn' ? 'ವಾಟ್ಸಾಪ್ ಮೂಲಕ ದೃಢೀಕರಣ ಕಳುಹಿಸಿ' : language === 'hi' ? 'व्हाट्सएप के माध्यम से पुष्टि भेजें' : 'Send Confirmation via WhatsApp'}
              </a>
            )}
          </div>
        )}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Product Type Selection */}
          <div className="form-section-title" style={{ marginBottom: '15px', color: '#2d7a3e', borderBottom: '2px solid #f0f0f0', paddingBottom: '5px' }}>
            <h4>1️⃣ {language === 'kn' ? 'ಉತ್ಪನ್ನದ ವಿಭಾಗವನ್ನು ಆರಿಸಿ *' : language === 'hi' ? 'उत्पाद श्रेणी का चयन करें *' : 'Select Product Type *'}</h4>
          </div>
          <div className="order-type-grid">
            {Object.entries(productIcons).map(([type, icon]) => (
              <div
                key={type}
                className={`order-type-card ${formData.productType === type ? 'selected' : ''}`}
                onClick={() => handleProductTypeChange(type)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleProductTypeChange(type);
                  }
                }}
              >
                <div className="type-icon">{icon}</div>
                <div className="type-name">{getProductTypeName(type)}</div>
                <input
                  type="radio"
                  name="productType"
                  value={type}
                  checked={formData.productType === type}
                  onChange={() => handleProductTypeChange(type)}
                  style={{ display: 'none' }}
                />
              </div>
            ))}
          </div>

          {/* Product Details */}
          <div className="form-section-title" style={{ margin: '25px 0 15px 0', color: '#2d7a3e', borderBottom: '2px solid #f0f0f0', paddingBottom: '5px' }}>
            <h4>2️⃣ {language === 'kn' ? 'ಉತ್ಪನ್ನದ ವಿವರಗಳು *' : language === 'hi' ? 'उत्पाद विवरण *' : 'Product Details *'}</h4>
          </div>
          <div className="order-input-group">
            <label>📦 {language === 'kn' ? 'ಉತ್ಪನ್ನದ ಹೆಸರು *' : language === 'hi' ? 'उत्पाद का नाम *' : 'Product Name *'}</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder={language === 'kn' ? 'ಉದಾ: ಯೂರಿಯಾ ಗೊಬ್ಬರ, ಎನ್ಪಿಕೆ 10-26-26' : language === 'hi' ? 'जैसे: यूरिया खाद, एनपीके 10-26-26' : 'e.g., Urea Fertilizer, NPK 10-26-26'}
              required
            />
          </div>

          <div className="order-input-group">
            <label>🔢 {language === 'kn' ? 'ಪ್ರಮಾಣ (ಕೆಜಿ ಅಥವಾ ಪ್ಯಾಕ್ ಸಂಖ್ಯೆಯಲ್ಲಿ) *' : language === 'hi' ? 'मात्रा (किलोग्राम या यूनिट में) *' : 'Quantity (in kg or units) *'}</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder={language === 'kn' ? 'ಪ್ರಮಾಣ ನಮೂದಿಸಿ' : language === 'hi' ? 'मात्रा दर्ज करें' : 'Enter quantity'}
              min="1"
              required
            />
          </div>

          {/* Contact Information */}
          <div className="form-section-title" style={{ margin: '25px 0 15px 0', color: '#2d7a3e', borderBottom: '2px solid #f0f0f0', paddingBottom: '5px' }}>
            <h4>3️⃣ {language === 'kn' ? 'ಸಂಪರ್ಕ ಮತ್ತು ತಲುಪಿಸಬೇಕಾದ ವಿಳಾಸ *' : language === 'hi' ? 'संपर्क और वितरण विवरण *' : 'Contact & Delivery Details *'}</h4>
          </div>
          <div className="order-input-group">
            <label>📱 {language === 'kn' ? 'ಸಂಪರ್ಕ ಸಂಖ್ಯೆ (ಮೊಬೈಲ್) *' : language === 'hi' ? 'संपर्क नंबर *' : 'Contact Number *'}</label>
            <input
              type="tel"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ' : language === 'hi' ? 'अपना फोन नंबर दर्ज करें' : 'Enter your phone number'}
              pattern="[0-9]{10}"
              title="Please enter a valid 10-digit phone number"
              required
            />
          </div>

          <div className="order-input-group">
            <label>📧 {language === 'kn' ? 'ಇಮೇಲ್ ವಿಳಾಸ (ದೃಢೀಕರಣಕ್ಕಾಗಿ) *' : language === 'hi' ? 'ईमेल पता *' : 'Email Address (For Order Confirmation) *'}</label>
            <input
              type="email"
              name="customerEmail"
              value={formData.customerEmail}
              onChange={handleChange}
              placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ' : language === 'hi' ? 'अपना ईमेल पता दर्ज करें' : 'Enter your email address to receive order details'}
              required
            />
          </div>

          <div className="order-input-group">
            <label>📍 {language === 'kn' ? 'ತಲುಪಿಸಬೇಕಾದ ಪೂರ್ಣ ವಿಳಾಸ *' : language === 'hi' ? 'वितरण का पूरा पता *' : 'Delivery Address *'}</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಸಂಪೂರ್ಣ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಹಳ್ಳಿ/ನಗರ, ತಾಲೂಕು, ಜಿಲ್ಲೆ, ಪಿನ್ ಕೋಡ್)' : language === 'hi' ? 'अपना पूरा पता दर्ज करें (गाँव/शहर, जिला, राज्य, पिन कोड)' : 'Enter your complete delivery address including village/city, district, state, PIN code'}
              rows="4"
              required
            />
          </div>

          <button 
            type="submit" 
            className="order-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? '⏳ ...' : t('orderSubmitBtn')}
          </button>
        </form>

        <div className="order-note" style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px', borderLeft: '4px solid #2d7a3e', fontSize: '14px' }}>
          <strong>📝 {language === 'kn' ? 'ಸೂಚನೆ:' : language === 'hi' ? 'नोट:' : 'Note:'}</strong> {language === 'kn' ? 'ಆರ್ಡರ್ ಮಾಡಿದ 24 ಗಂಟೆಗಳ ಒಳಗೆ ನಮ್ಮ ತಂಡವು ದೃಢೀಕರಣಕ್ಕಾಗಿ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತದೆ.' : language === 'hi' ? 'ऑर्डर देने के बाद, हमारी टीम विवरण की पुष्टि के लिए 24 घंटे के भीतर आपसे संपर्क करेगी।' : 'After placing your order, our team will contact you within 24 hours to confirm details and delivery schedule.'}
        </div>
      </div>
    </div>
  );
};

export default Order;
