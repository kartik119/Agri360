import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { setToken, setUser } from '../utils/auth';
import { useLanguage } from '../context/LanguageContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { t, language, setLanguage } = useLanguage();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await authAPI.login(formData);
      setToken(response.data.token);
      setUser(response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || (language === 'kn' ? 'ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ' : language === 'hi' ? 'लॉगिन विफल रहा' : 'Login failed'));
    }
  };

  return (
    <div className="login-page">
      {/* Floating Language Selector */}
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 100 }}>
        <select 
          value={language} 
          onChange={(e) => setLanguage(e.target.value)}
          style={{
            background: 'white',
            color: '#333',
            border: '2px solid #2d7a3e',
            borderRadius: '8px',
            padding: '8px 15px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '14px',
            fontWeight: '600',
            outline: 'none',
            boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
          }}
        >
          <option value="en">English</option>
          <option value="kn">ಕನ್ನಡ (Kannada)</option>
          <option value="hi">हिन्दी (Hindi)</option>
        </select>
      </div>

      {/* Animated Background */}
      <div className="login-background">
        <div className="animated-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>

      {/* Login Container */}
      <div className="login-container">
        {/* Left Side - Branding */}
        <div className="login-left">
          <div className="brand-content">
            <div className="logo-animation">
              <div className="logo-circle">
                <span className="logo-icon">🌾</span>
              </div>
            </div>
            <h1 className="brand-title">Agri 360</h1>
            <p className="brand-subtitle">{t('brandSub')}</p>
            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">🌤️</span>
                <span>{t('brandFeat1')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🌱</span>
                <span>{t('brandFeat2')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">💰</span>
                <span>{t('brandFeat3')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🛒</span>
                <span>{t('brandFeat4')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="login-right">
          <div className="login-form-wrapper">
            <div className="login-header">
              <h2>{t('loginHeader')}</h2>
              <p>{t('loginSub')}</p>
            </div>

            {error && <div className="error-message-animated">{error}</div>}

            <form onSubmit={handleSubmit} className="animated-form">
              <div className="input-group">
                <div className="input-icon">📧</div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t('loginEmail')}
                  required
                  className="animated-input"
                />
              </div>

              <div className="input-group">
                <div className="input-icon">🔒</div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t('loginPass')}
                  required
                  className="animated-input"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>

              <button type="submit" className="login-btn-animated">
                <span>{t('loginBtn')}</span>
                <div className="btn-shine"></div>
              </button>
            </form>

            <div className="login-footer">
              <p>{t('loginFooter')} <Link to="/register" className="register-link">{t('loginCreate')}</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
