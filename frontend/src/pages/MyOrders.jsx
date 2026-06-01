import React, { useState, useEffect } from 'react';
import { orderAPI } from '../utils/api';
import { useLanguage } from '../context/LanguageContext';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t, language } = useLanguage();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderAPI.getMyOrders();
      if (response.data && response.data.orders) {
        setOrders(response.data.orders);
      } else {
        setOrders([]);
      }
      setLoading(false);
    } catch (err) {
      setError(language === 'kn' ? 'ಆರ್ಡರ್ ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ' : language === 'hi' ? 'ऑर्डर लोड करने में विफल' : 'Failed to load orders');
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'confirmed': return 'status-confirmed';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const getProductIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'fertilizer': return '🌱';
      case 'pesticide': return '🐛';
      case 'seeds': return '🌾';
      case 'equipment': return '🚜';
      default: return '📦';
    }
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
      if (type === 'equipment') return 'कृषि उपकरण (Equipment)';
    }
    return type.charAt(0).toUpperCase() + type.slice(1);
  };

  const getTranslatedStatus = (status) => {
    const s = status.toLowerCase();
    if (language === 'kn') {
      if (s === 'pending') return 'ಬಾಕಿ ಇದೆ (Pending)';
      if (s === 'confirmed') return 'ದೃಢೀಕರಿಸಲಾಗಿದೆ (Confirmed)';
      if (s === 'delivered') return 'ತಲುಪಿಸಲಾಗಿದೆ (Delivered)';
      if (s === 'cancelled') return 'ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ (Cancelled)';
    } else if (language === 'hi') {
      if (s === 'pending') return 'लंबित (Pending)';
      if (s === 'confirmed') return 'पुष्टि की गई (Confirmed)';
      if (s === 'delivered') return 'वितरित (Delivered)';
      if (s === 'cancelled') return 'रद्द किया गया (Cancelled)';
    }
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDelete = async (orderId) => {
    const promptMsg = language === 'kn'
      ? 'ಈ ಆರ್ಡರ್ ರದ್ದುಗೊಳಿಸಲು ನೀವು ಖಚಿತವಾಗಿದ್ದೀರಾ?'
      : language === 'hi'
      ? 'क्या आप वाकई इस ऑर्डर को रद्द करना चाहते हैं?'
      : 'Are you sure you want to cancel and remove this order?';

    if (window.confirm(promptMsg)) {
      try {
        await orderAPI.deleteOrder(orderId);
        setOrders(orders.filter(o => (o._id || o.id) !== orderId));
      } catch (err) {
        alert(language === 'kn' ? 'ರದ್ದುಗೊಳಿಸಲು ವಿಫಲವಾಗಿದೆ' : language === 'hi' ? 'रद्द करने में विफल रहा' : 'Failed to delete the order.');
      }
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-orders">⏳ {language === 'kn' ? 'ಆರ್ಡರ್‌ಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ...' : language === 'hi' ? 'आपके ऑर्डर लोड हो रहे हैं...' : 'Loading your orders...'}</div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h2>{t('myOrdersTitle')}</h2>
        <p>{t('myOrdersSubtitle')}</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="orders-stats">
        <div className="stat-box">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{orders.length}</h3>
            <p>{language === 'kn' ? 'ಒಟ್ಟು ಆರ್ಡರ್' : language === 'hi' ? 'कुल ऑर्डर' : 'Total Orders'}</p>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{orders.filter(o => o.status === 'pending').length}</h3>
            <p>{language === 'kn' ? 'ಬಾಕಿ ಇದೆ' : language === 'hi' ? 'लंबित' : 'Pending'}</p>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{orders.filter(o => o.status === 'delivered').length}</h3>
            <p>{language === 'kn' ? 'ತಲುಪಿಸಲಾಗಿದೆ' : language === 'hi' ? 'वितरित' : 'Delivered'}</p>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <div className="no-orders-icon">📭</div>
          <h3>{language === 'kn' ? 'ಯಾವುದೇ ಆರ್ಡರ್ ಇಲ್ಲ' : language === 'hi' ? 'अभी तक कोई ऑर्डर नहीं है' : 'No Orders Yet'}</h3>
          <p>{language === 'kn' ? 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್ ಮಾಡಿಲ್ಲ. ಇಂದೇ ಕೃಷಿ ಪರಿಕರಗಳನ್ನು ಖರೀದಿಸಲು ಪ್ರಾರಂಭಿಸಿ!' : language === 'hi' ? 'आपने अभी तक कोई ऑर्डर नहीं दिया है। कृषि सामग्री मंगवाना शुरू करें!' : "You haven't placed any orders yet. Start ordering agricultural inputs now!"}</p>
          <a href="/order" className="order-now-btn">🛒 {t('myOrdersBtn')}</a>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order._id || order.id} className="order-card">
              <div className="order-header">
                <div className="order-id-section">
                  <span className="order-icon">{getProductIcon(order.productType)}</span>
                  <div>
                    <h4>{language === 'kn' ? `ಆರ್ಡರ್ ಸಂಖ್ಯೆ #${order._id || order.id}` : language === 'hi' ? `ऑर्डर संख्या #${order._id || order.id}` : `Order #${order._id || order.id}`}</h4>
                    <p className="order-date">📅 {formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className={`order-status ${getStatusColor(order.status)}`}>
                    {getTranslatedStatus(order.status)}
                  </span>
                  <button 
                    onClick={() => handleDelete(order._id || order.id)}
                    style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold' }}
                  >
                    {language === 'kn' ? 'ರದ್ದುಮಾಡಿ' : language === 'hi' ? 'रद्द करें' : 'Remove'}
                  </button>
                </div>
              </div>

              <div className="order-body">
                <div className="order-detail-row">
                  <span className="detail-label">{language === 'kn' ? 'ಉತ್ಪನ್ನದ ವಿಭಾಗ:' : language === 'hi' ? 'उत्पाद श्रेणी:' : 'Product Type:'}</span>
                  <span className="detail-value">{getProductTypeName(order.productType)}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">{language === 'kn' ? 'ಉತ್ಪನ್ನದ ಹೆಸರು:' : language === 'hi' ? 'उत्पाद का नाम:' : 'Product Name:'}</span>
                  <span className="detail-value">{order.productName}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">{language === 'kn' ? 'ಪ್ರಮಾಣ:' : language === 'hi' ? 'मात्रा:' : 'Quantity:'}</span>
                  <span className="detail-value">{order.quantity} {language === 'kn' ? 'ಘಟಕಗಳು' : language === 'hi' ? 'यूनिट' : 'units'}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">{language === 'kn' ? 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ:' : language === 'hi' ? 'मोबाइल नंबर:' : 'Contact:'}</span>
                  <span className="detail-value">📱 {order.contactNumber}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">{language === 'kn' ? 'ತಲುಪಿಸಬೇಕಾದ ವಿಳಾಸ:' : language === 'hi' ? 'वितरण पता:' : 'Delivery Address:'}</span>
                  <span className="detail-value">📍 {order.address}</span>
                </div>
              </div>

              <div className="order-footer">
                <div className="order-timeline">
                  {order.status === 'pending' && (
                    <p>⏳ {language === 'kn' ? 'ನಿಮ್ಮ ಆರ್ಡರ್ ಸಂಸ್ಕರಣೆಯಲ್ಲಿದೆ. ಶೀಘ್ರದಲ್ಲೇ ಸಂಪರ್ಕಿಸುತ್ತೇವೆ.' : language === 'hi' ? 'आपका ऑर्डर प्रक्रिया में है। हम जल्द ही संपर्क करेंगे।' : "Your order is being processed. We'll contact you soon."}</p>
                  )}
                  {order.status === 'confirmed' && (
                    <p>✅ {language === 'kn' ? 'ಆರ್ಡರ್ ದೃಢೀಕರಿಸಲಾಗಿದೆ! ಡೆಲಿವರಿಗಾಗಿ ಸಿದ್ಧತೆ ನಡೆಯುತ್ತಿದೆ.' : language === 'hi' ? 'ऑर्डर की पुष्टि हो गई है! डिलीवरी की तैयारी चल रही है।' : 'Order confirmed! Preparing for delivery.'}</p>
                  )}
                  {order.status === 'delivered' && (
                    <p>🎉 {language === 'kn' ? 'ಆರ್ಡರ್ ಯಶಸ್ವಿಯಾಗಿ ತಲುಪಿಸಲಾಗಿದೆ!' : language === 'hi' ? 'ऑर्डर सफलतापूर्वक वितरित किया गया!' : 'Order delivered successfully!'}</p>
                  )}
                  {order.status === 'cancelled' && (
                    <p>❌ {language === 'kn' ? 'ಈ ಆರ್ಡರ್ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.' : language === 'hi' ? 'यह ऑर्डर रद्द कर दिया गया है।' : 'This order has been cancelled.'}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
