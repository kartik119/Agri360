import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { useSiteConfig } from '../../context/SiteConfigContext';

const EMPTY_DISEASE = {
  key: '',
  name: '',
  severity: 'Medium',
  scientificName: '',
  symptoms: '',
  causes: '',
  affectedCropsText: '',
  organicSolutionsText: '',
  prevention: '',
  treatmentDuration: '',
  yield_impact: ''
};

const DiseasesModule = ({ onNotify }) => {
  const { config, applyConfig } = useSiteConfig();
  const [diseases, setDiseases] = useState(config.diseases || {});
  const [editingKey, setEditingKey] = useState(null);
  const [form, setForm] = useState(EMPTY_DISEASE);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDiseases(config.diseases || {});
  }, [config.diseases]);

  const startEdit = (key) => {
    const item = diseases[key];
    setEditingKey(key);
    setForm({
      key,
      name: item.name || '',
      severity: item.severity || 'Medium',
      scientificName: item.scientificName || '',
      symptoms: item.symptoms || '',
      causes: item.causes || '',
      affectedCropsText: (item.affectedCrops || []).join(', '),
      organicSolutionsText: (item.organicSolutions || []).join(', '),
      prevention: item.prevention || '',
      treatmentDuration: item.treatmentDuration || '',
      yield_impact: item.yield_impact || ''
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const slug = (editingKey || form.key || form.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    if (!slug || !form.name.trim()) {
      onNotify('error', 'Disease name and key are required.');
      return;
    }

    const existing = diseases[slug] || {};
    const nextEntry = {
      name: form.name.trim(),
      severity: form.severity,
      scientificName: form.scientificName.trim() || 'N/A',
      symptoms: form.symptoms.trim(),
      causes: form.causes.trim(),
      affectedCrops: form.affectedCropsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      pesticides: existing.pesticides || [],
      organicSolutions: form.organicSolutionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      prevention: form.prevention.trim(),
      treatmentDuration: form.treatmentDuration.trim() || '1-2 weeks',
      yield_impact: form.yield_impact.trim() || 'Varies by severity'
    };

    const updated = { ...diseases, [slug]: nextEntry };
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('diseases', updated);
      applyConfig(res.data.config);
      setDiseases(updated);
      setEditingKey(null);
      setForm(EMPTY_DISEASE);
      onNotify('success', `Saved disease profile "${nextEntry.name}".`);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to save disease profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (key) => {
    if (key === 'healthy') {
      onNotify('error', 'The "healthy" baseline profile cannot be deleted.');
      return;
    }
    const updated = { ...diseases };
    delete updated[key];
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('diseases', updated);
      applyConfig(res.data.config);
      setDiseases(updated);
      onNotify('success', `Removed "${key}".`);
    } catch {
      onNotify('error', 'Failed to delete disease.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.resetConfigSection('diseases');
      applyConfig(res.data.config);
      setEditingKey(null);
      setForm(EMPTY_DISEASE);
      onNotify('success', 'Disease knowledge base reset to default.');
    } catch {
      onNotify('error', 'Failed to reset diseases.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>🔬 Disease Knowledge Base</h3>
          <p>Manage crop disease profiles, symptoms, organic remedies, and prevention tips used by AI Leaf Scan.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={handleReset} disabled={saving}>
          Reset Default
        </button>
      </div>

      <div className="admin-split-grid">
        <form onSubmit={handleSave} className="admin-form-card">
          <h4>{editingKey ? `Editing: ${diseases[editingKey]?.name}` : 'Add New Disease Profile'}</h4>

          <div className="admin-two-col">
            <div className="admin-field">
              <label>Disease Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Early Blight"
                required
              />
            </div>
            <div className="admin-field">
              <label>Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="None">None</option>
              </select>
            </div>
          </div>

          <div className="admin-two-col">
            <div className="admin-field">
              <label>Scientific Name</label>
              <input
                type="text"
                value={form.scientificName}
                onChange={(e) => setForm({ ...form, scientificName: e.target.value })}
                placeholder="e.g., Alternaria solani"
              />
            </div>
            <div className="admin-field">
              <label>Treatment Duration</label>
              <input
                type="text"
                value={form.treatmentDuration}
                onChange={(e) => setForm({ ...form, treatmentDuration: e.target.value })}
                placeholder="e.g., 2-3 weeks"
              />
            </div>
          </div>

          <div className="admin-field">
            <label>Symptoms</label>
            <textarea
              rows="2"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              required
            />
          </div>

          <div className="admin-field">
            <label>Causes</label>
            <textarea
              rows="2"
              value={form.causes}
              onChange={(e) => setForm({ ...form, causes: e.target.value })}
            />
          </div>

          <div className="admin-field">
            <label>Affected Crops (comma-separated)</label>
            <input
              type="text"
              value={form.affectedCropsText}
              onChange={(e) => setForm({ ...form, affectedCropsText: e.target.value })}
              placeholder="Tomato, Potato, Wheat"
            />
          </div>

          <div className="admin-field">
            <label>Organic Solutions (comma-separated)</label>
            <input
              type="text"
              value={form.organicSolutionsText}
              onChange={(e) => setForm({ ...form, organicSolutionsText: e.target.value })}
              placeholder="Neem oil spray, Baking soda solution"
            />
          </div>

          <div className="admin-field">
            <label>Prevention</label>
            <textarea
              rows="2"
              value={form.prevention}
              onChange={(e) => setForm({ ...form, prevention: e.target.value })}
            />
          </div>

          <div className="admin-header-actions">
            {editingKey && (
              <button
                type="button"
                className="admin-btn-secondary"
                onClick={() => {
                  setEditingKey(null);
                  setForm(EMPTY_DISEASE);
                }}
              >
                Cancel Edit
              </button>
            )}
            <button type="submit" className="admin-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingKey ? 'Update Profile' : '+ Add Disease Profile'}
            </button>
          </div>
        </form>

        <div className="admin-cards-stack">
          {Object.entries(diseases).map(([key, item]) => (
            <div key={key} className="rule-card">
              <div className="rule-card-header">
                <div>
                  <strong>{item.name}</strong>{' '}
                  <span className={`severity-tag ${(item.severity || 'medium').toLowerCase()}`}>
                    {item.severity}
                  </span>
                </div>
                <div className="admin-header-actions">
                  <button
                    type="button"
                    className="admin-btn-secondary-sm"
                    onClick={() => startEdit(key)}
                  >
                    Edit
                  </button>
                  {key !== 'healthy' && (
                    <button
                      type="button"
                      className="admin-btn-danger-sm"
                      onClick={() => handleDelete(key)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
              <p className="admin-subcell" style={{ marginTop: '6px' }}>
                <em>{item.scientificName}</em> — {item.symptoms}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DiseasesModule;
