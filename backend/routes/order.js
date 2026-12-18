const express = require('express');
const router = express.Router();
const db = require('../models');
const Order = db.Order;
const User = db.User;
const auth = require('../middleware/auth');
const twilio = require('twilio');

// Initialize Twilio client
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

let twilioClient = null;
if (accountSid && authToken && accountSid !== 'your_account_sid_here') {
  twilioClient = twilio(accountSid, authToken);
  console.log('📱 Twilio SMS Client configured successfully');
} else {
  console.log('⚠️ Twilio SMS Client NOT configured. Please update .env');
}

// Create order
router.post('/', auth, async (req, res) => {
  try {
    const { productType, productName, quantity, contactNumber, customerEmail, address } = req.body;
    
    if (!productType || !productName || !quantity || !contactNumber || !customerEmail || !address) {
      return res.status(400).json({ msg: 'All fields including email are required to place an order' });
    }
    
    // Clean phone number
    const cleanPhone = contactNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      return res.status(400).json({ msg: 'Invalid phone number format. Please provide a valid number.' });
    }

    let calculatedPrice = parseInt(quantity) * 50; 
    
    // Create the order in database
    const order = await Order.create({
      userId: req.user.id,
      productType,
      productName,
      quantity: parseInt(quantity),
      contactNumber,
      address,
      price: calculatedPrice,
      status: 'pending'
    });
    
    // Return success to frontend (Frontend will handle WhatsApp redirect)
    return res.status(201).json({ 
      success: true, 
      order, 
      msg: 'Order placed successfully!' 
    });

  } catch (err) {
    console.error('❌ Order creation error in database:', err.message);
    res.status(500).json({ msg: 'Failed to save order to database' });
  }
});

// Delete an order (User can delete their own, Admin can delete any)
router.delete('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }

    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied to delete this order' });
    }

    await order.destroy();
    console.log(`✅ Order ${req.params.id} removed successfully`);
    res.json({ success: true, msg: 'Order removed successfully' });
  } catch (err) {
    console.error('❌ Order deletion error:', err.message);
    res.status(500).json({ msg: 'Failed to delete order' });
  }
});

// Get user's own orders (MUST be placed before /:id)
router.get('/my', auth, async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to fetch your orders' });
  }
});

// Get all orders (admin only)
router.get('/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied. Admin only.' });
    }
    const orders = await Order.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to fetch all orders' });
  }
});

// Get single order by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email']
      }]
    });
    
    if (!order) {
      return res.status(404).json({ msg: 'Order not found' });
    }
    
    if (order.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Access denied to this order' });
    }
    
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to fetch order details' });
  }
});

// Update order status (admin only)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ msg: 'Admin access required' });
    
    const { status } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ msg: 'Order not found' });
    
    order.status = status;
    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to update order status' });
  }
});

module.exports = router;
