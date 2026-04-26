const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        quantity: Number,
        price: Number
    }],
    totalAmount: { type: Number, required: true },
    deliveryAddress: {
        label: String,
        address: String
    },
    status: { 
        type: String, 
        enum: ['payment_pending', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'], 
        default: 'payment_pending' 
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
