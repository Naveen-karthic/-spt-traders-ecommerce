const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { sendOTPEmail, sendWelcomeEmail } = require('../utils/emailService');
const { sendOTPSMS, sendWelcomeSMS } = require('../utils/smsService');

// Generate 6-digit OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

/**
 * Register a new user
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
  const { name, email, phoneNumber, password } = req.body;

  try {
    // Check if user already exists by email or phone
    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }]
    });
    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }
      if (existingUser.phoneNumber === phoneNumber) {
        return res.status(400).json({ error: 'User with this phone number already exists' });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = new User({
      name,
      email,
      phoneNumber,
      password: hashedPassword,
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Try to send welcome message (don't fail if it doesn't work)
    try {
      // Send SMS if phone number is available
      if (phoneNumber) {
        await sendWelcomeSMS(phoneNumber, name);
      }
      // Also send email if available
      if (email) {
        await sendWelcomeEmail(email, name);
      }
    } catch (messageError) {
      console.log('Welcome message failed (this is okay for development):', messageError.message);
      // Continue anyway - user is already created
    }

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
      note: 'Email notification may not be configured.'
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * Login with email and password
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * Send OTP for login
 * POST /api/auth/send-otp
 */
exports.sendOTP = async (req, res) => {
  const { phoneNumber, email } = req.body;

  try {
    // Support both phone number and email for backward compatibility
    // Prioritize phone number if provided
    const user = await User.findOne(
      phoneNumber ? { phoneNumber } : { email }
    );

    if (!user) {
      return res.status(404).json({
        error: phoneNumber
          ? 'User not found with this phone number. Please register first.'
          : 'User not found. Please register first.'
      });
    }

    // Generate 6-digit OTP
    const otp = generateOTP();

    // Store OTP in database with 10-minute expiration
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Try to send OTP via SMS or Email
    try {
      if (phoneNumber) {
        // Send OTP via SMS
        await sendOTPSMS(phoneNumber, otp);
        console.log(`OTP sent via SMS to ${phoneNumber}`);
      } else if (email) {
        // Send OTP via Email (fallback)
        await sendOTPEmail(email, otp, user.name);
        console.log(`OTP sent via Email to ${email}`);
      }
    } catch (messageError) {
      console.log('OTP sending failed (this is okay for development):', messageError.message);
      // Continue anyway - OTP is stored in database
    }

    // Return success response
    res.status(200).json({
      message: phoneNumber
        ? 'OTP sent successfully to your phone'
        : 'OTP sent successfully to your email',
      note: phoneNumber
        ? 'Please check your phone for the OTP'
        : 'Please check your email for the OTP (including spam folder)'
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * Verify OTP and login
 * POST /api/auth/verify-otp
 */
exports.verifyOTP = async (req, res) => {
  const { phoneNumber, email, otp } = req.body;

  try {
    // Support both phone number and email for backward compatibility
    // Prioritize phone number if provided
    const searchQuery = phoneNumber ? { phoneNumber } : { email };

    // Find user with valid OTP
    const user = await User.findOne({
      ...searchQuery,
      otp,
      otpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }

    // Clear OTP from database
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: err.message });
  }
};

/**
 * Get current user (protected route)
 * GET /api/auth/me
 */
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-otp -otpExpires');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error('Get current user error:', err);
    res.status(500).json({ error: err.message });
  }
};
