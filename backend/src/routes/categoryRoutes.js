const express = require('express');
const { getCategories, createCategory, deleteCategory } = require('../controllers/categoryController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const router = express.Router();

// Public route - accessible to everyone
router.get('/', getCategories);

// Admin only routes
router.post('/', requireAuth, requireAdmin, createCategory);
router.delete('/:id', requireAuth, requireAdmin, deleteCategory);

module.exports = router;
