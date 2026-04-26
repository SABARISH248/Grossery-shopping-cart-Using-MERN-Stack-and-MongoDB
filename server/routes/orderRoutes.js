const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// POST /api/orders — place a new order (requires login)
router.post('/', auth, async (req, res) => {
    try {
        const { items, totalAmount, deliveryAddress } = req.body;
        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'No items in order' });
        }
        const order = new Order({
            userId: req.user.id,
            items,
            totalAmount,
            deliveryAddress: deliveryAddress || { label: 'Default', address: 'Mumbai, Maharashtra' }
        });
        await order.save();
        res.status(201).json(order);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/orders/my — get logged-in user's orders
router.get('/my', auth, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
