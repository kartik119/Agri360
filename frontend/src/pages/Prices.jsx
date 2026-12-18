import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { priceAPI } from '../utils/api';
import { getUser } from '../utils/auth';

const POPULAR_COMMODITIES = [
  'Toor Dal',
  'Rice',
  'Wheat',
  'Onion',
  'Tomato',
  'Potato',
  'Cotton',
  'Soybean',
  'Maize',
  'Groundnut'
];

const CATEGORIES = [
  'All',
  'Pulses',
  'Cereals & Millets',
  'Vegetables',
  'Oilseeds',
  'Cash Crops',
  'Spices',
  'Fruits'
];

const POPULAR_STATES = [
  '',
  'Karnataka',
  'Maharashtra',
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Punjab',
  'Uttar Pradesh',
  'Madhya Pradesh',
  'Gujarat',
  'Rajasthan',
  'West Bengal',
  'Assam'
];

function getCropImage(crop = '') {
  const c = crop.toLowerCase();
  if (/brinjal|eggplant/.test(c)) return '/crops/brinjal.jpg';
  if (/cauliflower/.test(c)) return '/crops/cauliflower.jpg';
  if (/cabbage|knool khol/.test(c)) return '/crops/cabbage.jpg';
  if (/cucumbar|cucumber/.test(c)) return '/crops/cucumber.jpg';
  if (/carrot|raddish|radish|beetroot/.test(c)) return '/crops/carrot.jpg';
  if (/bhindi|ladies finger|okra/.test(c)) return '/crops/bhindi.jpg';
  if (/beans|peas|avare|cowpea|alasande/.test(c)) return '/crops/beans-peas.jpg';
  if (/gourd|pumpkin|ridgeguard|seemebadanekai|thondekai/.test(c)) return '/crops/gourd-pumpkin.jpg';
  if (/tomato/.test(c)) return '/crops/tomato.jpg';
  if (/onion/.test(c)) return '/crops/onion.jpg';
  if (/potato|yam/.test(c)) return '/crops/potato.jpg';
  if (/arhar|tur|toor|red gram|thogarikai/.test(c)) return '/crops/toor-dal.jpg';
  if (/bengal gram|chana|moong|green gram|urad|\burd\b|black gram|groundnut|peanut|masoor|masur|rajma|horse gram/.test(c)) return '/crops/pulses-groundnut.jpg';
  if (/rice|paddy/.test(c)) return '/crops/rice.jpg';
  if (/wheat/.test(c)) return '/crops/wheat.jpg';
  if (/maize|corn|jowar|sorghum|bajra|ragi|millet/.test(c)) return '/crops/maize.jpg';
  if (/cotton/.test(c)) return '/crops/cotton.jpg';
  if (/sunflower/.test(c)) return '/crops/sunflower.jpg';
  if (/soyabean|soybean|mustard|safflower|sesame|sesamum|castor/.test(c)) return '/crops/soybean.jpg';
  if (/chilli|chilly|turmeric|garlic|ginger|cumin|coriander|pepper|cardamom/.test(c)) return '/crops/spices-chilli.jpg';
  if (/banana/.test(c)) return '/crops/banana.jpg';
  if (/coconut/.test(c)) return '/crops/coconut.jpg';
  if (/apple/.test(c)) return '/crops/apple.jpg';
  if (/mango|grapes|orange|pomegranate|pomogranate|papaya|watermelon|guava|pineapple|pine apple|lime|mousambi|karbuja|karbhuja|melon/.test(c)) return '/crops/fruits.jpg';

  return null;
}

function getCategoryFallbackIcon(category = '', crop = '') {
  const c = crop.toLowerCase();
  if (/drumstick|leafy/.test(c)) return '🥬';
  if (/capsicum/.test(c)) return '🫑';
  if (/coffee/.test(c)) return '☕';
  if (/jaggery|gur/.test(c)) return '🍯';
  if (category === 'Pulses') return '🫘';
  if (category === 'Cereals & Millets') return '🌾';
  if (category === 'Vegetables') return '🥦';
  if (category === 'Oilseeds') return '🌻';
  if (category === 'Cash Crops') return '🌿';
  if (category === 'Spices') return '🌶️';
  if (category === 'Fruits') return '🍎';
  return '🌱';
}

