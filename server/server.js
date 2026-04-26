const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());
app.use('/images', express.static(require('path').join(__dirname, 'public/images')));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/grocery_db';

mongoose.connect(MONGODB_URI)
    .then(async () => {
        console.log('MongoDB connected successfully');
        // Fix any stale non-sparse email index from old schema
        try {
            const db = mongoose.connection.db;
            const indexes = await db.collection('users').indexes();
            const emailIdx = indexes.find(i => i.name === 'email_1');
            if (emailIdx && !emailIdx.sparse) {
                await db.collection('users').dropIndex('email_1');
                console.log('Dropped old non-sparse email index');
            }
        } catch (_) { /* index may not exist yet — that's fine */ }
    })
    .catch(err => console.error('MongoDB connection error:', err));

// Routes
const productRoutes = require('./routes/productRoutes');
const authRoutes   = require('./routes/authRoutes');
const orderRoutes  = require('./routes/orderRoutes');

app.use('/api/products', productRoutes);
app.use('/api/auth',     authRoutes);
app.use('/api/orders',   orderRoutes);

app.get('/', (req, res) => res.send('FreshCart API running on port ' + PORT));

app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
