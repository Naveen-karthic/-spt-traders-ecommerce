const User = require('../models/User');

// GET /api/customers?search=n
exports.getCustomers = async (req, res) => {
  try {
    const search = req.query.search || '';

    const users = await User.find({
      name: { $regex: search, $options: 'i' }
    })
    .select('name phoneNumber')
    .limit(10);

    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};