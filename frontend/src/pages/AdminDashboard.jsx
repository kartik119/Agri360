import React, { useState, useEffect } from 'react';
import { orderAPI } from '../utils/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderAPI.getAllOrders();
        setOrders(response.data?.orders || response.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const activityData = [
    { name: 'Mon', users: 400, queries: 240 },
    { name: 'Tue', users: 300, queries: 139 },
    { name: 'Wed', users: 200, queries: 980 },
    { name: 'Thu', users: 278, queries: 390 },
    { name: 'Fri', users: 189, queries: 480 },
    { name: 'Sat', users: 239, queries: 380 },
    { name: 'Sun', users: 349, queries: 430 },
  ];

  if (loading) return <div className="loading">⏳ Loading Dashboard...</div>;

  return (
    <div className="container">
      <div className="page-header">
        <h2>👨‍🌾 Admin Dashboard</h2>
        <p>Manage platform activity, orders, and view analytics</p>
      </div>

      <div className="dashboard-stats" style={{ marginBottom: '30px' }}>
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h4>Total Users</h4>
            <p>1,245</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h4>Active Orders</h4>
            <p>{orders.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-info">
            <h4>Market Prices</h4>
            <p>156</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔔</div>
          <div className="stat-info">
            <h4>Alerts Sent</h4>
            <p>45</p>
          </div>
        </div>
      </div>

      <div className="grid" style={{ marginBottom: '40px' }}>
        <div className="card">
          <h3>User Activity (Weekly)</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={3} name="Active Users" />
                <Line type="monotone" dataKey="queries" stroke="#10b981" strokeWidth={3} name="Voice Queries" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="card">
          <h3>Disease Detections</h3>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Tomato', count: 120 },
                { name: 'Potato', count: 80 },
                { name: 'Wheat', count: 50 },
                { name: 'Rice', count: 90 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#2d7a3e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Recent Orders</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Contact</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, i) => (
                <tr key={order._id || i}>
                  <td>{order.userId?.name || 'Unknown'}</td>
                  <td>{order.userId?.email || 'N/A'}</td>
                  <td>{order.productName}</td>
                  <td>{order.quantity}</td>
                  <td>{order.contactNumber}</td>
                  <td>{order.status || 'Pending'}</td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
