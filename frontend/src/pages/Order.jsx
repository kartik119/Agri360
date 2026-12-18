import React, { useState } from 'react';
import { orderAPI } from '../utils/api';

const Order = () => {
  const [formData, setFormData] = useState({
    productType: '',
    productName: '',
    quantity: '',
    contactNumber: '',
    customerEmail: '',
    address: ''
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear errors when user starts typing
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleProductTypeChange = (type) => {
    setFormData({ ...formData, productType: type });
    if (error) setError('');
    if (success) setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.productType) {
      setError('Please select a product type');
      return;
    }

    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      console.log('Submitting order:', formData); // Debug log
      const response = await orderAPI.createOrder(formData);
      console.log('Order created:', response.data); // Debug log
      
      const successMsg = response.data.msg || '✅ Order placed successfully! We will contact you soon.';
      setSuccess(successMsg);
      
      // WhatsApp Auto-Formatting
      const cleanPhone = formData.contactNumber.replace(/\D/g, '');
      const waNumber = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
      const waMessage = `*Agri360 Order Confirmation* 🌿\n\nHi! Your order has been placed successfully.\n\n*Product:* ${formData.productName}\n*Quantity:* ${formData.quantity} units\n*Total Estimate:* ₹${parseInt(formData.quantity) * 50}\n*Delivery Address:* ${formData.address}\n\nThank you for choosing Agri360!`;
      const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`;
      
      setFormData(prev => ({ ...prev, whatsappLink: waLink }));

      // Reset form but keep the whatsappLink in the UI
      setFormData({
        productType: '',
        productName: '',
        quantity: '',
        contactNumber: '',
        customerEmail: '',
        address: '',
        whatsappLink: waLink
      });

      // Clear success message after 10 seconds
      setTimeout(() => {
        setSuccess('');
        setFormData(prev => ({ ...prev, whatsappLink: '' }));
      }, 10000);
      
    } catch (err) {
      console.error('Order error:', err); // Debug log
      const errorMsg = err.response?.data?.msg || '❌ Failed to place order. Please try again.';
      setError(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const productIcons = {
    fertilizer: '🌱',
    pesticide: '🐛',
    seeds: '🌾',
    equipment: '🚜'
  };

  return (
    <div className="container">
      <div className="page-header">
        <h2>🛒 Order Agricultural Inputs</h2>
        <p>Order quality fertilizers, pesticides, seeds, and equipment</p>
      </div>

      <div className="order-form-card">
        {success && (
          <div className="success-message-big">
            <div>{success}</div>
            {formData.whatsappLink && (
              <a
                href={formData.whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="whatsapp-cta-btn"
              >
                📱 Send Confirmation via WhatsApp
              </a>
            )}
          </div>
        )}
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Product Type Selection */}
          <div className="form-section-title">
            <h4>1️⃣ Select Product Type *</h4>
          </div>
          <div className="order-type-grid">
            {Object.entries(productIcons).map(([type, icon]) => (
              <div
                key={type}
                className={`order-type-card ${formData.productType === type ? 'selected' : ''}`}
                onClick={() => handleProductTypeChange(type)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleProductTypeChange(type);
                  }
                }}
              >
                <div className="type-icon">{icon}</div>
                <div className="type-name">{type.charAt(0).toUpperCase() + type.slice(1)}</div>
                <input
                  type="radio"
                  name="productType"
                  value={type}
                  checked={formData.productType === type}
                  onChange={() => handleProductTypeChange(type)}
                  style={{ display: 'none' }}
                />
              </div>
            ))}
          </div>

          {/* Product Details */}
          <div className="form-section-title">
            <h4>2️⃣ Product Details *</h4>
          </div>
          <div className="order-input-group">
            <label>📦 Product Name *</label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="e.g., Urea Fertilizer, NPK 10-26-26"
              required
            />
          </div>

          <div className="order-input-group">
            <label>🔢 Quantity (in kg or units) *</label>
            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              placeholder="Enter quantity"
              min="1"
              required
            />
          </div>

          {/* Contact Information */}
          <div className="form-section-title">
            <h4>3️⃣ Contact & Delivery Details *</h4>
          </div>
          <div className="order-input-group">
            <label>📱 Contact Number *</label>
            <input
              type="tel"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              placeholder="Enter your phone number"
              pattern="[0-9]{10}"
              title="Please enter a valid 10-digit phone number"
              required
            />
          </div>

          <div className="order-input-group">
            <label>📧 Email Address (For Order Confirmation) *</label>
            <input
              type="email"
              name="customerEmail"
              value={formData.customerEmail}
              onChange={handleChange}
              placeholder="Enter your email address to receive order details"
              required
            />
          </div>

          <div className="order-input-group">
            <label>📍 Delivery Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter your complete delivery address including village/city, district, state, PIN code"
              rows="4"
              required
            />
          </div>

          <button 
            type="submit" 
            className="order-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? '⏳ Placing Order...' : '🚀 Place Order Now'}
          </button>
        </form>

        <div className="order-note">
          <strong>📝 Note:</strong> After placing your order, our team will contact you within 24 hours to confirm details and delivery schedule.
        </div>
      </div>
    </div>
  );
};

export default Order;
