const express = require('express');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const User = require('../models/User');
const Product = require('../models/Product');
const Bill = require('../models/Bill');
const router = express.Router();

/**
 * @route   GET /api/admin/users
 * @desc    Get all users (admin only)
 * @access  Admin
 */
router.get('/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-otp -otpExpires');
    res.status(200).json({ users });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * @route   POST /api/admin/users
 * @desc    Create a new user (admin only)
 * @access  Admin
 */
router.post('/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, email, phoneNumber, role } = req.body;

    // Validation
    if (!name || !email || !phoneNumber) {
      return res.status(400).json({ error: 'Name, email, and phone number are required' });
    }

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

    // Validate role
    if (role && !['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be "user" or "admin"' });
    }

    // Create new user (no password - using OTP-based auth)
    const user = new User({
      name,
      email,
      phoneNumber,
      role: role || 'user'
    });

    await user.save();

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Error creating user:', err);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get specific user by ID (admin only)
 * @access  Admin
 */
router.get('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-otp -otpExpires');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update user (admin only)
 * @access  Admin
 */
router.put('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, email, phoneNumber, role } = req.body;

    // Build update object with only provided fields
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phoneNumber) updateData.phoneNumber = phoneNumber;
    if (role && ['user', 'admin'].includes(role)) updateData.role = role;

    // Check if user exists
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check for duplicate email if email is being changed
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ error: 'User with this email already exists' });
      }
    }

    // Check for duplicate phone if phone is being changed
    if (phoneNumber && phoneNumber !== user.phoneNumber) {
      const phoneExists = await User.findOne({ phoneNumber });
      if (phoneExists) {
        return res.status(400).json({ error: 'User with this phone number already exists' });
      }
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-otp -otpExpires');

    res.status(200).json({
      message: 'User updated successfully',
      user: updatedUser
    });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

/**
 * @route   PUT /api/admin/users/:id/role
 * @desc    Update user role (admin only)
 * @access  Admin
 */
router.put('/users/:id/role', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role. Must be "user" or "admin"' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-otp -otpExpires');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({
      message: 'User role updated successfully',
      user
    });
  } catch (err) {
    console.error('Error updating user role:', err);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user (admin only)
 * @access  Admin
 */
router.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

/**
 * @route   GET /api/admin/stats
 * @desc    Get admin dashboard statistics (admin only)
 * @access  Admin
 */
router.get('/stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const productCount = await Product.countDocuments();
    const billCount = await Bill.countDocuments();

    // Calculate total revenue
    const bills = await Bill.find({});
    const totalRevenue = bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);

    // Calculate average order value
    const avgOrderValue = billCount > 0 ? totalRevenue / billCount : 0;

    // Get order counts by status
    const pendingOrders = await Bill.countDocuments({ status: 'pending' });
    const completedOrders = await Bill.countDocuments({ status: 'completed' });
    const cancelledOrders = await Bill.countDocuments({ status: 'cancelled' });

    // Get today's orders
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayOrders = await Bill.countDocuments({
      createdAt: { $gte: today }
    });

    // Get today's revenue
    const todayBills = await Bill.find({
      createdAt: { $gte: today }
    });
    const todayRevenue = todayBills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0);

    res.status(200).json({
      stats: {
        totalUsers: userCount,
        totalAdmins: adminCount,
        regularUsers: userCount - adminCount,
        totalProducts: productCount,
        totalOrders: billCount,
        pendingOrders: pendingOrders,
        completedOrders: completedOrders,
        cancelledOrders: cancelledOrders,
        totalRevenue: totalRevenue,
        avgOrderValue: avgOrderValue,
        todayOrders: todayOrders,
        todayRevenue: todayRevenue
      }
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
