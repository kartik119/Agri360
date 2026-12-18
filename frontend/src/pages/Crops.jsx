import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { cropAPI, weatherAPI } from '../utils/api';
import { getUser } from '../utils/auth';

const DISTRICT_CHIPS = [
  { label: 'Kalaburagi (Gulbarga)', value: 'Kalaburagi', soil: 'black' },
  { label: 'Raichur', value: 'Raichur', soil: 'black' },
  { label: 'Bengaluru', value: 'Bengaluru', soil: 'red' },
  { label: 'Belagavi', value: 'Belagavi', soil: 'black' },
  { label: 'Mandya', value: 'Mandya', soil: 'alluvial' },
  { label: 'Nashik', value: 'Nashik', soil: 'black' }
];

const SOIL_OPTIONS = [
  { id: 'black', label: 'Black Cotton Soil' },
  { id: 'red', label: 'Red Soil' },
  { id: 'alluvial', label: 'Alluvial Soil' },
  { id: 'loamy', label: 'Loamy Soil' },
  { id: 'clay', label: 'Clay Soil' },
  { id: 'sandy', label: 'Sandy Soil' }
];

const SEASONS = [
  { id: 'kharif', label: 'Kharif (Jun–Oct)', icon: '🌧️' },
  { id: 'rabi', label: 'Rabi (Nov–Mar)', icon: '❄️' },
  { id: 'zaid', label: 'Zaid (Apr–Jun)', icon: '☀️' }
];

const WATER_LEVELS = [
  { id: 'low', label: 'Low / Rainfed' },
  { id: 'medium', label: 'Medium / Borewell' },
  { id: 'high', label: 'High / Canal' }
];

const PREVIOUS_CROPS = [
  'Red Gram (Tur Dal)',
  'Paddy (Rice)',
  'Cotton',
  'Bengal Gram (Chana)',
  'Soybean',
  'Jowar (Sorghum)',
  'Maize',
  'Groundnut',
  'None'
];

