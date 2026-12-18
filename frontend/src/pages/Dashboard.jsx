import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../utils/auth';
import { weatherAPI } from '../utils/api';
import { getBestCurrentPosition } from '../utils/location';
import { useSiteConfig } from '../context/SiteConfigContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const user = getUser();
  const { config } = useSiteConfig();

  const activeKey = `agri360_weather_active_${user?.id || 'guest'}`;
  const historyKey = `agri360_weather_history_${user?.id || 'guest'}`;

  const [localWeather, setLocalWeather] = useState(() => {
    try {
      const saved = localStorage.getItem(activeKey);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [detectingLoc, setDetectingLoc] = useState(false);

  const branding = config.branding || {};
  const features = (config.features || []).filter((f) => f.enabled !== false);

  const persistWeatherSnapshot = useCallback(
    (data, keepPinned = false) => {
      if (!data?.location?.name) return;
      const snapshot = {
        name: data.location.name,
        region: data.location.region || '',
        country: data.location.country || '',
        latitude: data.location.latitude,
        longitude: data.location.longitude,
        temp: data.main?.temp,
        condition: data.weather?.[0]?.description || '',
        sourceType: data.location.sourceType || 'ip',
        isPinned: keepPinned,
        updatedAt: new Date().toISOString()
      };
      setLocalWeather(snapshot);
      try {
        localStorage.setItem(activeKey, JSON.stringify(snapshot));
        const existingHist = JSON.parse(localStorage.getItem(historyKey) || '[]');
        const nextHist = [
          snapshot,
          ...existingHist.filter((h) => h.name.toLowerCase() !== snapshot.name.toLowerCase())
        ].slice(0, 8);
        localStorage.setItem(historyKey, JSON.stringify(nextHist));
      } catch {
        // ignore storage errors
      }
    },
    [activeKey, historyKey]
  );

  const detectLocationWeather = useCallback(async () => {
    setDetectingLoc(true);

    // Only skip live GPS if user explicitly searched/pinned a manual city
    try {
      const saved = JSON.parse(localStorage.getItem(activeKey) || 'null');
      if (saved?.isPinned && saved?.sourceType === 'search' && saved?.latitude && saved?.longitude) {
        const res = await weatherAPI.getByCoords(saved.latitude, saved.longitude, {
          label: saved.name,
          region: saved.region,
          country: saved.country
        });
        persistWeatherSnapshot(res.data, true);
        setDetectingLoc(false);
        return;
      }
    } catch {
      // ignore
    }

    try {
      const pos = await getBestCurrentPosition({ maxWaitMs: 3500, targetAccuracyM: 80 });
      const res = await weatherAPI.getByCoords(pos.coords.latitude, pos.coords.longitude);
      persistWeatherSnapshot(res.data, false);
    } catch {
      try {
        const res = await weatherAPI.getAuto();
        persistWeatherSnapshot(res.data, false);
      } catch {
        // ignore
      }
    } finally {
      setDetectingLoc(false);
    }
  }, [activeKey, persistWeatherSnapshot]);

  useEffect(() => {
    detectLocationWeather();
  }, [detectLocationWeather]);

  const handleCardClick = (path) => {
    navigate(path);
  };

  const detectedLocationText = localWeather
    ? [localWeather.name, localWeather.region].filter(Boolean).join(', ')
    : user?.region || 'Detecting...';

  return (
    <div className="container page-shell">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-eyebrow">{branding.tagline || 'Smart Farming Dashboard'}</div>
          <h2>
            {branding.heroTitle || 'Welcome back'}, {user?.name || 'Farmer'}
          </h2>
          <p className="hero-subtitle">
            {branding.heroSubtitle ||
              'Monitor weather, discover profitable crops, scan plant health, and manage your farm orders from one place.'}
          </p>
          <div className="hero-cta-row">
            <button
              type="button"
              className="hero-btn-primary"
              onClick={() => navigate('/weather')}
            >
              {localWeather
                ? `🌤️ ${localWeather.name}: ${localWeather.temp}°C`
                : '🌤️ Check Live Weather'}
            </button>
            <button
              type="button"
              className="hero-btn-secondary"
              onClick={() => navigate('/disease')}
            >
              Scan Crop Leaf
            </button>
            <button
              type="button"
              className="hero-btn-secondary"
              onClick={() => navigate('/order')}
            >
              Order Supplies
            </button>
            {user?.role === 'admin' && (
              <button
                type="button"
                className="hero-btn-secondary"
                onClick={() => navigate('/admin')}
              >
                Open Admin Panel
              </button>
            )}
          </div>
        </div>
        <div className="hero-brand-badge">
          <img
            src={branding.logoUrl || '/agri360-logo.jpg'}
            alt={branding.siteName || 'Agri 360'}
          />
        </div>
      </section>

      {/* Account & Location Overview Strip */}
      <section className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-icon tone-emerald">👤</div>
          <div className="stat-info">
            <h4>Account Role</h4>
            <p className="capitalize">{user?.role || 'Farmer'}</p>
          </div>
        </div>

        <div
          className="stat-card stat-card-clickable"
          onClick={() => navigate('/weather')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') navigate('/weather');
          }}
        >
          <div className="stat-icon tone-sky">📍</div>
          <div className="stat-info">
            <h4>Your Location</h4>
            <p>{detectingLoc && !localWeather ? 'Detecting location...' : detectedLocationText}</p>
          </div>
        </div>

        <div
          className="stat-card stat-card-clickable"
          onClick={() => navigate('/weather')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') navigate('/weather');
          }}
        >
          <div className="stat-icon tone-amber">🌤️</div>
          <div className="stat-info">
            <h4>Local Weather</h4>
            <p className="capitalize">
              {localWeather
                ? `${localWeather.temp}°C • ${localWeather.condition || 'Live'}`
                : 'Loading live weather...'}
            </p>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="section-block">
        <div className="section-heading">
          <h3>Farm Tools &amp; Services</h3>
          <p>Choose a tool below to get started</p>
        </div>

        <div className="dashboard-grid">
          {features.map((feature) => (
            <div
              key={feature.id || feature.key}
              className={`dashboard-card tone-${feature.tone || 'emerald'}`}
              onClick={() => handleCardClick(feature.path)}
              tabIndex={0}
              role="button"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleCardClick(feature.path);
                }
              }}
            >
              <div className="dashboard-card-top">
                <span className="card-icon-badge">{feature.icon}</span>
                <span className="card-tag">{feature.tag}</span>
              </div>
              <h3 className="card-title">{feature.title}</h3>
              <p className="card-description">{feature.description}</p>
              <div className="card-footer-link">
                <span>Open tool</span>
                <span className="card-arrow">→</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
