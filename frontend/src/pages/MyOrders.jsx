import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../utils/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      console.log('Fetching my orders...');
      const response = await orderAPI.getMyOrders();
      console.log('Fetched orders:', response.data);
      if (response.data && response.data.orders) {
        setOrders(response.data.orders);
      } else {
        setOrders([]);
      }
      setLoading(false);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load orders');
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'status-pending';
      case 'confirmed': return 'status-confirmed';
      case 'delivered': return 'status-delivered';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-pending';
    }
  };

  const getProductIcon = (type) => {
    switch (type.toLowerCase()) {
      case 'fertilizer': return '🌱';
      case 'pesticide': return '🐛';
      case 'seeds': return '🌾';
      case 'equipment': return '🚜';
      default: return '📦';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading-orders">⏳ Loading your orders...</div>
      </div>
    );
  }

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to cancel and remove this order?')) {
      try {
        await orderAPI.deleteOrder(orderId);
        setOrders(orders.filter(o => o.id !== orderId));
      } catch (err) {
        console.error('Error deleting order:', err);
        alert('Failed to delete the order.');
      }
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>📋 My Orders</h2>
        <p>View and track all your agricultural input orders</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="orders-stats">
        <div className="stat-box">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{orders.length}</h3>
            <p>Total Orders</p>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{orders.filter(o => o.status === 'pending').length}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-box">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{orders.filter(o => o.status === 'delivered').length}</h3>
            <p>Delivered</p>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <div className="no-orders-icon">📭</div>
          <h3>No Orders Yet</h3>
          <p>You haven't placed any orders yet. Start ordering agricultural inputs now!</p>
          <Link to="/order" className="order-now-btn">🛒 Place Your First Order</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-id-section">
                  <span className="order-icon">{getProductIcon(order.productType)}</span>
                  <div>
                    <h4>Order #{order.id}</h4>
                    <p className="order-date">📅 {formatDate(order.createdAt)}</p>
                  </div>
                </div>
                <div className="order-header-actions">
                  <span className={`order-status ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(order.id)}
                    className="order-remove-btn"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="order-body">
                <div className="order-detail-row">
                  <span className="detail-label">Product Type:</span>
                  <span className="detail-value">
                    {order.productType.charAt(0).toUpperCase() + order.productType.slice(1)}
                  </span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">Product Name:</span>
                  <span className="detail-value">{order.productName}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">Quantity:</span>
                  <span className="detail-value">{order.quantity} units</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">Contact:</span>
                  <span className="detail-value">📱 {order.contactNumber}</span>
                </div>
                <div className="order-detail-row">
                  <span className="detail-label">Delivery Address:</span>
                  <span className="detail-value">📍 {order.address}</span>
                </div>
              </div>

              <div className="order-footer">
                <div className="order-timeline">
                  {order.status === 'pending' && (
                    <p>⏳ Your order is being processed. We'll contact you soon.</p>
                  )}
                  {order.status === 'confirmed' && (
                    <p>✅ Order confirmed! Preparing for delivery.</p>
                  )}
                  {order.status === 'delivered' && (
                    <p>🎉 Order delivered successfully!</p>
                  )}
                  {order.status === 'cancelled' && (
                    <p>❌ This order has been cancelled.</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
