const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

router.get('/', async (req, res) => {
    try {
        const { category, search, isWeeklyDeal } = req.query;
        let query = {};
        if (category) query.category = category;
        if (isWeeklyDeal) query.isWeeklyDeal = true;
        if (search) query.name = { $regex: search, $options: 'i' };
        res.json(await Product.find(query));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// SEED — must be before /:id
router.get('/seed', async (req, res) => {
    try {
        await Product.deleteMany({});
        const products = [
            // ── FRUITS ──────────────────────────────────────────────────────────
            {
                name: 'Organic Bananas',       price: 60,  category: 'Fruits',  unit: 'kg',
                image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&q=80',
                description: 'Sweet farm-fresh organic bananas rich in potassium.',
                isWeeklyDeal: true, dealType: 'discount', discountValue: 10
            },
            {
                name: 'Alphonso Mangoes',     price: 800, category: 'Fruits',  unit: 'dozen',
                image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500&q=80',
                description: 'GI-tagged Alphonso mangoes from Ratnagiri — the king of mangoes.',
                dealType: 'b2g1'
            },
            {
                name: 'Fresh Strawberries',   price: 150, category: 'Fruits',  unit: 'box',
                image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=500&q=80',
                description: 'Plump, sweet Mahabaleshwar strawberries.',
                dealType: 'b2g1'
            },
            {
                name: 'Green Grapes',         price: 120, category: 'Fruits',  unit: 'kg',
                image: 'https://images.unsplash.com/photo-1537637913889-f8b5e8f3d6e5?w=500&q=80',
                description: 'Seedless green grapes, fresh and juicy.',
                isWeeklyDeal: true
            },
            {
                name: 'Pomegranate',          price: 180, category: 'Fruits',  unit: 'kg',
                image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500&q=80',
                description: 'Ruby-red seeds full of antioxidants.',
                dealType: 'discount', discountValue: 12
            },

            // ── VEGETABLES ──────────────────────────────────────────────────────
            {
                name: 'Farm Potatoes',        price: 40,  category: 'Vegetables', unit: 'kg',
                image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500&q=80',
                description: 'Fresh aloo from farms — perfect for every dish.',
                dealType: 'bulk_discount', discountValue: 15
            },
            {
                name: 'Red Onions',           price: 50,  category: 'Vegetables', unit: 'kg',
                image: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=500&q=80',
                description: 'Nashik red onions, fresh and pungent.'
            },
            {
                name: 'Cherry Tomatoes',      price: 80,  category: 'Vegetables', unit: 'pack',
                image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=500&q=80',
                description: 'Sweet vine-ripened cherry tomatoes.',
                dealType: 'b2g1'
            },
            {
                name: 'Cauliflower',          price: 60,  category: 'Vegetables', unit: 'unit',
                image: 'https://images.unsplash.com/photo-1510627498534-cf7e9002facc?w=500&q=80',
                description: 'Fresh white cauliflower head.',
                isWeeklyDeal: true
            },
            {
                name: 'Baby Spinach',         price: 55,  category: 'Vegetables', unit: 'bag',
                image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80',
                description: 'Tender organic baby spinach leaves.'
            },

            // ── DAIRY ────────────────────────────────────────────────────────────
            {
                name: 'Full Cream Milk',      price: 66,  category: 'Dairy', unit: 'litre',
                image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500&q=80',
                description: 'Amul Gold full cream milk — fresh every day.'
            },
            {
                name: 'Paneer',               price: 450, category: 'Dairy', unit: 'kg',
                image: 'http://localhost:5001/images/paneer.png',
                description: 'Soft fresh homestyle malai paneer.',
                isWeeklyDeal: true
            },
            {
                name: 'Set Curd (Dahi)',       price: 40,  category: 'Dairy', unit: 'cup',
                image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500&q=80',
                description: 'Thick creamy curd set fresh daily.',
                dealType: 'b2g1'
            },
            {
                name: 'Amul Butter',          price: 275, category: 'Dairy', unit: '500g',
                image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500&q=80',
                description: 'Classic salted butter block.'
            },

            // ── BAKERY ───────────────────────────────────────────────────────────
            {
                name: 'Whole Wheat Bread',    price: 55,  category: 'Bakery', unit: 'loaf',
                image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80',
                description: 'Healthy brown bread, freshly baked every morning.'
            },
            {
                name: 'Eggless Cookies',      price: 120, category: 'Bakery', unit: 'pack',
                image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&q=80',
                description: 'Crunchy bakery-style eggless butter cookies.',
                dealType: 'b2g1'
            },
            {
                name: 'Classic Rusk',         price: 45,  category: 'Bakery', unit: 'pack',
                image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&q=80',
                description: 'Crispy rusk — perfect with masala chai.',
                isWeeklyDeal: true
            },

            // ── SNACKS ───────────────────────────────────────────────────────────
            {
                name: 'Masala Namkeen',       price: 180, category: 'Snacks', unit: 'kg',
                image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=500&q=80',
                description: 'Traditional spicy mix — great for evening snacking.',
                dealType: 'discount', discountValue: 15
            },
            {
                name: 'Mixed Dry Fruits',     price: 650, category: 'Snacks', unit: '500g',
                image: 'https://images.unsplash.com/photo-1606787364406-a3cdf06c6d0c?w=500&q=80',
                description: 'Premium cashews, almonds, raisins and pistachios.',
                isWeeklyDeal: true
            },

            // ── BEVERAGES ────────────────────────────────────────────────────────
            {
                name: 'Masala Chai Leaves',   price: 250, category: 'Beverages', unit: '500g',
                image: 'https://images.unsplash.com/photo-1544787210-2211d430c62a?w=500&q=80',
                description: 'Premium Assam tea with a spice blend.'
            },
            {
                name: 'Tender Coconut Water', price: 60,  category: 'Beverages', unit: 'unit',
                image: 'https://images.unsplash.com/photo-1593867615571-ebf810c9ae7b?w=500&q=80',
                description: 'Natural coconut water — no sugar added.',
                dealType: 'b2g1'
            },
            {
                name: 'Filter Coffee',        price: 320, category: 'Beverages', unit: 'pack',
                image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500&q=80',
                description: 'South Indian 80% coffee + 20% chicory blend.',
                isWeeklyDeal: true
            },
        ];

        const created = await Product.insertMany(products);
        res.json({ message: `✅ Seeded ${created.length} products`, count: created.length });
    } catch (err) {
        console.error('Seed Error:', err);
        res.status(500).json({ message: err.message });
    }
});

// Single product — must be AFTER /seed
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        const related = await Product.find({ category: product.category, _id: { $ne: product._id } }).limit(4);
        res.json({ product, related });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
