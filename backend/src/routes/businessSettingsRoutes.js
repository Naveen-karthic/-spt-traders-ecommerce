const express = require('express');
const {
  getBusinessSettings,
  updateBusinessSettings
} = require('../controllers/businessSettingsController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');
const router = express.Router();

// Public route - get business settings (used in invoices)
router.get('/', getBusinessSettings);

// Admin only route - update business settings
router.put('/', requireAuth, requireAdmin, upload.single('logo'), updateBusinessSettings);

module.exports = router;
