/**
 * ================================================================
 * server/controllers/productController.js — Product API
 * ================================================================
 * Handles all iPhone product operations:
 *   GET    /api/products           – list with filter/sort/pagination
 *   GET    /api/products/:id       – single product by ID or slug
 *   POST   /api/products           – create (admin only)
 *   PUT    /api/products/:id       – full update (admin only)
 *   PATCH  /api/products/:id       – partial update (admin only)
 *   DELETE /api/products/:id       – delete (admin only)
 *   GET    /api/products/featured  – featured products
 *   GET    /api/products/series    – list of unique series
 * ================================================================
 */

const Product = require('../models/Product');
const { sendSuccess, sendError, paginationMeta } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ── GET /api/products ──────────────────────────────────────────
exports.getProducts = async (req, res, next) => {
    try {
        const {
            series,
            search,
            sort = 'newest',
            page = 1,
            limit = 12,
            inStock,
        } = req.query;

        const result = await Product.search({
            series,
            search,
            sort,
            page: parseInt(page),
            limit: Math.min(parseInt(limit), 50), // hard cap at 50 per page
            inStock: inStock !== undefined ? inStock === 'true' : undefined,
        });

        return sendSuccess(
            res, 200, 'Products retrieved',
            result.products,
            paginationMeta(result.total, result.page, result.limit)
        );
    } catch (err) {
        next(err);
    }
};

// ── GET /api/products/featured ─────────────────────────────────
exports.getFeaturedProducts = async (req, res, next) => {
    try {
        const products = await Product.find({ featured: true, inStock: true })
            .sort('-year')
            .limit(8)
            .lean();

        return sendSuccess(res, 200, 'Featured products retrieved', products);
    } catch (err) {
        next(err);
    }
};

// ── GET /api/products/series ───────────────────────────────────
exports.getSeries = async (req, res, next) => {
    try {
        // Aggregate unique series numbers + count per series
        const series = await Product.aggregate([
            {
                $group: {
                    _id: '$series',
                    count: { $sum: 1 },
                    minPrice: { $min: '$price' },
                }
            },
            { $sort: { _id: -1 } },
        ]);

        return sendSuccess(res, 200, 'Series retrieved', series);
    } catch (err) {
        next(err);
    }
};

// ── GET /api/products/:identifier ─────────────────────────────
// Accepts both MongoDB _id AND slug
exports.getProduct = async (req, res, next) => {
    try {
        const { id } = req.params;
        const isObjectId = /^[a-f\d]{24}$/i.test(id);

        const product = await Product.findOne(
            isObjectId ? { _id: id } : { slug: id }
        ).lean();

        if (!product) {
            return sendError(res, 404, `Product "${id}" not found`);
        }

        return sendSuccess(res, 200, 'Product retrieved', product);
    } catch (err) {
        next(err);
    }
};

// ── POST /api/products ─────────────────────────────────────────
exports.createProduct = async (req, res, next) => {
    try {
        // Destructure only the fields we accept to prevent mass-assignment
        const {
            name, variant, series, year, price, oldPrice,
            images, colors, specs, badge, featured, inStock, stockCount,
        } = req.body;

        const product = await Product.create({
            name, variant, series, year, price, oldPrice,
            images, colors, specs, badge, featured, inStock, stockCount,
        });

        logger.info(`Product created: ${product.name} (${product._id}) by admin ${req.user._id}`);
        return sendSuccess(res, 201, 'Product created', product);
    } catch (err) {
        next(err);
    }
};

// ── PUT /api/products/:id ─────────────────────────────────────
// Full replacement update
exports.updateProduct = async (req, res, next) => {
    try {
        const {
            name, variant, series, year, price, oldPrice,
            images, colors, specs, badge, featured, inStock, stockCount,
        } = req.body;

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name, variant, series, year, price, oldPrice,
                images, colors, specs, badge, featured, inStock, stockCount
            },
            { new: true, runValidators: true }
        );

        if (!product) return sendError(res, 404, 'Product not found');

        logger.info(`Product updated: ${product.name} (${product._id})`);
        return sendSuccess(res, 200, 'Product updated', product);
    } catch (err) {
        next(err);
    }
};

// ── PATCH /api/products/:id ────────────────────────────────────
// Partial update — only fields included in body are changed
exports.patchProduct = async (req, res, next) => {
    try {
        // Whitelist allowed patch fields
        const allowed = ['price', 'oldPrice', 'badge', 'featured', 'inStock', 'stockCount', 'images'];
        const updates = {};
        allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

        if (!Object.keys(updates).length) {
            return sendError(res, 400, 'No valid fields provided for update');
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!product) return sendError(res, 404, 'Product not found');
        return sendSuccess(res, 200, 'Product updated', product);
    } catch (err) {
        next(err);
    }
};

// ── DELETE /api/products/:id ───────────────────────────────────
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return sendError(res, 404, 'Product not found');

        logger.info(`Product deleted: ${product.name} (${product._id}) by admin ${req.user._id}`);
        return sendSuccess(res, 200, 'Product deleted');
    } catch (err) {
        next(err);
    }
};