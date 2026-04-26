const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    stock: { type: Number, default: 100 },
    unit: { type: String, default: 'unit' }, // kg, pack, bottle, etc.
    dealType: { 
        type: String, 
        enum: ['none', 'discount', 'b2g1', 'bulk_discount'], 
        default: 'none' 
    },
    discountValue: { type: Number, default: 0 }, // percentage or amount
    isWeeklyDeal: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
