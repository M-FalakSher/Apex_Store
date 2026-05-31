/**
 * ================================================================
 * server/controllers/reviewController.js — Reviews API
 * ================================================================
 * GET    /api/products/:productId/reviews  – list reviews
 * POST   /api/products/:productId/reviews  – create review
 * DELETE /api/products/:productId/reviews/:id – delete (own or admin)
 * ================================================================
 */

const Review = require('../models/Review');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// ── GET /api/products/:productId/reviews ──────────────────────
exports.getReviews = async (req, res, next) => {
    try {
        const reviews = await Review.find({ product: req.params.productId })
            .populate('user', 'name')
            .sort('-createdAt')
            .lean();

        return sendSuccess(res, 200, 'Reviews retrieved', reviews);
    } catch (err) {
        next(err);
    }
};

// ── POST /api/products/:productId/reviews ─────────────────────
exports.createReview = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { rating, title, body } = req.body;

        const product = await Product.findById(productId);
        if (!product) return sendError(res, 404, 'Product not found');

        // Check for duplicate (one review per user per product is enforced by unique index)
        const existing = await Review.findOne({ product: productId, user: req.user._id });
        if (existing) {
            return sendError(res, 409, 'You have already reviewed this product');
        }

        const review = await Review.create({
            product: productId,
            user: req.user._id,
            rating,
            title,
            body,
        });

        // Populate author name for immediate response
        await review.populate('user', 'name');
        return sendSuccess(res, 201, 'Review submitted', review);
    } catch (err) {
        next(err);
    }
};

// ── DELETE /api/products/:productId/reviews/:id ────────────────
exports.deleteReview = async (req, res, next) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return sendError(res, 404, 'Review not found');

        // Allow deletion only by the author or an admin
        const isOwner = review.user.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'admin') {
            return sendError(res, 403, 'You can only delete your own reviews');
        }

        await Review.findOneAndDelete({ _id: req.params.id });
        return sendSuccess(res, 200, 'Review deleted');
    } catch (err) {
        next(err);
    }
};