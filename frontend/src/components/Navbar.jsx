import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { removeToken, removeUser, getUser } from '../utils/auth';
import { useLanguage } from '../context/LanguageContext';

const Navbar = () => {
  const navigate = useNavigate();
  const user = getUser();
  const { language, setLanguage, t } = useLanguage();

  const handleLogout = () => {
    removeToken();
    removeUser();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-content">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          🌾 Agri 360
        </h1>
        <ul className="navbar-menu">
          <li><Link to="/dashboard">{t('navDashboard')}</Link></li>
          <li><Link to="/weather">{t('navWeather')}</Link></li>
          <li><Link to="/crops">{t('navCrops')}</Link></li>
          <li><Link to="/prices">{t('navPrices')}</Link></li>
          <li><Link to="/disease">{t('navDisease')}</Link></li>
          <li><Link to="/voice">{t('navVoice')}</Link></li>
          <li><Link to="/order">{t('navOrder')}</Link></li>
          <li><Link to="/my-orders">{t('navMyOrders')}</Link></li>
          {user?.role === 'admin' && (
            <li><Link to="/admin">{t('navAdmin')}</Link></li>
          )}
          <li>
            <select 
              value={language} 
              onChange={(e) => setLanguage(e.target.value)}
              style={{
                background: 'rgba(255, 255, 255, 0.25)',
                color: 'white',
                border: '1px solid rgba(255, 255, 255, 0.4)',
                borderRadius: '8px',
                padding: '6px 12px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '13px',
                fontWeight: '600',
                outline: 'none',
                transition: 'all 0.3s'
              }}
            >
              <option value="en" style={{ color: '#333' }}>English</option>
              <option value="kn" style={{ color: '#333' }}>ಕನ್ನಡ (Kannada)</option>
              <option value="hi" style={{ color: '#333' }}>हिन्दी (Hindi)</option>
            </select>
          </li>
          <li><button onClick={handleLogout} style={{ padding: '6px 12px' }}>{t('navLogout')}</button></li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
