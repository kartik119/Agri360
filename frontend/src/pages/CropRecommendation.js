import React, { useState } from 'react';
import { getCropRecommendation } from '../services/api';
import '../css/Form.css';
import '../css/Table.css';

const CropRecommendation = () => {
  const [formData, setFormData] = useState({ soilType: 'clay', region: 'tropical' });
  const [crops, setCrops] = useState([]);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      console.log('Sending:', formData); // Debug
      const response = await getCropRecommendation(formData);
      console.log('Received:', response.data); // Debug
      setCrops(response.data.crops);
    } catch (err) {
      console.error('Error:', err);
      setError('Failed to get recommendations');
    }
  };

  return (
    <div className="container">
      <h2 className="page-title">Crop Recommendation</h2>
      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Soil Type</label>
            <select
              name="soilType"
              className="form-select"
              value={formData.soilType}
              onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
            >
              <option value="clay">Clay</option>
              <option value="loam">Loam</option>
              <option value="sandy">Sandy</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Region/Climate</label>
            <select
              name="region"
              className="form-select"
              value={formData.region}
              onChange={(e) => setFormData({ ...formData, region: e.target.value })}
            >
              <option value="tropical">Tropical</option>
              <option value="temperate">Temperate</option>
              <option value="arid">Arid</option>
            </select>
          </div>
          <button type="submit" className="form-button">Get Recommendations</button>
        </form>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      {crops.length > 0 && (
        <div className="crop-list">
          <h3>Recommended Crops:</h3>
          <ul>
            {crops.map((crop, index) => (
              <li key={index}>{crop}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CropRecommendation;
