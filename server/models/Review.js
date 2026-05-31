/**
 * ================================================================
 * server/models/Review.js — Product Review Schema
 * ================================================================
 * One review per user per product (compound unique index).
 * After save/delete, a static method recalculates ratingsAverage
 * and ratingsCount on the parent Product document.
 * ================================================================
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.ObjectId,
            ref: 'Product',
            required: true,
            index: true,
        },
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        rating: {
            type: Number,
            required: [true, 'Rating is required'],
            min: [1, 'Rating must be at least 1'],
            max: [5, 'Rating cannot exceed 5'],
        },
        title: {
            type: String,
            trim: true,
            maxlength: [80, 'Review title cannot exceed 80 characters'],
        },
        body: {
            type: String,
            trim: true,
            maxlength: [1000, 'Review cannot exceed 1000 characters'],
        },
    },
    { timestamps: true }
);

/* ── Compound unique: one review per user per product ────────── */
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

/* ── Static: recalculate average after any review change ─────── */
reviewSchema.statics.recalcStats = async function (productId) {
    const stats = await this.aggregate([
        { $match: { product: productId } },
        {
            $group: {
                _id: '$product',
                ratingsAverage: { $avg: '$rating' },
                ratingsCount: { $sum: 1 },
            }
        },
    ]);

    await mongoose.model('Product').findByIdAndUpdate(productId, {
        ratingsAverage: stats.length ? Math.round(stats[0].ratingsAverage * 10) / 10 : 0,
        ratingsCount: stats.length ? stats[0].ratingsCount : 0,
    });
};

/* ── Post-save + post-remove hooks trigger recalculation ─────── */
reviewSchema.post('save', function () {
    this.constructor.recalcStats(this.product);
});

reviewSchema.post('findOneAndDelete', function (doc) {
    if (doc) doc.constructor.recalcStats(doc.product);
});

module.exports = mongoose.model('Review', reviewSchema);