const Prices = () => {
  const user = getUser();
  const historyKey = `agri360_market_history_${user?.id || 'guest'}`;

  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncInfo, setSyncInfo] = useState({ count: 0, lastSyncTime: null });
  const [error, setError] = useState('');

  const [commodity, setCommodity] = useState('');
  const [district, setDistrict] = useState('');
  const [stateFilter, setStateFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [unitMode, setUnitMode] = useState('quintal'); // 'quintal' | 'kg'
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem(historyKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const loadSyncStatus = useCallback(async () => {
    try {
      const res = await priceAPI.getStatus();
      setSyncInfo(res.data || {});
    } catch {
      // ignore
    }
  }, []);

  const fetchLivePrices = useCallback(
    async (queryParams = {}, saveRecent = false) => {
      setLoading(true);
      setError('');
      try {
        const cleanParams = {};
        if (queryParams.commodity?.trim()) cleanParams.commodity = queryParams.commodity.trim();
        if (queryParams.district?.trim()) cleanParams.district = queryParams.district.trim();
        if (queryParams.state?.trim()) cleanParams.state = queryParams.state.trim();
        if (queryParams.category && queryParams.category !== 'All') {
          cleanParams.category = queryParams.category;
        }

        const response = await priceAPI.getPrices(cleanParams);
        const rows = Array.isArray(response.data) ? response.data : [];
        setPrices(rows);

        if (saveRecent && (cleanParams.commodity || cleanParams.district || cleanParams.state)) {
          const label = [
            cleanParams.commodity || 'All Crops',
            cleanParams.district || cleanParams.state || 'All India'
          ].join(' • ');
          const entry = {
            label,
            commodity: cleanParams.commodity || '',
            district: cleanParams.district || '',
            state: cleanParams.state || ''
          };
          setRecentSearches((prev) => {
            const next = [entry, ...prev.filter((r) => r.label !== entry.label)].slice(0, 6);
            try {
              localStorage.setItem(historyKey, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        }
      } catch (err) {
        console.error(err);
        setError('Could not load mandi prices right now. Please try again.');
      } finally {
        setLoading(false);
      }
    },
    [historyKey]
  );

  useEffect(() => {
    fetchLivePrices({}, false);
    loadSyncStatus();
  }, [fetchLivePrices, loadSyncStatus]);

  const handleManualSync = async () => {
    setSyncing(true);
    try {
      await priceAPI.syncPrices();
      await Promise.all([
        fetchLivePrices({ commodity, district, state: stateFilter, category: selectedCategory }, false),
        loadSyncStatus()
      ]);
    } catch {
      setError('Sync could not finish. Showing cached rates.');
    } finally {
      setSyncing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchLivePrices({ commodity, district, state: stateFilter, category: selectedCategory }, true);
  };

  const handleQuickCommodity = (crop) => {
    setCommodity(crop);
    setSelectedCategory('All');
    fetchLivePrices({ commodity: crop, district, state: stateFilter, category: 'All' }, true);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    fetchLivePrices({ commodity, district, state: stateFilter, category: cat }, false);
  };

  const handleClear = () => {
    setCommodity('');
    setDistrict('');
    setStateFilter('');
    setSelectedCategory('All');
    fetchLivePrices({}, false);
  };

  const formatVal = (num) => `₹${Number(num || 0).toLocaleString('en-IN')}`;

  const getMainPrice = (row) =>
    unitMode === 'quintal'
      ? row.pricePerQuintal ?? Math.round((row.price || 0) * 100)
      : row.pricePerKg ?? row.price ?? 0;

  const getMinPrice = (row) =>
    unitMode === 'quintal'
      ? row.minPricePerQuintal ?? getMainPrice(row)
      : row.minPricePerKg ?? getMainPrice(row);

  const getMaxPrice = (row) =>
    unitMode === 'quintal'
      ? row.maxPricePerQuintal ?? getMainPrice(row)
      : row.maxPricePerKg ?? getMainPrice(row);

  const stats = useMemo(() => {
    if (!prices.length) {
      return { count: 0, avg: 0, high: null, low: null };
    }
    let sum = 0;
    let high = prices[0];
    let low = prices[0];
    prices.forEach((p) => {
      const v = getMainPrice(p);
      sum += v;
      if (v > getMainPrice(high)) high = p;
      if (v < getMainPrice(low)) low = p;
    });
    return {
      count: prices.length,
      avg: Math.round((sum / prices.length) * 10) / 10,
      high,
      low
    };
  }, [prices, unitMode]);

  const unitSuffix = unitMode === 'quintal' ? '/ qtl' : '/ kg';

  const formatSyncTime = (iso) => {
    if (!iso) return 'Syncing daily rates...';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Updated Today';
    return `Updated ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="container page-shell">
      {/* Header Banner */}
      <div className="page-header prices-banner">
        <div>
          <h2>💰 Daily APMC Mandi Market Prices</h2>
          <p>
            Verified daily rates across India • {syncInfo.count || prices.length} synced mandi entries •{' '}
            {formatSyncTime(syncInfo.lastSyncTime)}
          </p>
        </div>

        <div className="prices-banner-controls">
          <div className="unit-toggle-group" role="group" aria-label="Price unit selector">
            <button
              type="button"
              className={`unit-pill ${unitMode === 'quintal' ? 'active' : ''}`}
              onClick={() => setUnitMode('quintal')}
            >
              ₹ / Quintal
            </button>
            <button
              type="button"
              className={`unit-pill ${unitMode === 'kg' ? 'active' : ''}`}
              onClick={() => setUnitMode('kg')}
            >
              ₹ / Kg
            </button>
          </div>

          <div className="unit-toggle-group" role="group" aria-label="Layout view switcher">
            <button
              type="button"
              className={`unit-pill ${viewMode === 'cards' ? 'active' : ''}`}
              onClick={() => setViewMode('cards')}
            >
              ▦ Box View
            </button>
            <button
              type="button"
              className={`unit-pill ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              ☰ Table
            </button>
          </div>

          <button
            type="button"
            className="weather-gps-btn"
            onClick={handleManualSync}
            disabled={syncing}
          >
            {syncing ? 'Syncing...' : '🔄 Sync Today’s Rates'}
          </button>
        </div>
      </div>

      {/* Filter & Search Panel */}
      <div className="prices-filter-card">
        <form onSubmit={handleSubmit} className="prices-filter-grid">
          <div className="pf-field">
            <label htmlFor="mp-commodity">Commodity / Crop</label>
            <input
              id="mp-commodity"
              type="text"
              placeholder="e.g., Toor Dal, Rice, Onion, Cotton..."
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
            />
          </div>

          <div className="pf-field">
            <label htmlFor="mp-district">District / Market</label>
            <input
              id="mp-district"
              type="text"
              list="district-suggestions"
              placeholder="e.g., Kalaburagi, Raichur, Bengaluru..."
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
            />
            <datalist id="district-suggestions">
              {[
                'Kalaburagi',
                'Raichur',
                'Bengaluru',
                'Bengaluru Rural',
                'Belagavi',
                'Bagalkot',
                'Ballari',
                'Bidar',
                'Vijayapura',
                'Davangere',
                'Dharwad',
                'Koppal',
                'Mandya',
                'Mysuru',
                'Yadgir',
                'Mumbai',
                'Pune',
                'Nashik',
                'Nagpur'
              ].map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>

          <div className="pf-field">
            <label htmlFor="mp-state">State</label>
            <select
              id="mp-state"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
            >
              {POPULAR_STATES.map((st) => (
                <option key={st || 'all'} value={st}>
                  {st || 'All States'}
                </option>
              ))}
            </select>
          </div>

          <div className="pf-actions">
            <button type="submit" className="prices-search-btn" disabled={loading}>
              {loading ? 'Searching...' : '🔍 Search Prices'}
            </button>
            {(commodity || district || stateFilter || selectedCategory !== 'All') && (
              <button type="button" className="prices-reset-btn" onClick={handleClear}>
                Reset
              </button>
            )}
          </div>
        </form>

        {/* Category Filter Tabs */}
        <div className="prices-chips-row">
          <span className="recent-label">Category:</span>
          <div className="recent-chips">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`quick-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Popular Commodity Quick Chips */}
        <div className="prices-chips-row">
          <span className="recent-label">Popular Crops:</span>
          <div className="recent-chips">
            {POPULAR_COMMODITIES.map((crop) => (
              <button
                key={crop}
                type="button"
                className={`quick-chip ${
                  commodity.toLowerCase() === crop.toLowerCase() ? 'active' : ''
                }`}
                onClick={() => handleQuickCommodity(crop)}
              >
                {crop}
              </button>
            ))}
          </div>
        </div>

        {recentSearches.length > 0 && (
          <div className="prices-chips-row">
            <span className="recent-label">Recent Searches:</span>
            <div className="recent-chips">
              {recentSearches.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="recent-chip"
                  onClick={() => {
                    setCommodity(item.commodity);
                    setDistrict(item.district);
                    setStateFilter(item.state);
                    fetchLivePrices({ ...item, category: selectedCategory }, false);
                  }}
                >
                  <span>📊</span>
                  <span className="recent-chip-name">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Market KPI Strip */}
      <div className="prices-kpi-grid">
        <div className="stat-card">
          <div className="stat-icon tone-emerald">🏪</div>
          <div className="stat-info">
            <h4>Mandis Shown</h4>
            <p>{stats.count} Entries</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon tone-sky">📈</div>
          <div className="stat-info">
            <h4>Average Modal</h4>
            <p>
              {formatVal(stats.avg)} {unitSuffix}
            </p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon tone-amber">⬆️</div>
          <div className="stat-info">
            <h4>Highest Rate</h4>
            <p>
              {stats.high ? `${formatVal(getMainPrice(stats.high))} (${stats.high.market})` : '—'}
            </p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon tone-emerald">⬇️</div>
          <div className="stat-info">
            <h4>Lowest Rate</h4>
            <p>
              {stats.low ? `${formatVal(getMainPrice(stats.low))} (${stats.low.market})` : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Results Area: Box Cards OR Table */}
      {loading ? (
        <div className="loading">⏳ Loading today’s mandi prices...</div>
      ) : prices.length === 0 ? (
        <div className="no-orders">
          <div className="no-orders-icon">🌾</div>
          <h3>No Live Arrivals Found for This Filter</h3>
          <p>
            Some mandis do not report arrivals for every commodity every day. Try clearing the district filter to view nearby mandis across {stateFilter || 'India'}.
          </p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {district && commodity && (
              <button
                type="button"
                className="order-now-btn"
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() => {
                  setDistrict('');
                  fetchLivePrices({ commodity, state: stateFilter, category: selectedCategory }, true);
                }}
              >
                Search "{commodity}" Across {stateFilter || 'All India'}
              </button>
            )}
            <button type="button" className="prices-reset-btn" onClick={handleClear}>
              Show All Mandis
            </button>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="price-boxes-grid">
          {prices.map((item, index) => {
            const imgSrc = getCropImage(item.crop);
            const modalQ = item.pricePerQuintal ?? Math.round((item.price || 0) * 100);
            const modalKg = item.pricePerKg ?? item.price ?? 0;

            return (
              <div key={`${item.crop}-${item.market}-${index}`} className="price-box-card">
                <div className="price-box-media">
                  {imgSrc ? (
                    <img src={imgSrc} alt={item.crop} loading="lazy" />
                  ) : (
                    <div className="price-box-botanical-fallback">
                      <span className="fallback-emoji">
                        {getCategoryFallbackIcon(item.category, item.crop)}
                      </span>
                      <span className="fallback-name">{item.crop}</span>
                    </div>
                  )}
                  <span className="price-box-cat">{item.category || 'Commodity'}</span>
                  <span
                    className={`price-box-src ${
                      item.source?.includes('Agmarknet')
                        ? 'gov'
                        : item.source?.includes('NaPanta')
                        ? 'napanta'
                        : 'admin'
                    }`}
                  >
                    {item.source?.includes('Agmarknet')
                      ? 'Agmarknet'
                      : item.source?.includes('NaPanta')
                      ? 'NaPanta'
                      : 'Admin Rate'}
                  </span>
                </div>

                <div className="price-box-body">
                  <div className="price-box-title-row">
                    <h4>{item.crop}</h4>
                    <span className="price-box-variety">
                      {item.variety && item.variety !== 'FAQ' ? item.variety : item.grade || 'Standard'}
                    </span>
                  </div>

                  <div className="price-box-rate-panel">
                    <div>
                      <span className="rate-label">Modal Price ({unitSuffix})</span>
                      <strong className="rate-main">
                        {formatVal(getMainPrice(item))} <span>{unitSuffix}</span>
                      </strong>
                    </div>
                    <div className="rate-alt-pill">
                      {unitMode === 'quintal'
                        ? `₹${Number(modalKg).toLocaleString('en-IN')} / kg`
                        : `₹${Number(modalQ).toLocaleString('en-IN')} / qtl`}
                    </div>
                  </div>

                  <div className="price-box-range">
                    <span>Min: {formatVal(getMinPrice(item))}</span>
                    <span>Max: {formatVal(getMaxPrice(item))}</span>
                  </div>

                  <div className="price-box-footer">
                    <div className="price-box-market">
                      <strong>🏪 {item.market}</strong>
                      <span>
                        {[item.district, item.state].filter(Boolean).join(', ')}
                      </span>
                    </div>
                    <span className="price-box-date">📅 {item.arrivalDate || 'Today'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>Commodity</th>
                <th>APMC / Market</th>
                <th>District &amp; State</th>
                <th>Min – Max ({unitSuffix})</th>
                <th>Modal Price</th>
                <th>Updated / Source</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((item, index) => (
                <tr key={`${item.crop}-${item.market}-${index}`}>
                  <td>
                    <div className="commodity-cell-flex">
                      {getCropImage(item.crop) ? (
                        <img
                          src={getCropImage(item.crop)}
                          alt={item.crop}
                          className="table-crop-thumb"
                        />
                      ) : (
                        <span className="commodity-emoji">
                          {getCategoryFallbackIcon(item.category, item.crop)}
                        </span>
                      )}
                      <div>
                        <div className="crop-name-cell">{item.crop}</div>
                        <div className="admin-subcell">
                          {item.variety && item.variety !== 'FAQ' ? item.variety : item.grade || 'Standard'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="crop-name-cell">{item.market}</td>
                  <td>
                    <div>{item.district || '—'}</div>
                    <div className="admin-subcell">{item.state}</div>
                  </td>
                  <td>
                    {formatVal(getMinPrice(item))} – {formatVal(getMaxPrice(item))}
                  </td>
                  <td>
                    <span className="modal-price-pill">
                      {formatVal(getMainPrice(item))} {unitSuffix}
                    </span>
                  </td>
                  <td>
                    <div className="crop-name-cell" style={{ fontSize: '13px' }}>
                      {item.arrivalDate || 'Today'}
                    </div>
                    <span
                      className={`source-tag ${
                        item.source?.includes('Agmarknet')
                          ? 'gov'
                          : item.source?.includes('NaPanta')
                          ? 'napanta'
                          : 'admin'
                      }`}
                    >
                      {item.source || 'Live Mandi'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Prices;
