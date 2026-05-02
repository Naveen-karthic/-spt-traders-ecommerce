const express = require('express');
const {
  register,
  login,
  sendOTP,
  verifyOTP,
  getCurrentUser,
} = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);

// Protected routes
router.get('/me', authenticate, getCurrentUser);

module.exports = router;
