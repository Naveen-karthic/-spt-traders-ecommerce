const express = require('express');
const { getCart, addToCart, removeFromCart, updateCartQuantity, clearCart } = require('../controllers/cartController');
const auth = require('../middleware/auth');
const router = express.Router();

// All cart routes require authentication
router.get('/', auth, getCart);
router.post('/add', auth, addToCart);
router.put('/:id', auth, updateCartQuantity);
router.delete('/:id', auth, removeFromCart);
router.delete('/clear/all', auth, clearCart);

module.exports = router;
