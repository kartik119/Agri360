import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../utils/api';
import { useSiteConfig } from '../../context/SiteConfigContext';

const PricesModule = ({ onNotify }) => {
  const { config, applyConfig } = useSiteConfig();
  const [marketConfig, setMarketConfig] = useState(
    config.marketConfig || { mode: 'merge', items: [] }
  );
  const [newItem, setNewItem] = useState({
    crop: '',
    price: '',
    unit: 'kg',
    market: '',
    state: ''
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config.marketConfig) {
      setMarketConfig(config.marketConfig);
    }
  }, [config.marketConfig]);

  const persistMarket = async (updated, msg) => {
    setSaving(true);
    try {
      const res = await adminAPI.updateConfigSection('marketConfig', updated);
      applyConfig(res.data.config);
      setMarketConfig(updated);
      onNotify('success', msg);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to save market prices.');
    } finally {
      setSaving(false);
    }
  };

  const handleModeChange = async (mode) => {
    await persistMarket(
      { ...marketConfig, mode },
      `Market source switched to "${mode === 'custom_only' ? 'Custom Prices Only' : 'Merge Custom + Govt API'}".`
    );
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    const priceNum = parseFloat(newItem.price);
    if (!newItem.crop.trim() || Number.isNaN(priceNum) || priceNum <= 0) {
      onNotify('error', 'Provide valid crop name and positive price.');
      return;
    }

    const item = {
      crop: newItem.crop.trim(),
      price: priceNum,
      unit: newItem.unit.trim() || 'kg',
      market: newItem.market.trim() || 'Local Mandi',
      state: newItem.state.trim() || 'India'
    };

    const filtered = (marketConfig.items || []).filter(
      (i) => i.crop.toLowerCase() !== item.crop.toLowerCase()
    );
    const updated = { ...marketConfig, items: [item, ...filtered] };
    await persistMarket(updated, `Saved price for ${item.crop}.`);
    setNewItem({ crop: '', price: '', unit: 'kg', market: '', state: '' });
  };

  const handlePriceEdit = (index, value) => {
    const num = parseFloat(value);
    setMarketConfig((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, price: Number.isNaN(num) ? 0 : num } : item
      )
    }));
  };

  const handleSaveAll = async () => {
    await persistMarket(marketConfig, 'Market prices saved.');
  };

  const handleDeleteItem = async (index) => {
    const updated = {
      ...marketConfig,
      items: marketConfig.items.filter((_, i) => i !== index)
    };
    await persistMarket(updated, 'Price entry removed.');
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const res = await adminAPI.resetConfigSection('marketConfig');
      applyConfig(res.data.config);
      onNotify('success', 'Market prices reset to default.');
    } catch {
      onNotify('error', 'Failed to reset market prices.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>💰 Market Prices Manager</h3>
          <p>Override or manage mandi prices displayed on the Market Prices page.</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-btn-secondary" onClick={handleReset} disabled={saving}>
            Reset Default
          </button>
          <button type="button" className="admin-btn-primary" onClick={handleSaveAll} disabled={saving}>
            Save Changes
          </button>
        </div>
      </div>

      <div className="mode-selector-bar">
        <span>Data Source Mode:</span>
        <button
          type="button"
          className={`mode-pill ${marketConfig.mode !== 'custom_only' ? 'active' : ''}`}
          onClick={() => handleModeChange('merge')}
        >
          Merge Custom + Govt API
        </button>
        <button
          type="button"
          className={`mode-pill ${marketConfig.mode === 'custom_only' ? 'active' : ''}`}
          onClick={() => handleModeChange('custom_only')}
        >
          Custom Admin Prices Only
        </button>
      </div>

      <form onSubmit={handleAddItem} className="admin-inline-form">
        <input
          type="text"
          placeholder="Crop Name (e.g., Rice)"
          value={newItem.crop}
          onChange={(e) => setNewItem({ ...newItem, crop: e.target.value })}
          required
        />
        <input
          type="number"
          step="0.1"
          min="0.1"
          placeholder="Price (₹)"
          value={newItem.price}
          onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Unit (kg / quintal)"
          value={newItem.unit}
          onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
        />
        <input
          type="text"
          placeholder="Mandi / Market"
          value={newItem.market}
          onChange={(e) => setNewItem({ ...newItem, market: e.target.value })}
        />
        <button type="submit" className="admin-btn-primary" disabled={saving}>
          + Add / Update Price
        </button>
      </form>

      <div className="modern-table-container">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Crop</th>
              <th>Price (₹)</th>
              <th>Unit</th>
              <th>Market</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(marketConfig.items || []).map((item, idx) => (
              <tr key={`${item.crop}-${idx}`}>
                <td className="crop-name-cell">{item.crop}</td>
                <td>
                  <input
                    type="number"
                    step="0.1"
                    className="table-inline-input"
                    value={item.price}
                    onChange={(e) => handlePriceEdit(idx, e.target.value)}
                  />
                </td>
                <td>{item.unit}</td>
                <td>{item.market}</td>
                <td>
                  <button
                    type="button"
                    className="admin-btn-danger-sm"
                    onClick={() => handleDeleteItem(idx)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PricesModule;
