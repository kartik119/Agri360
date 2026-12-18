import React, { useState, useEffect, useRef, useCallback } from 'react';
import { weatherAPI } from '../utils/api';
import { getUser } from '../utils/auth';
import { getBestCurrentPosition, formatAccuracyBadge } from '../utils/location';

const Weather = () => {
  const user = getUser();
  const storageKey = `agri360_weather_history_${user?.id || 'guest'}`;
  const activeKey = `agri360_weather_active_${user?.id || 'guest'}`;

  const [cityInput, setCityInput] = useState('');
  const [weather, setWeather] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle | requesting | granted | denied | unsupported
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const searchBoxRef = useRef(null);

  const getWeatherIcon = (description = '', isDay = 1) => {
    const desc = description.toLowerCase();
    if (desc.includes('thunder') || desc.includes('storm')) return '⛈️';
    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('shower')) return '🌧️';
    if (desc.includes('snow')) return '❄️';
    if (desc.includes('mist') || desc.includes('fog')) return '🌫️';
    if (desc.includes('overcast')) return '☁️';
    if (desc.includes('cloud')) return '⛅';
    if (desc.includes('clear') || desc.includes('sunny')) return isDay ? '☀️' : '🌙';
    return '🌤️';
  };

  const saveToHistory = useCallback(
    (data, pinnedFlag = false) => {
      if (!data?.location?.name) return;

      const entry = {
        name: data.location.name,
        region: data.location.region || '',
        country: data.location.country || '',
        latitude: data.location.latitude,
        longitude: data.location.longitude,
        temp: data.main?.temp,
        condition: data.weather?.[0]?.description || '',
        icon: getWeatherIcon(data.weather?.[0]?.description, data.weather?.[0]?.isDay),
        sourceType: data.location.sourceType || 'search',
        isPinned: Boolean(pinnedFlag),
        updatedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem(activeKey, JSON.stringify(entry));
      } catch {
        // ignore storage quota issues
      }

      setHistory((prev) => {
        const filtered = prev.filter(
          (item) => item.name.toLowerCase() !== entry.name.toLowerCase()
        );
        const next = [entry, ...filtered].slice(0, 8);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // ignore storage quota issues
        }
        return next;
      });
    },
    [activeKey, storageKey]
  );

  const loadWeatherByCoords = useCallback(
    async (lat, lon, meta = {}, pinnedFlag = false) => {
      setLoading(true);
      setError('');
      try {
        const res = await weatherAPI.getByCoords(lat, lon, meta);
        setWeather(res.data);
        setCityInput(res.data.location?.name || '');
        saveToHistory(res.data, pinnedFlag);
      } catch (err) {
        setError(err.response?.data?.msg || 'Failed to load weather for your location.');
      } finally {
        setLoading(false);
      }
    },
    [saveToHistory]
  );

  const loadWeatherByCity = useCallback(
    async (cityName, pinnedFlag = true) => {
      const target = String(cityName || '').trim();
      if (!target) return;
      setLoading(true);
      setError('');
      setShowSuggestions(false);
      try {
        const res = await weatherAPI.getWeather(target);
        setWeather(res.data);
        setCityInput(res.data.location?.name || target);
        saveToHistory(res.data, pinnedFlag);
      } catch (err) {
        setError(
          err.response?.data?.msg ||
            `Could not fetch weather for "${target}". Please check the city name.`
        );
      } finally {
        setLoading(false);
      }
    },
    [saveToHistory]
  );

  const requestGpsLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setGpsStatus('unsupported');
      return;
    }
    setGpsStatus('requesting');
    try {
      const pos = await getBestCurrentPosition({ maxWaitMs: 3500, targetAccuracyM: 80 });
      setGpsStatus('granted');
      setGpsAccuracy(pos.coords.accuracy);
      loadWeatherByCoords(pos.coords.latitude, pos.coords.longitude, {}, false);
    } catch {
      setGpsStatus('denied');
    }
  }, [loadWeatherByCoords]);

  // Initial load: show cached/auto weather immediately so page is never empty,
  // and always re-check live GPS unless the user explicitly pinned a manual search city.
  useEffect(() => {
    let cancelled = false;

    const initWeather = async () => {
      setLoading(true);
      let loaded = false;
      let isManualSearchPin = false;

      // 1) Try last active city/coords immediately so user sees real weather right away
      try {
        const savedActive = localStorage.getItem(activeKey);
        if (savedActive) {
          const parsed = JSON.parse(savedActive);
          isManualSearchPin = Boolean(parsed?.isPinned && parsed?.sourceType === 'search');
          if (parsed?.latitude && parsed?.longitude) {
            const res = await weatherAPI.getByCoords(parsed.latitude, parsed.longitude, {
              label: isManualSearchPin ? parsed.name : undefined,
              region: parsed.region,
              country: parsed.country
            });
            if (!cancelled) {
              setWeather(res.data);
              setCityInput(res.data.location?.name || parsed.name || '');
              saveToHistory(res.data, isManualSearchPin);
              loaded = true;
            }
          } else if (parsed?.name) {
            const res = await weatherAPI.getWeather(parsed.name);
            if (!cancelled) {
              setWeather(res.data);
              setCityInput(res.data.location?.name || parsed.name);
              saveToHistory(res.data, isManualSearchPin);
              loaded = true;
            }
          }
        }
      } catch {
        // fall through to auto-detect
      }

      // 2) If nothing saved yet, use IP regional auto-detection so page is never empty
      if (!loaded) {
        try {
          const res = await weatherAPI.getAuto();
          if (!cancelled) {
            setWeather(res.data);
            setCityInput(res.data.location?.name || '');
            saveToHistory(res.data, false);
          }
        } catch {
          if (!cancelled) {
            setError('Could not auto-detect weather. Please search a city below.');
          }
        }
      }

      if (!cancelled) {
        setLoading(false);
      }

      // 3) Always refresh live GPS position if not locked to a manual search
      if (!isManualSearchPin && navigator.geolocation && !cancelled) {
        setGpsStatus('requesting');
        try {
          const pos = await getBestCurrentPosition({ maxWaitMs: 3500, targetAccuracyM: 80 });
          if (!cancelled) {
            setGpsStatus('granted');
            setGpsAccuracy(pos.coords.accuracy);
            loadWeatherByCoords(pos.coords.latitude, pos.coords.longitude, {}, false);
          }
        } catch {
          if (!cancelled) {
            setGpsStatus('denied');
          }
        }
      }
    };

    initWeather();
    return () => {
      cancelled = true;
    };
  }, [activeKey, loadWeatherByCoords, saveToHistory]);

  // Debounced city suggestions
  useEffect(() => {
    const q = cityInput.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await weatherAPI.suggestCities(q);
        setSuggestions(res.data?.suggestions || []);
      } catch {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [cityInput]);

  // Close suggestions dropdown on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadWeatherByCity(cityInput);
  };

  const handlePickSuggestion = (item) => {
    setCityInput(item.name);
    setShowSuggestions(false);
    loadWeatherByCoords(
      item.latitude,
      item.longitude,
      {
        label: item.name,
        region: item.region,
        country: item.country
      },
      true
    );
  };

  const handleRemoveHistory = (e, name) => {
    e.stopPropagation();
    setHistory((prev) => {
      const next = prev.filter((item) => item.name.toLowerCase() !== name.toLowerCase());
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const formatDayName = (dateStr, idx) => {
    if (idx === 0) return 'Today';
    if (idx === 1) return 'Tomorrow';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const formatTime = (isoString) => {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return isoString;
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  const sourceBadgeText = (type) => {
    if (type === 'gps') return '📍 Exact GPS Location';
    if (type === 'ip') return '🌐 Auto-Detected Location';
    return '🔍 Searched Location';
  };

  return (
    <div className="container page-shell">
      <div className="page-header weather-page-banner">
        <div>
          <h2>🌤️ Live Weather &amp; Farm Advisory</h2>
          <p>
            Real-time meteorological data powered by Open-Meteo for your detected location and saved cities
          </p>
        </div>
        <button
          type="button"
          className="weather-gps-btn"
          onClick={requestGpsLocation}
          disabled={gpsStatus === 'requesting'}
        >
          {gpsStatus === 'requesting' ? 'Detecting Location...' : '📍 Use My Current Location'}
        </button>
      </div>

      {/* Location Permission Banner if GPS denied or pending */}
      {gpsStatus === 'denied' && (
        <div className="weather-location-notice">
          <span>
            📍 Exact browser location is currently blocked or dismissed. Showing regional / last saved weather below — you can allow location anytime or search your city.
          </span>
          <button type="button" onClick={requestGpsLocation} className="notice-action-btn">
            Retry Location
          </button>
        </div>
      )}

      {/* Search Card with Autocomplete + Recent Searches */}
      <div className="weather-search-card" ref={searchBoxRef}>
        <form onSubmit={handleSearch} className="weather-search-form">
          <div className="search-box">
            <div className="weather-autocomplete-wrap">
              <input
                type="text"
                value={cityInput}
                onChange={(e) => {
                  setCityInput(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Search city, town, or district (e.g., Bengaluru, Mumbai, Pune)..."
                className="weather-input"
                required
              />

              {showSuggestions && suggestions.length > 0 && (
                <ul className="weather-suggestions-list">
                  {suggestions.map((item) => (
                    <li
                      key={item.id || `${item.latitude}-${item.longitude}`}
                      onClick={() => handlePickSuggestion(item)}
                    >
                      <span className="suggestion-city">{item.name}</span>
                      <span className="suggestion-meta">
                        {[item.region, item.country].filter(Boolean).join(', ')}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="submit" className="weather-search-btn" disabled={loading}>
              {loading ? 'Loading...' : '🔍 Search Weather'}
            </button>
          </div>
        </form>

        {/* Previously Searched / Saved Locations */}
        {history.length > 0 && (
          <div className="recent-locations-bar">
            <span className="recent-label">Recent &amp; Saved Locations:</span>
            <div className="recent-chips">
              {history.map((item) => {
                const isActive =
                  weather?.location?.name?.toLowerCase() === item.name.toLowerCase();
                return (
                  <div
                    key={item.name}
                    className={`recent-chip ${isActive ? 'active' : ''}`}
                    onClick={() =>
                      item.latitude && item.longitude
                        ? loadWeatherByCoords(
                            item.latitude,
                            item.longitude,
                            { label: item.name, region: item.region, country: item.country },
                            true
                          )
                        : loadWeatherByCity(item.name, true)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') loadWeatherByCity(item.name);
                    }}
                  >
                    <span>{item.icon || '🌤️'}</span>
                    <span className="recent-chip-name">{item.name}</span>
                    {item.temp !== undefined && (
                      <span className="recent-chip-temp">{Math.round(item.temp)}°C</span>
                    )}
                    <button
                      type="button"
                      className="recent-chip-remove"
                      onClick={(e) => handleRemoveHistory(e, item.name)}
                      aria-label={`Remove ${item.name}`}
                    >
                      ×
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}
      {loading && !weather && <div className="loading">⏳ Detecting location and loading live weather...</div>}

      {weather && (
        <div className="weather-result">
          {/* Main Weather Hero Card */}
          <div className="weather-main-card">
            <div className="weather-hero-left">
              <div className="weather-source-badge">
                {sourceBadgeText(weather.location?.sourceType)}
              </div>
              <div className="weather-hero-row">
                <div className="weather-icon-big">
                  {getWeatherIcon(weather.weather?.[0]?.description, weather.weather?.[0]?.isDay)}
                </div>
                <div className="weather-main-info">
                  <h1 className="weather-city">{weather.location?.name || weather.name}</h1>
                  <p className="weather-subregion">
                    {[weather.location?.region, weather.location?.country]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                  <p className="weather-condition">{weather.weather?.[0]?.description}</p>
                </div>
              </div>
            </div>

            <div className="weather-hero-right">
              <div className="weather-temp">{weather.main?.temp}°C</div>
              <div className="weather-hi-lo">
                <span>Feels like {weather.main?.feels_like}°C</span>
                {weather.main?.temp_max !== null && (
                  <span>
                    • H: {weather.main.temp_max}° / L: {weather.main.temp_min}°
                  </span>
                )}
              </div>
              <div className="weather-updated-meta">
                {weather.source} • Updated {formatTime(weather.fetchedAt)}
              </div>
            </div>
          </div>

          {/* Detected Location Details Bar */}
          <div className="detected-location-strip">
            <div>
              <strong>Active Location:</strong>{' '}
              {[weather.location?.name, weather.location?.region, weather.location?.country]
                .filter(Boolean)
                .join(', ')}
            </div>
            <div className="location-coords-meta">
              Lat {weather.location?.latitude?.toFixed(3)}, Lon{' '}
              {weather.location?.longitude?.toFixed(3)}
              {gpsAccuracy !== null && weather.location?.sourceType === 'gps'
                ? ` • Precision: ${formatAccuracyBadge(gpsAccuracy)}`
                : ` • Timezone: ${weather.location?.timezone || 'Local'}`}
            </div>
          </div>

          {/* 6 Weather Metric Cards */}
          <div className="weather-details-grid">
            <div className="weather-detail-card">
              <div className="detail-icon">🌡️</div>
              <div className="detail-info">
                <h4>Feels Like</h4>
                <p>{weather.main?.feels_like}°C</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">💧</div>
              <div className="detail-info">
                <h4>Humidity</h4>
                <p>{weather.main?.humidity}%</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">💨</div>
              <div className="detail-info">
                <h4>Wind Speed</h4>
                <p>{weather.wind?.speedKmh ?? weather.wind?.speed} km/h</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">🌧️</div>
              <div className="detail-info">
                <h4>Rain Chance</h4>
                <p>{weather.extra?.rainProbability ?? 0}%</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">🧭</div>
              <div className="detail-info">
                <h4>Pressure</h4>
                <p>{weather.main?.pressure} hPa</p>
              </div>
            </div>

            <div className="weather-detail-card">
              <div className="detail-icon">☀️</div>
              <div className="detail-info">
                <h4>UV Index / Sun</h4>
                <p>UV {weather.extra?.uvIndex ?? 0}</p>
              </div>
            </div>
          </div>

          {/* Farming Advisory Card */}
          {weather.farmingAdvice?.length > 0 && (
            <div className="weather-advisory-card">
              <h3>🌾 Farming &amp; Field Advisory for {weather.location?.name}</h3>
              <ul>
                {weather.farmingAdvice.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
              {weather.extra?.sunrise && (
                <div className="sun-times-row">
                  <span>🌅 Sunrise: {formatTime(weather.extra.sunrise)}</span>
                  <span>🌇 Sunset: {formatTime(weather.extra.sunset)}</span>
                  <span>☁️ Cloud Cover: {weather.extra.cloudCover}%</span>
                </div>
              )}
            </div>
          )}

          {/* 5-Day Forecast */}
          {weather.daily?.length > 0 && (
            <div className="forecast-section">
              <h3>📅 5-Day Weather Forecast</h3>
              <div className="forecast-grid">
                {weather.daily.map((day, idx) => (
                  <div key={day.date} className="forecast-card">
                    <span className="forecast-day">{formatDayName(day.date, idx)}</span>
                    <span className="forecast-icon">{getWeatherIcon(day.condition, 1)}</span>
                    <span className="forecast-temps">
                      <strong>{day.tempMax}°</strong> / {day.tempMin}°
                    </span>
                    <span className="forecast-desc">{day.condition}</span>
                    <span className="forecast-rain">💧 {day.precipProb}% rain</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Weather;
