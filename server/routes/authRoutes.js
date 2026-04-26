const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'your_default_secret';

// Send OTP (Simulated)
router.post('/otp/send', async (req, res) => {
    try {
        const { phone } = req.body;
        if (!phone) return res.status(400).json({ message: 'Phone number is required' });

        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        let user = await User.findOne({ phone });
        if (!user) {
            user = new User({ phone });
        }
        
        user.otp = { code: otpCode, expiresAt };
        await user.save();

        console.log(`[OTP Simulation] Phone: ${phone}, Code: ${otpCode}`);
        res.json({ message: 'OTP sent successfully (Simulated)', code: otpCode }); // Sending code for demo ease
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Verify OTP
router.post('/otp/verify', async (req, res) => {
    try {
        const { phone, code } = req.body;
        const user = await User.findOne({ phone });

        if (!user || !user.otp || user.otp.code !== code || user.otp.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Clear OTP
        user.otp = undefined;
        await user.save();

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ 
            token, 
            user: { id: user._id, name: user.name || 'New User', phone: user.phone, isNew: !user.name } 
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Legacy Register/Login
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });

        user = new User({ name, email, password });
        await user.save();

        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user || !(await user.comparePassword(password))) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }
        const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update Profile
router.put('/profile', auth, async (req, res) => {
    try {
        const { name, phone, savedAddresses } = req.body;
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (name !== undefined) user.name = name;
        if (phone !== undefined) user.phone = phone;
        if (savedAddresses !== undefined) user.savedAddresses = savedAddresses;

        await user.save();
        res.json({ 
            message: 'Profile updated successfully', 
            user: { 
                id: user._id, 
                name: user.name, 
                email: user.email, 
                phone: user.phone, 
                savedAddresses: user.savedAddresses 
            } 
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
