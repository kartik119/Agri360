const express = require('express');
const router = express.Router();
const db = require('../models');
const { getFullPublicConfig } = require('../utils/siteConfigDefaults');

// Public website configuration for frontend branding, navigation, crops, and diseases
router.get('/public', async (req, res) => {
  try {
    const config = await getFullPublicConfig(db.SiteConfig);
    res.json({ success: true, config });
  } catch (err) {
    console.error('Error loading public config:', err.message);
    res.status(500).json({ msg: 'Failed to load site configuration' });
  }
});

module.exports = router;
