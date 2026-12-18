import React, { useState, useEffect } from 'react';
import { orderAPI } from '../../utils/api';

const STATUS_OPTIONS = ['pending', 'confirmed', 'delivered', 'cancelled'];

const OrdersModule = ({ onNotify, onDataChanged }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderAPI.getAllOrders();
      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.orders || [];
      setOrders(data);
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => ((o.id || o._id) === orderId ? { ...o, status: nextStatus } : o))
      );
      onNotify('success', `Order #${orderId} marked as ${nextStatus}.`);
      onDataChanged?.();
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to update order status.');
    }
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm(`Delete order #${orderId}?`)) return;
    try {
      await orderAPI.deleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => (o.id || o._id) !== orderId));
      onNotify('success', `Order #${orderId} deleted.`);
      onDataChanged?.();
    } catch (err) {
      onNotify('error', err.response?.data?.msg || 'Failed to delete order.');
    }
  };

  const visibleOrders =
    filter === 'all' ? orders : orders.filter((o) => (o.status || 'pending') === filter);

  return (
    <div className="admin-module">
      <div className="admin-module-header">
        <div>
          <h3>📦 Orders Management</h3>
          <p>Track all customer input orders, update delivery status, or remove orders.</p>
        </div>
        <button type="button" className="admin-btn-secondary" onClick={fetchOrders}>
          Refresh
        </button>
      </div>

      <div className="mode-selector-bar">
        {['all', ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            type="button"
            className={`mode-pill ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)} (
            {status === 'all'
              ? orders.length
              : orders.filter((o) => o.status === status).length}
            )
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">Loading orders...</div>
      ) : (
        <div className="modern-table-container">
          <table className="modern-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-table-cell">
                    No orders match the selected filter.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((order) => {
                  const id = order.id || order._id;
                  return (
                    <tr key={id}>
                      <td>#{id}</td>
                      <td>
                        <div className="crop-name-cell">
                          {order.user?.name || order.userId?.name || 'User'}
                        </div>
                        <div className="admin-subcell">
                          {order.user?.email || order.userId?.email || ''}
                        </div>
                      </td>
                      <td>
                        <div className="crop-name-cell">{order.productName}</div>
                        <div className="admin-subcell">{order.productType}</div>
                      </td>
                      <td>{order.quantity}</td>
                      <td>{order.contactNumber}</td>
                      <td>
                        <select
                          className="table-select-input"
                          value={order.status || 'pending'}
                          onChange={(e) => handleStatusChange(id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn-danger-sm"
                          onClick={() => handleDelete(id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default OrdersModule;
