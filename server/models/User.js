const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String },
    email: { type: String, unique: true, sparse: true }, // Sparse allows multiple nulls
    phone: { type: String, unique: true, sparse: true },
    password: { type: String },
    otp: {
        code: String,
        expiresAt: Date
    },
    savedAddresses: [{
        label: String,
        address: String,
        isDefault: { type: Boolean, default: false }
    }],
    role: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

// Hash password before saving (if password exists)
userSchema.pre('save', async function() {
    if (!this.isModified('password') || !this.password) return;
    this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
