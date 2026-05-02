const express = require('express');
const {
  getProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  bulkImportProducts
} = require('../controllers/productController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');
const router = express.Router();

// Public routes - accessible to everyone
router.get('/', getProducts);
router.get('/category/:categoryId', getProductsByCategory);

// Admin only routes
router.post('/', requireAuth, requireAdmin, upload.single('image'), createProduct);
router.post('/bulk-import', requireAuth, requireAdmin, bulkImportProducts);
router.put('/:id', requireAuth, requireAdmin, upload.single('image'), updateProduct);
router.delete('/:id', requireAuth, requireAdmin, deleteProduct);

module.exports = router;
