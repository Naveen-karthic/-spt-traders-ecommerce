const express = require('express');
const {
  createBill,
  getAllBills,
  getBillById,
  deleteBill,
  updateBillStatus
} = require('../controllers/billController');
const { requireAuth, requireAdmin } = require('../middleware/roleMiddleware');
const router = express.Router();

// All routes require admin authentication
router.get('/', requireAuth, requireAdmin, getAllBills);
router.get('/:id', requireAuth, requireAdmin, getBillById);
router.post('/', requireAuth, requireAdmin, createBill);
router.patch('/:id/status', requireAuth, requireAdmin, updateBillStatus);
router.delete('/:id', requireAuth, requireAdmin, deleteBill);

module.exports = router;
