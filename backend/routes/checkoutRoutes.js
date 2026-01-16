const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress } = req.body;

    const cart = await Cart.findOne({ userId: req.user._id })
      .populate('items.productId');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    // Total calculate
    let totalAmount = 0;
    cart.items.forEach(item => {
      totalAmount += item.productId.price * item.quantity;
    });

    // Order ID generate
    const orderId = 'ORD' + Date.now();

    // Cart clear
    await Cart.findOneAndDelete({ userId: req.user._id });

    res.json({
      status: 'success',
      message: 'Order placed successfully',
      orderId: orderId,
      amount: totalAmount,
      shippingAddress: shippingAddress,
      items: cart.items.map(item => ({
        productName: item.productId.name,
        quantity: item.quantity,
        price: item.productId.price
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;