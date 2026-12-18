const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../models');
const auth = require('../middleware/auth');
const { DEFAULT_CONFIG, getFullPublicConfig } = require('../utils/siteConfigDefaults');

const ALLOWED_SECTIONS = ['branding', 'features', 'cropRules', 'marketConfig', 'diseases'];
const ALLOWED_ROLES = ['farmer', 'expert', 'admin'];

const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Access denied. Admin role required.' });
  }
  next();
};

// GET /api/admin/overview - Dashboard summary metrics & config
router.get('/overview', auth, requireAdmin, async (req, res) => {
  try {
    const [usersCount, orders, config] = await Promise.all([
      db.User.count(),
      db.Order.findAll({ attributes: ['id', 'status', 'price'] }),
      getFullPublicConfig(db.SiteConfig)
    ]);

    const orderStats = {
      total: orders.length,
      pending: orders.filter((o) => o.status === 'pending').length,
      confirmed: orders.filter((o) => o.status === 'confirmed').length,
      delivered: orders.filter((o) => o.status === 'delivered').length,
      cancelled: orders.filter((o) => o.status === 'cancelled').length
    };

    res.json({
      success: true,
      stats: {
        usersCount,
        orderStats,
        activeFeaturesCount: (config.features || []).filter((f) => f.enabled !== false).length,
        cropRulesCount: Object.keys(config.cropRules || {}).length,
        marketItemsCount: (config.marketConfig?.items || []).length,
        diseasesCount: Object.keys(config.diseases || {}).length
      }
    });
  } catch (err) {
    console.error('Admin overview error:', err.message);
    res.status(500).json({ msg: 'Failed to fetch admin overview' });
  }
});

// PUT /api/admin/config/:section - Update a frontend module configuration
router.put('/config/:section', auth, requireAdmin, async (req, res) => {
  const { section } = req.params;
  if (!ALLOWED_SECTIONS.includes(section)) {
    return res.status(400).json({ msg: 'Invalid configuration section' });
  }

  try {
    const { data } = req.body;
    if (data === undefined) {
      return res.status(400).json({ msg: 'Configuration data is required' });
    }

    await db.SiteConfig.upsert({ key: section, value: data });
    const config = await getFullPublicConfig(db.SiteConfig);
    res.json({ success: true, msg: `${section} updated successfully`, config });
  } catch (err) {
    console.error(`Error updating config ${section}:`, err.message);
    res.status(500).json({ msg: `Failed to update ${section}` });
  }
});

// POST /api/admin/config/:section/reset - Reset a section to factory defaults
router.post('/config/:section/reset', auth, requireAdmin, async (req, res) => {
  const { section } = req.params;
  if (!ALLOWED_SECTIONS.includes(section)) {
    return res.status(400).json({ msg: 'Invalid configuration section' });
  }

  try {
    await db.SiteConfig.upsert({ key: section, value: DEFAULT_CONFIG[section] });
    const config = await getFullPublicConfig(db.SiteConfig);
    res.json({ success: true, msg: `${section} reset to default`, config });
  } catch (err) {
    console.error(`Error resetting config ${section}:`, err.message);
    res.status(500).json({ msg: `Failed to reset ${section}` });
  }
});

// GET /api/admin/users - List all registered users
router.get('/users', auth, requireAdmin, async (req, res) => {
  try {
    const users = await db.User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    res.json({ success: true, users });
  } catch (err) {
    console.error('Error listing users:', err.message);
    res.status(500).json({ msg: 'Failed to load users' });
  }
});

// POST /api/admin/users - Create user from admin panel
router.post('/users', auth, requireAdmin, async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    if (!name || !email || !password) {
      return res.status(400).json({ msg: 'Name, email, and password are required' });
    }
    const assignedRole = ALLOWED_ROLES.includes(role) ? role : 'farmer';
    const existing = await db.User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ msg: 'User already exists with this email' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await db.User.create({
      name,
      email,
      password: hashedPassword,
      role: assignedRole
    });

    res.status(201).json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Error creating user:', err.message);
    res.status(500).json({ msg: 'Failed to create user' });
  }
});

// PATCH /api/admin/users/:id/role - Change user role
router.patch('/users/:id/role', auth, requireAdmin, async (req, res) => {
  const { role } = req.body;
  if (!ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ msg: 'Invalid role' });
  }

  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    if (Number(req.params.id) === req.user.id && role !== 'admin') {
      return res.status(400).json({ msg: 'You cannot remove your own admin role' });
    }

    user.role = role;
    await user.save();
    res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Error updating role:', err.message);
    res.status(500).json({ msg: 'Failed to update user role' });
  }
});

// PATCH /api/admin/users/:id/password - Reset user password
router.patch('/users/:id/password', auth, requireAdmin, async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 4) {
    return res.status(400).json({ msg: 'Password must be at least 4 characters' });
  }

  try {
    const user = await db.User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.json({ success: true, msg: `Password updated for ${user.email}` });
  } catch (err) {
    console.error('Error resetting password:', err.message);
    res.status(500).json({ msg: 'Failed to reset password' });
  }
});

// DELETE /api/admin/users/:id - Delete a user
router.delete('/users/:id', auth, requireAdmin, async (req, res) => {
  try {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ msg: 'You cannot delete your currently logged-in account' });
    }

    const user = await db.User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ msg: 'User not found' });

    await user.destroy();
    res.json({ success: true, msg: 'User deleted' });
  } catch (err) {
    console.error('Error deleting user:', err.message);
    res.status(500).json({ msg: 'Failed to delete user' });
  }
});

module.exports = router;
