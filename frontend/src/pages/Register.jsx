import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import { setToken, setUser } from '../utils/auth';
import { useLanguage } from '../context/LanguageContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    region: ''
  });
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
      const response = await authAPI.register(formData);
      setToken(response.data.token);
      setUser(response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.msg || (language === 'kn' ? 'ಖಾತೆ ರಚನೆ ವಿಫಲವಾಗಿದೆ' : language === 'hi' ? 'पंजीकरण विफल रहा' : 'Registration failed'));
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

      <div className="login-background">
        <div className="animated-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>

      <div className="login-container">
        <div className="login-left">
          <div className="brand-content">
            <div className="logo-animation">
              <div className="logo-circle">
                <span className="logo-icon">🌾</span>
              </div>
            </div>
            <h1 className="brand-title">{t('regBrandTitle')}</h1>
            <p className="brand-subtitle">{t('regBrandSub')}</p>
            <div className="brand-features">
              <div className="feature-item">
                <span className="feature-icon">✅</span>
                <span>{t('regBrandFeat1')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">📊</span>
                <span>{t('regBrandFeat2')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🎯</span>
                <span>{t('regBrandFeat3')}</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🚀</span>
                <span>{t('regBrandFeat4')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="login-right">
          <div className="login-form-wrapper">
            <div className="login-header">
              <h2>{t('regTitle')}</h2>
              <p>{t('regSub')}</p>
            </div>

            {error && <div className="error-message-animated">{error}</div>}

            <form onSubmit={handleSubmit} className="animated-form">
              <div className="input-group">
                <div className="input-icon">👤</div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={t('regName')}
                  required
                  className="animated-input"
                />
              </div>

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

              <div className="input-group">
                <div className="input-icon">📱</div>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder={t('regPhone')}
                  className="animated-input"
                />
              </div>

              <div className="input-group">
                <div className="input-icon">📍</div>
                <input
                  type="text"
                  name="region"
                  value={formData.region}
                  onChange={handleChange}
                  placeholder={t('regRegion')}
                  className="animated-input"
                />
              </div>

              <button type="submit" className="login-btn-animated">
                <span>{t('regBtn')}</span>
                <div className="btn-shine"></div>
              </button>
            </form>

            <div className="login-footer">
              <p>{t('regFooter')} <Link to="/login" className="register-link">{t('regLogin')}</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
