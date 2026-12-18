import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { useSiteConfig } from '../../context/SiteConfigContext';

const COLOR_PRESETS = [
  { name: 'Forest Emerald', primary: '#15803d', dark: '#0f3d22' },
  { name: 'Ocean Teal', primary: '#0f766e', dark: '#134e4a' },
  { name: 'Sky Drone', primary: '#0284c7', dark: '#0c4a6e' },
  { name: 'Harvest Amber', primary: '#b45309', dark: '#78350f' },
  { name: 'Botanical Olive', primary: '#4d7c0f', dark: '#365314' }
];

const BrandingModule = ({ onNotify }) => {
  const { config, applyConfig } = useSiteConfig();
  const [form, setForm] = useState(config.branding);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(config.branding);
  }, [config.branding]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('error', 'Please select a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      onNotify('error', 'Logo image must be under 2.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({ ...prev, logoUrl: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('branding', form);
      applyConfig(res.data.config);
      onNotify('success', 'Branding, logo, and theme updated live across the website.');
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to save branding.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.resetConfigSection('branding');
      applyConfig(res.data.config);
      onNotify('success', 'Branding reset to default.');
    } catch (err) {
      onNotify('error', 'Failed to reset branding.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>🎨 Branding, Logo &amp; Theme</h3>
          <p>Customize the site logo, title, tagline, dashboard hero copy, and accent colors.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={handleReset} disabled={saving}>
          Reset Default
        </button>
      </div>

      <div className="admin-split-grid">
        <form onSubmit={handleSave} className="admin-form-card">
          <div className="admin-field">
            <label>Website Name</label>
            <input
              type="text"
              name="siteName"
              value={form.siteName || ''}
              onChange={handleChange}
              required
            />
          </div>

          <div className="admin-field">
            <label>Brand Tagline</label>
            <input
              type="text"
              name="tagline"
              value={form.tagline || ''}
              onChange={handleChange}
            />
          </div>

          <div className="admin-field">
            <label>Upload New Logo Image</label>
            <div className="logo-upload-row">
              <label className="admin-upload-btn">
                📁 Choose Logo File
                <input type="file" accept="image/*" onChange={handleLogoUpload} hidden />
              </label>
              <span className="admin-hint">or paste image URL below</span>
            </div>
            <input
              type="text"
              name="logoUrl"
              value={form.logoUrl || ''}
              onChange={handleChange}
              placeholder="/agri360-logo.jpg or https://..."
            />
          </div>

          <div className="admin-field">
            <label>Dashboard Hero Greeting</label>
            <input
              type="text"
              name="heroTitle"
              value={form.heroTitle || ''}
              onChange={handleChange}
            />
          </div>

          <div className="admin-field">
            <label>Dashboard Hero Subtitle</label>
            <textarea
              name="heroSubtitle"
              rows="3"
              value={form.heroSubtitle || ''}
              onChange={handleChange}
            />
          </div>

          <div className="admin-field">
            <label>Theme Color Presets</label>
            <div className="color-preset-row">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  className={`color-preset-chip ${form.primaryColor === preset.primary ? 'active' : ''}`}
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      primaryColor: preset.primary,
                      primaryDark: preset.dark
                    }))
                  }
                >
                  <span className="preset-dot" style={{ background: preset.primary }} />
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="admin-two-col">
            <div className="admin-field">
              <label>Primary Color</label>
              <input
                type="color"
                name="primaryColor"
                value={form.primaryColor || '#15803d'}
                onChange={handleChange}
                className="color-picker-input"
              />
            </div>
            <div className="admin-field">
              <label>Deep Accent Color</label>
              <input
                type="color"
                name="primaryDark"
                value={form.primaryDark || '#0f3d22'}
                onChange={handleChange}
                className="color-picker-input"
              />
            </div>
          </div>

          <button type="submit" className="admin-btn-primary" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Branding Live'}
          </button>
        </form>

        {/* Live Preview Card */}
        <div className="admin-preview-card">
          <h4>Live Brand Preview</h4>
          <div
            className="brand-preview-banner"
            style={{
              background: `linear-gradient(135deg, ${form.primaryDark || '#0f3d22'} 0%, ${form.primaryColor || '#15803d'} 100%)`
            }}
          >
            <div className="preview-logo-circle">
              <img src={form.logoUrl || '/agri360-logo.jpg'} alt="Logo Preview" />
            </div>
            <span className="preview-pill">{form.tagline || 'Smart Farming'}</span>
            <h3>{form.siteName || 'Agri 360'}</h3>
            <p>{form.heroSubtitle}</p>
          </div>
          <p className="admin-hint" style={{ marginTop: '12px' }}>
            Changes saved here immediately update the Navbar, Login, Register, and Dashboard pages.
          </p>
        </div>
      </div>
    </div>
  );
};

export default BrandingModule;
