import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { useSiteConfig } from '../../context/SiteConfigContext';

const CropsModule = ({ onNotify }) => {
  const { config, applyConfig } = useSiteConfig();
  const [rules, setRules] = useState(config.cropRules || {});
  const [newSoil, setNewSoil] = useState('');
  const [newSeason, setNewSeason] = useState('');
  const [newCropsText, setNewCropsText] = useState('');
  const [cropInputs, setCropInputs] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setRules(config.cropRules || {});
  }, [config.cropRules]);

  const persistRules = async (updatedRules, successMsg) => {
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('cropRules', updatedRules);
      applyConfig(res.data.config);
      setRules(updatedRules);
      onNotify('success', successMsg);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to update crop rules.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    const soil = newSoil.trim().toLowerCase();
    const season = newSeason.trim().toLowerCase();
    const crops = newCropsText
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    if (!soil || !season || crops.length === 0) {
      onNotify('error', 'Enter soil type, season, and at least one crop.');
      return;
    }

    const key = `${soil}-${season}`;
    const updated = { ...rules, [key]: crops };
    await persistRules(updated, `Rule "${key}" saved.`);
    setNewSoil('');
    setNewSeason('');
    setNewCropsText('');
  };

  const handleAddCropToRule = async (key) => {
    const val = (cropInputs[key] || '').trim();
    if (!val) return;
    const existing = rules[key] || [];
    if (existing.includes(val)) return;
    const updated = { ...rules, [key]: [...existing, val] };
    await persistRules(updated, `Added "${val}" to ${key}.`);
    setCropInputs((prev) => ({ ...prev, [key]: '' }));
  };

  const handleRemoveCropFromRule = async (key, cropToRemove) => {
    const updated = {
      ...rules,
      [key]: (rules[key] || []).filter((c) => c !== cropToRemove)
    };
    await persistRules(updated, `Removed "${cropToRemove}" from ${key}.`);
  };

  const handleDeleteRule = async (key) => {
    const updated = { ...rules };
    delete updated[key];
    await persistRules(updated, `Deleted rule "${key}".`);
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.resetConfigSection('cropRules');
      applyConfig(res.data.config);
      onNotify('success', 'Crop rules reset to default.');
    } catch {
      onNotify('error', 'Failed to reset crop rules.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>🌾 Crop Recommendations Manager</h3>
          <p>Manage soil + season crop pairings shown on the Crop Recommendations page.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={handleReset} disabled={saving}>
          Reset Default
        </button>
      </div>

      <form onSubmit={handleAddRule} className="admin-inline-form">
        <input
          type="text"
          placeholder="Soil type (e.g., clay, black)"
          value={newSoil}
          onChange={(e) => setNewSoil(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Season (e.g., summer, monsoon)"
          value={newSeason}
          onChange={(e) => setNewSeason(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Crops comma-separated (e.g., Rice, Cotton)"
          value={newCropsText}
          onChange={(e) => setNewCropsText(e.target.value)}
          required
        />
        <button type="submit" className="admin-btn-primary" disabled={saving}>
          + Add / Update Rule
        </button>
      </form>

      <div className="admin-rules-grid">
        {Object.entries(rules).map(([key, crops]) => {
          const [soil, season] = key.split('-');
          return (
            <div key={key} className="rule-card">
              <div className="rule-card-header">
                <div>
                  <span className="rule-badge">{soil}</span>
                  <span className="rule-badge alt">{season}</span>
                </div>
                <button
                  type="button"
                  className="admin-btn-danger-sm"
                  onClick={() => handleDeleteRule(key)}
                  disabled={saving}
                >
                  Delete
                </button>
              </div>

              <div className="rule-crops-list">
                {crops.map((crop) => (
                  <span key={crop} className="crop-chip">
                    {crop}
                    <button
                      type="button"
                      onClick={() => handleRemoveCropFromRule(key, crop)}
                      aria-label={`Remove ${crop}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="rule-add-row">
                <input
                  type="text"
                  placeholder="Add crop..."
                  value={cropInputs[key] || ''}
                  onChange={(e) => setCropInputs((prev) => ({ ...prev, [key]: e.target.value }))}
                />
                <button
                  type="button"
                  className="admin-btn-secondary-sm"
                  onClick={() => handleAddCropToRule(key)}
                  disabled={saving}
                >
                  Add
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CropsModule;
