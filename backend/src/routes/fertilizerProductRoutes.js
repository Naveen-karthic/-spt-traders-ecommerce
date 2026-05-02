const express = require('express');
const {
  getFertilizerProducts,
  getFertilizerProductsByCategory,
  createFertilizerProduct,
  updateFertilizerProduct,
  deleteFertilizerProduct,
  bulkImportFertilizerProducts
} = require('../controllers/fertilizerProductController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');
const router = express.Router();

// Public routes - accessible to everyone
router.get('/', getFertilizerProducts);
router.get('/category/:categoryId', getFertilizerProductsByCategory);

// Admin only routes
router.post('/', requireAuth, requireAdmin, upload.single('image'), createFertilizerProduct);
router.post('/bulk-import', requireAuth, requireAdmin, bulkImportFertilizerProducts);
router.put('/:id', requireAuth, requireAdmin, upload.single('image'), updateFertilizerProduct);
router.delete('/:id', requireAuth, requireAdmin, deleteFertilizerProduct);

module.exports = router;
