import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/auth';
import { useLanguage } from '../context/LanguageContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const { t } = useLanguage();

  const features = [
    {
      id: 1,
      title: t('featWeatherTitle'),
      description: t('featWeatherDesc'),
      icon: '🌤️',
      emoji: '☀️🌧️',
      path: '/weather',
      color: '#4A90E2'
    },
    {
      id: 2,
      title: t('featCropsTitle'),
      description: t('featCropsDesc'),
      icon: '🌾',
      emoji: '🌱🌿',
      path: '/crops',
      color: '#7ED321'
    },
    {
      id: 3,
      title: t('featPricesTitle'),
      description: t('featPricesDesc'),
      icon: '💰',
      emoji: '📊💵',
      path: '/prices',
      color: '#F5A623'
    },
    {
      id: 4,
      title: t('featDiseaseTitle'),
      description: t('featDiseaseDesc'),
      icon: '🔬',
      emoji: '🍃🦠',
      path: '/disease',
      color: '#E74C3C'
    },
    {
      id: 5,
      title: t('featOrderTitle'),
      description: t('featOrderDesc'),
      icon: '🛒',
      emoji: '📦🚚',
      path: '/order',
      color: '#BD10E0'
    }
  ];

  const handleCardClick = (path) => {
    navigate(path);
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <h2>{t('dashGreeting')}{user?.name}! 👋</h2>
        <p className="dashboard-subtitle">
          {t('dashSubtitle')}
        </p>
      </div>

      <div className="dashboard-grid">
        {features.map((feature) => (
          <div
            key={feature.id}
            className="dashboard-card"
            onClick={() => handleCardClick(feature.path)}
            tabIndex="0"
            role="button"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleCardClick(feature.path);
              }
            }}
            style={{ borderTop: `4px solid ${feature.color}` }}
          >
            <div className="card-icon-large" style={{ color: feature.color }}>
              {feature.icon}
            </div>
            <h3 className="card-title">{feature.title}</h3>
            <p className="card-description">{feature.description}</p>
            <div className="card-emoji">{feature.emoji}</div>
            <div className="card-arrow">→</div>
          </div>
        ))}
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-info">
            <h4>{t('dashAccountType')}</h4>
            <p>{user?.role || 'Farmer'}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📍</div>
          <div className="stat-info">
            <h4>{t('dashRegion')}</h4>
            <p>{user?.region || t('dashNotSet')}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-info">
            <h4>{t('dashStatus')}</h4>
            <p>{t('dashActive')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
