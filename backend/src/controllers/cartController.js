const Cart = require('../models/Cart');

exports.getCart = async (req, res) => {
  try {
    console.log('Fetching cart for user:', req.user.id);

    const cartItems = await Cart.find({ userId: req.user.id })
      .populate('productId')
      .exec();

    console.log('Found cart items:', cartItems.length);
    console.log('Cart items:', JSON.stringify(cartItems, null, 2));

    res.status(200).json(cartItems);
  } catch (err) {
    console.error('Error fetching cart:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity, price } = req.body;

    console.log('Adding to cart - User:', req.user.id);
    console.log('Product ID:', productId);
    console.log('Quantity:', quantity);
    console.log('Price:', price);

    let cartItem = await Cart.findOne({ userId: req.user.id, productId });

    if (cartItem) {
      console.log('Item exists in cart, updating quantity');
      cartItem.quantity += quantity;
    } else {
      console.log('Creating new cart item');
      cartItem = new Cart({ userId: req.user.id, productId, quantity, price });
    }

    await cartItem.save();
    console.log('Cart item saved:', cartItem._id);

    res.status(200).json(cartItem);
  } catch (err) {
    console.error('Error adding to cart:', err);
    res.status(500).json({ error: err.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    // Security: Ensure user can only delete their own cart items
    const cartItem = await Cart.findOne({ _id: req.params.id, userId: req.user.id });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found or unauthorized' });
    }

    await Cart.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCartQuantity = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    // Security: Ensure user can only update their own cart items
    const cartItem = await Cart.findOne({ _id: req.params.id, userId: req.user.id });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found or unauthorized' });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    res.status(200).json(cartItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    // Remove all cart items for the logged-in user
    await Cart.deleteMany({ userId: req.user.id });
    res.status(200).json({ message: 'Cart cleared successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
