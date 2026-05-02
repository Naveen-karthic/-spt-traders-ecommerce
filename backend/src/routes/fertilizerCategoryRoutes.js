const express = require('express');
const {
  getFertilizerCategories,
  createFertilizerCategory,
  updateFertilizerCategory,
  deleteFertilizerCategory
} = require('../controllers/fertilizerCategoryController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const router = express.Router();

// Public route - accessible to everyone
router.get('/', getFertilizerCategories);

// Admin only routes
router.post('/', requireAuth, requireAdmin, createFertilizerCategory);
router.put('/:id', requireAuth, requireAdmin, updateFertilizerCategory);
router.delete('/:id', requireAuth, requireAdmin, deleteFertilizerCategory);

module.exports = router;