const Crops = () => {
  const navigate = useNavigate();
  const user = getUser();
  const historyKey = `agri360_crop_plans_v2_${user?.id || 'guest'}`;
  const activeWeatherKey = `agri360_weather_active_${user?.id || 'guest'}`;

  const [formData, setFormData] = useState(() => {
    let defaultDistrict = 'Kalaburagi';
    let defaultVillage = '';
    try {
      const savedWx = JSON.parse(localStorage.getItem(activeWeatherKey) || 'null');
      if (savedWx?.name) {
        defaultVillage = savedWx.name;
        defaultDistrict = savedWx.region?.split(',')[0]?.trim() || savedWx.name;
      }
    } catch {
      // ignore
    }
    return {
      village: defaultVillage,
      district: defaultDistrict,
      state: '',
      soilType: 'black',
      season: 'kharif',
      waterAvailability: 'low',
      previousCrop: 'Red Gram (Tur Dal)',
      continueSame: true,
      desiredCrop: ''
    };
  });

  const [planHistory, setPlanHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(historyKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [error, setError] = useState('');

  const getCropIcon = (crop = '') => {
    const c = crop.toLowerCase();
    if (c.includes('paddy') || c.includes('rice') || c.includes('wheat') || c.includes('jowar') || c.includes('bajra') || c.includes('ragi')) return '🌾';
    if (c.includes('cotton')) return '🌸';
    if (c.includes('tur') || c.includes('red gram') || c.includes('chana') || c.includes('green gram') || c.includes('black gram') || c.includes('soybean')) return '🫘';
    if (c.includes('sunflower') || c.includes('safflower') || c.includes('mustard')) return '🌻';
    if (c.includes('maize')) return '🌽';
    if (c.includes('chilli')) return '🌶️';
    if (c.includes('potato')) return '🥔';
    if (c.includes('tomato')) return '🍅';
    if (c.includes('onion')) return '🧅';
    if (c.includes('groundnut')) return '🥜';
    if (c.includes('watermelon')) return '🍉';
    if (c.includes('cucumber')) return '🥒';
    if (c.includes('sugarcane')) return '🎋';
    return '🌱';
  };

  const runPlanner = useCallback(
    async (payload, save = true) => {
      setLoading(true);
      setError('');
      try {
        const res = await cropAPI.getRecommendations(payload);
        setResult(res.data);

        if (save) {
          const entry = {
            ...payload,
            resolvedDistrict: res.data?.location?.district || payload.district,
            savedAt: new Date().toISOString()
          };
          setPlanHistory((prev) => {
            const key = `${entry.village}-${entry.district}-${entry.season}-${entry.previousCrop}`.toLowerCase();
            const filtered = prev.filter(
              (p) => `${p.village}-${p.district}-${p.season}-${p.previousCrop}`.toLowerCase() !== key
            );
            const next = [entry, ...filtered].slice(0, 5);
            try {
              localStorage.setItem(historyKey, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        }
      } catch (err) {
        setError(err.response?.data?.msg || 'Failed to generate regional crop plan.');
      } finally {
        setLoading(false);
      }
    },
    [historyKey]
  );

  useEffect(() => {
    const initial = planHistory.length > 0 ? planHistory[0] : formData;
    setFormData(initial);
    runPlanner(initial, false);
  }, []);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await weatherAPI.getByCoords(pos.coords.latitude, pos.coords.longitude);
          const loc = res.data?.location || {};
          const regionParts = (loc.region || '').split(',').map((s) => s.trim());
          const detectedDistrict = regionParts[0] || loc.name || '';
          const detectedState = regionParts[regionParts.length - 1] || '';
          const next = {
            ...formData,
            village: loc.name || '',
            district: detectedDistrict,
            state: detectedState
          };
          setFormData(next);
          runPlanner(next, true);
        } catch {
          // ignore
        } finally {
          setDetectingLoc(false);
        }
      },
      () => setDetectingLoc(false),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runPlanner(formData, true);
  };

  const handleDistrictChip = (chip) => {
    const next = {
      ...formData,
      district: chip.value,
      village: '',
      soilType: chip.soil
    };
    setFormData(next);
    runPlanner(next, true);
  };

  return (
    <div className="container page-shell">
      <div className="page-header">
        <h2>🌱 Village &amp; District Crop Advisory</h2>
        <p>
          Enter your village or district, soil, water supply, and previous crop to get region-accurate crops with live APMC mandi prices.
        </p>
      </div>

      {/* Saved Recent Plans */}
      {planHistory.length > 0 && (
        <div className="crop-history-bar">
          <span className="recent-label">Recent Searches:</span>
          <div className="recent-chips">
            {planHistory.map((plan, idx) => (
              <button
                key={idx}
                type="button"
                className="recent-chip"
                onClick={() => {
                  setFormData(plan);
                  runPlanner(plan, false);
                }}
              >
                <span>📍</span>
                <span className="recent-chip-name">
                  {[plan.village, plan.resolvedDistrict || plan.district].filter(Boolean).join(', ') || 'My Field'}{' '}
                  • {plan.season.toUpperCase()}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Spacious Top Horizontal Planner Form */}
      <form onSubmit={handleSubmit} className="crops-top-planner">
        {/* Quick Regional Belt Chips */}
        <div className="belt-chips-bar">
          <span className="recent-label">Popular Regions:</span>
          <div className="recent-chips">
            {DISTRICT_CHIPS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`quick-chip ${
                  formData.district.toLowerCase() === chip.value.toLowerCase() ? 'active' : ''
                }`}
                onClick={() => handleDistrictChip(chip)}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="detect-village-btn"
            onClick={handleDetectLocation}
            disabled={detectingLoc}
          >
            {detectingLoc ? 'Detecting...' : '📍 Detect My Village'}
          </button>
        </div>

        {/* Row 1: Location + Soil + Season */}
        <div className="planner-row-grid four">
          <div className="cp-field">
            <label htmlFor="crop-village">🏘️ Village / Taluk</label>
            <input
              id="crop-village"
              type="text"
              placeholder="e.g., Afzalpur, Sindhanur, Vidyanagar..."
              value={formData.village}
              onChange={(e) => setFormData({ ...formData, village: e.target.value })}
            />
          </div>

          <div className="cp-field">
            <label htmlFor="crop-district">📍 District</label>
            <input
              id="crop-district"
              type="text"
              placeholder="e.g., Kalaburagi, Raichur, Bengaluru..."
              value={formData.district}
              onChange={(e) => setFormData({ ...formData, district: e.target.value })}
            />
          </div>

          <div className="cp-field">
            <label htmlFor="crop-soil">🌍 Soil Type</label>
            <select
              id="crop-soil"
              value={formData.soilType}
              onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
            >
              {SOIL_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="cp-field">
            <label>🌤️ Season</label>
            <div className="mini-pill-group">
              {SEASONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`mini-pill ${formData.season === s.id ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, season: s.id })}
                  title={s.label}
                >
                  {s.icon} {s.id.charAt(0).toUpperCase() + s.id.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Water + Previous Crop + Next Plan + Submit */}
        <div className="planner-row-grid four align-end">
          <div className="cp-field">
            <label>💧 Water Availability</label>
            <div className="mini-pill-group">
              {WATER_LEVELS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`mini-pill ${formData.waterAvailability === w.id ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, waterAvailability: w.id })}
                >
                  {w.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="cp-field">
            <label htmlFor="crop-prev">🔄 Previously Cultivated Crop</label>
            <select
              id="crop-prev"
              value={PREVIOUS_CROPS.includes(formData.previousCrop) ? formData.previousCrop : 'custom'}
              onChange={(e) => {
                const val = e.target.value;
                setFormData({
                  ...formData,
                  previousCrop: val === 'custom' ? '' : val
                });
              }}
            >
              {PREVIOUS_CROPS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="custom">Other (Type below)...</option>
            </select>
          </div>

          <div className="cp-field">
            <label htmlFor="crop-next">🌱 Next Crop Plan</label>
            <div className="next-plan-combo">
              <button
                type="button"
                className={`mini-pill ${formData.continueSame ? 'active' : ''}`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    continueSame: !prev.continueSame
                  }))
                }
                title="Keep growing your main regional crop with intercropping"
              >
                {formData.continueSame ? '✓ Continue Same Crop' : 'Switch / Custom'}
              </button>
              {!formData.continueSame && (
                <input
                  id="crop-next"
                  type="text"
                  placeholder="Type desired crop..."
                  value={formData.desiredCrop}
                  onChange={(e) => setFormData({ ...formData, desiredCrop: e.target.value })}
                />
              )}
            </div>
          </div>

          <div className="cp-field">
            <button type="submit" className="crop-plan-submit-btn" disabled={loading}>
              {loading ? 'Checking Data...' : '🌾 Get Regional Plan'}
            </button>
          </div>
        </div>
      </form>

      {error && <div className="error-message">{error}</div>}

      {/* Full-Width Results Dashboard */}
      {result && (
        <div className="crop-results">
          {/* Regional Belt & Live Mandi Strip */}
          <div className="regional-belt-banner">
            <div>
              <div className="belt-eyebrow">
                📍 {[result.location?.village, result.location?.district, result.location?.state]
                  .filter(Boolean)
                  .join(', ') || 'Regional Advisory'}
              </div>
              <h3>{result.location?.zone}</h3>
              {result.location?.dominantCrops && (
                <p>
                  <strong>Main Crops Grown Here:</strong> {result.location.dominantCrops}
                </p>
              )}
            </div>

            {result.mandiArrivals?.length > 0 && (
              <div className="live-mandi-box">
                <span className="live-mandi-title">
                  📊 Live {result.location?.district} Mandi Prices Today:
                </span>
                <div className="live-mandi-chips">
                  {result.mandiArrivals.slice(0, 5).map((m, i) => (
                    <span key={i} className="mandi-mini-pill">
                      {m.commodity}: <strong>₹{m.modalPrice.toLocaleString('en-IN')}/qtl</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Continuous / Planned Crop Verdict */}
          {result.plannedGuidance && (
            <div className={`desired-verdict-card tone-${result.plannedGuidance.tone}`}>
              <span className="verdict-eyebrow">
                Cultivation Plan • {result.plannedGuidance.crop}
              </span>
              <h3>{result.plannedGuidance.verdict}</h3>
              <p className="verdict-reason">{result.plannedGuidance.reason}</p>
              <ul className="verdict-steps">
                {result.plannedGuidance.actionSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 3-Column Recommended Regional Crops */}
          <div className="section-heading" style={{ marginTop: '20px' }}>
            <h3>✨ Recommended Crops for Your Area</h3>
            <p>
              Matched to your village/district growing belt, live mandi demand, and soil conditions
            </p>
          </div>

          <div className="crop-rich-grid">
            {(result.detailedRecommendations || []).map((item, idx) => (
              <div key={`${item.name}-${idx}`} className="crop-rich-card">
                <div className="crop-rich-top">
                  <div className="crop-rich-identity">
                    <span className="crop-rich-icon">{getCropIcon(item.name)}</span>
                    <div>
                      <h4>{item.name}</h4>
                      <span className="crop-category-tag">{item.category}</span>
                    </div>
                  </div>
                  <div className="match-score-pill">
                    <strong>{item.suitabilityScore}%</strong>
                    <span>Fit</span>
                  </div>
                </div>

                {item.liveMandiPrice && (
                  <div className="crop-live-price-tag">
                    💰 Live Rate: <strong>₹{item.liveMandiPrice.toLocaleString('en-IN')}/qtl</strong>{' '}
                    ({item.liveMandiMarket})
                  </div>
                )}

                <p className="crop-why-text">{item.whyRecommended}</p>

                <div className="crop-metrics-row">
                  <div className="crop-metric">
                    <span>Duration</span>
                    <strong>{item.duration}</strong>
                  </div>
                  <div className="crop-metric">
                    <span>Water</span>
                    <strong>{item.waterNeed}</strong>
                  </div>
                  <div className="crop-metric">
                    <span>Est. Yield</span>
                    <strong>{item.yieldEstimate}</strong>
                  </div>
                </div>

                <div className="crop-intercrop-box">
                  <strong>🌱 Intercrop / Rotation:</strong> {item.intercropTip}
                </div>

                <div className="crop-fert-box">
                  <strong>🧪 Fertilizer &amp; Care:</strong> {item.fertilizerTip}
                </div>

                <button
                  type="button"
                  className="crop-order-btn"
                  onClick={() => navigate('/order')}
                >
                  🛒 Order Seeds / Fertilizer →
                </button>
              </div>
            ))}
          </div>

          {/* Soil Preparation Checklist */}
          {result.soilCareChecklist?.length > 0 && (
            <div className="weather-advisory-card" style={{ marginTop: '22px' }}>
              <h3>📋 Village &amp; Soil Preparation Checklist</h3>
              <ul>
                {result.soilCareChecklist.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Crops;
