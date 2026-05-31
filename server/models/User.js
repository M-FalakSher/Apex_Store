/**
 * ================================================================
 * server/models/User.js — User / Auth Schema
 * ================================================================
 * Handles:
 *  - Customer registration & login
 *  - Admin role (role: 'admin')
 *  - bcrypt password hashing (pre-save hook)
 *  - Password comparison method
 *  - Cart embedded as array of { product, qty, color }
 * ================================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/* ── Cart item sub-schema ─────────────────────────────────────── */
const cartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true,
    },
    qty: { type: Number, default: 1, min: 1, max: 5 },
    color: { type: String, trim: true },
}, { _id: false });

/* ── User schema ──────────────────────────────────────────────── */
const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
            maxlength: [60, 'Name cannot exceed 60 characters'],
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
            index: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [8, 'Password must be at least 8 characters'],
            select: false, // never return password in query results by default
        },

        role: {
            type: String,
            enum: ['customer', 'admin'],
            default: 'customer',
        },

        // Embedded shopping cart (keeps cart fast without extra collection)
        cart: {
            type: [cartItemSchema],
            default: [],
        },

        // Order history (references to Order documents)
        orders: [{ type: mongoose.Schema.ObjectId, ref: 'Order' }],

        // Account status
        active: { type: Boolean, default: true, select: false },
        createdAt: { type: Date, default: Date.now },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

/* ── Pre-save: hash password ──────────────────────────────────── */
userSchema.pre('save', async function (next) {
    // Only hash when password field was actually changed
    if (!this.isModified('password')) return next();

    // Cost factor 12: good balance of security vs speed (adjust for your hardware)
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

/* ── Instance method: compare plaintext vs hashed password ────── */
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

/* ── Virtual: cart total item count ──────────────────────────── */
userSchema.virtual('cartCount').get(function () {
    return this.cart.reduce((sum, item) => sum + item.qty, 0);
});

/* ── Query middleware: exclude inactive users ─────────────────── */
// Uncomment if you implement soft-delete:
// userSchema.pre(/^find/, function (next) {
//   this.find({ active: { $ne: false } });
//   next();
// });

module.exports = mongoose.model('User', userSchema);