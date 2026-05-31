/**
 * ================================================================
 * server/models/Order.js — Order Schema
 * ================================================================
 * Tracks the full lifecycle of a customer order:
 *   pending → confirmed → processing → shipped → delivered
 *                       ↘ cancelled
 *
 * Each order stores a snapshot of product data at purchase time
 * (name, price) so order history stays accurate even if the
 * product is later modified or deleted.
 * ================================================================
 */

const mongoose = require('mongoose');

/* ── Order item sub-schema (snapshot at time of purchase) ───── */
const orderItemSchema = new mongoose.Schema({
    product: { type: mongoose.Schema.ObjectId, ref: 'Product', required: true },
    // Snapshot fields — stored here so history is immutable
    productName: { type: String, required: true },
    productImage: { type: String },
    color: { type: String },
    qty: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },  // price at time of purchase
}, { _id: false });

/* ── Shipping address sub-schema ─────────────────────────────── */
const addressSchema = new mongoose.Schema({
    name: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zip: { type: String, required: true },
    country: { type: String, default: 'US' },
    phone: { type: String },
}, { _id: false });

/* ── Order schema ─────────────────────────────────────────────── */
const orderSchema = new mongoose.Schema(
    {
        // Reference to the customer who placed the order
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },

        // Human-readable order number: PZ-20250001
        orderNumber: {
            type: String,
            unique: true,
        },

        items: {
            type: [orderItemSchema],
            required: true,
            validate: { validator: v => v.length >= 1, message: 'Order must have at least one item' },
        },

        // ── Financials ───────────────────────────────────────────
        subtotal: { type: Number, required: true },
        tax: { type: Number, default: 0 },
        shipping: { type: Number, default: 0 },
        total: { type: Number, required: true },

        // ── Shipping ─────────────────────────────────────────────
        shippingAddress: {
            type: addressSchema,
            required: true,
        },

        // ── Status lifecycle ──────────────────────────────────────
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
            default: 'pending',
            index: true,
        },

        // ── Payment ───────────────────────────────────────────────
        paymentMethod: {
            type: String,
            enum: ['card', 'paypal', 'demo'],
            default: 'demo',
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'failed', 'refunded'],
            default: 'pending',
        },

        // Optional notes from customer or admin
        notes: { type: String, maxlength: 500 },

        // Tracking info (populated when shipped)
        trackingNumber: { type: String, default: null },
        estimatedDelivery: { type: Date, default: null },
    },
    {
        timestamps: true,
    }
);

/* ── Pre-save: generate human-readable order number ──────────── */
orderSchema.pre('save', async function (next) {
    if (this.orderNumber) return next(); // don't regenerate on update

    const year = new Date().getFullYear();
    const count = await mongoose.model('Order').countDocuments();
    // Zero-pad to 5 digits: PZ-20250001, PZ-20250002 …
    this.orderNumber = `PZ-${year}${String(count + 1).padStart(4, '0')}`;
    next();
});

/* ── Virtual: itemCount ───────────────────────────────────────── */
orderSchema.virtual('itemCount').get(function () {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
});

/* ── Instance method: cancel order ───────────────────────────── */
orderSchema.methods.cancel = async function (reason = '') {
    if (['shipped', 'delivered'].includes(this.status)) {
        throw new Error('Cannot cancel an order that has already been shipped or delivered');
    }
    this.status = 'cancelled';
    if (reason) this.notes = (this.notes || '') + ` | Cancelled: ${reason}`;
    return this.save();
};

module.exports = mongoose.model('Order', orderSchema);