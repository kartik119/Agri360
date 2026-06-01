import React, { useEffect, useState } from 'react';
import { getMarketPrices } from '../services/api';
import '../css/Table.css';

const MarketPrices = () => {
  const [prices, setPrices] = useState([]);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await getMarketPrices();
        console.log('Response:', response); // Debug
        setPrices(response.data);
      } catch (err) {
        console.error('Error:', err);
      }
    };
    fetchPrices();
  }, []);

  return (
    <div className="container">
      <h2 className="page-title">Market Prices</h2>
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Crop</th>
              <th>Price</th>
              <th>Unit</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {prices.length > 0 ? (
              prices.map((item, index) => (
                <tr key={index}>
                  <td>{item.crop}</td>
                  <td>₹{item.price}</td>
                  <td>{item.unit}</td>
                  <td>{item.location}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{textAlign: 'center'}}>Loading prices...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MarketPrices;
