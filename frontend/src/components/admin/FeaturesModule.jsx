import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { useSiteConfig } from '../../context/SiteConfigContext';

const TONE_OPTIONS = ['sky', 'emerald', 'amber', 'rose', 'teal', 'indigo'];

const FeaturesModule = ({ onNotify }) => {
  const { config, applyConfig } = useSiteConfig();
  const [features, setFeatures] = useState(config.features || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFeatures(config.features || []);
  }, [config.features]);

  const updateItem = (index, field, value) => {
    setFeatures((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('features', features);
      applyConfig(res.data.config);
      onNotify('success', 'Website sections & navigation updated live.');
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to update sections.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.resetConfigSection('features');
      applyConfig(res.data.config);
      onNotify('success', 'Website sections reset to default.');
    } catch {
      onNotify('error', 'Failed to reset sections.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>🧩 Website Sections &amp; Navigation</h3>
          <p>Toggle visibility, rename navbar labels, or customize Dashboard cards for every frontend page.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-btn-secondary" onClick={handleReset} disabled={saving}>
            Reset Default
          </button>
          <button type="button" className="admin-btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Sections'}
          </button>
        </div>
      </div>

      <div className="admin-cards-stack">
        {features.map((item, idx) => (
          <div key={item.key || idx} className={`feature-editor-card ${item.enabled === false ? 'disabled' : ''}`}>
            <div className="feature-editor-top">
              <div className="feature-editor-title">
                <span className="feature-preview-icon">{item.icon}</span>
                <div>
                  <strong>{item.title}</strong>
                  <span className="admin-route-chip">{item.path}</span>
                </div>
              </div>

              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={item.enabled !== false}
                  onChange={(e) => updateItem(idx, 'enabled', e.target.checked)}
                />
                <span>{item.enabled !== false ? 'Visible' : 'Hidden'}</span>
              </label>
            </div>

            <div className="feature-editor-grid">
              <div className="admin-field">
                <label>Card Title</label>
                <input
                  type="text"
                  value={item.title || ''}
                  onChange={(e) => updateItem(idx, 'title', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Navbar Label</label>
                <input
                  type="text"
                  value={item.navLabel || ''}
                  onChange={(e) => updateItem(idx, 'navLabel', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Badge Tag</label>
                <input
                  type="text"
                  value={item.tag || ''}
                  onChange={(e) => updateItem(idx, 'tag', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Icon (Emoji)</label>
                <input
                  type="text"
                  value={item.icon || ''}
                  onChange={(e) => updateItem(idx, 'icon', e.target.value)}
                />
              </div>
              <div className="admin-field">
                <label>Color Tone</label>
                <select
                  value={item.tone || 'emerald'}
                  onChange={(e) => updateItem(idx, 'tone', e.target.value)}
                >
                  {TONE_OPTIONS.map((tone) => (
                    <option key={tone} value={tone}>
                      {tone}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="admin-field" style={{ marginTop: '10px' }}>
              <label>Card Description</label>
              <input
                type="text"
                value={item.description || ''}
                onChange={(e) => updateItem(idx, 'description', e.target.value)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturesModule;
