/**
 * ================================================================
 * server/routes/pageRoutes.js — Server-Side Rendered Pages (EJS)
 * ================================================================
 * These routes render full HTML pages using EJS templates.
 * The API routes (/api/*) handle data operations separately.
 *
 * Page routes:
 *   GET /                   – Store homepage (hero + featured)
 *   GET /iphones            – Product catalog with filters
 *   GET /iphones/:slug      – Single product page
 *   GET /cart               – Cart page
 *   GET /checkout           – Checkout page
 *   GET /account            – User account / orders
 *   GET /auth/login         – Login page
 *   GET /auth/register      – Register page
 *   GET /admin              – Admin dashboard
 * ================================================================
 */

const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { requireAuth, requireAdmin, optionalAuth } = require('../middleware/auth');

// ── Homepage ───────────────────────────────────────────────────
router.get('/', optionalAuth, async (req, res, next) => {
    try {
        const [featured, seriesData] = await Promise.all([
            Product.find({ featured: true, inStock: true }).sort('-year').limit(8).lean(),
            Product.aggregate([
                { $group: { _id: '$series', count: { $sum: 1 }, minPrice: { $min: '$price' } } },
                { $sort: { _id: -1 } },
            ]),
        ]);

        res.render('home', {
            title: 'phoneez — Every iPhone, One Store',
            featured,
            series: seriesData,
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Product catalog ────────────────────────────────────────────
router.get('/iphones', optionalAuth, async (req, res, next) => {
    try {
        const { series, search, sort = 'newest', page = 1 } = req.query;
        const LIMIT = 12;

        const result = await Product.search({ series, search, sort, page: parseInt(page), limit: LIMIT });

        res.render('catalog', {
            title: 'Shop iPhones — phoneez',
            products: result.products,
            total: result.total,
            page: result.page,
            limit: LIMIT,
            pages: Math.ceil(result.total / LIMIT),
            query: req.query, // pass back query for form persistence
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Single product page ────────────────────────────────────────
router.get('/iphones/:slug', optionalAuth, async (req, res, next) => {
    try {
        const product = await Product.findOne({ slug: req.params.slug }).lean();
        if (!product) return next(Object.assign(new Error('Product not found'), { statusCode: 404 }));

        // Related products (same series, different model)
        const related = await Product.find({
            series: product.series,
            _id: { $ne: product._id },
        }).limit(4).lean();

        res.render('product', {
            title: `${product.name} — phoneez`,
            product,
            related,
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Cart page ──────────────────────────────────────────────────
router.get('/cart', optionalAuth, (req, res) => {
    res.render('cart', {
        title: 'Your Cart — phoneez',
        user: req.user,
    });
});

// ── Checkout page ──────────────────────────────────────────────
router.get('/checkout', requireAuth, (req, res) => {
    res.render('checkout', {
        title: 'Checkout — phoneez',
        user: req.user,
    });
});

// ── Account / Orders ───────────────────────────────────────────
router.get('/account', requireAuth, async (req, res, next) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .sort('-createdAt').limit(10).lean();

        res.render('account', {
            title: 'My Account — phoneez',
            orders,
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Auth pages ─────────────────────────────────────────────────
router.get('/auth/login', (req, res) => {
    if (req.user) return res.redirect('/account');
    res.render('auth/login', { title: 'Sign In — phoneez', user: null });
});

router.get('/auth/register', (req, res) => {
    if (req.user) return res.redirect('/account');
    res.render('auth/register', { title: 'Create Account — phoneez', user: null });
});

// ── Admin Dashboard ────────────────────────────────────────────
router.get('/admin', requireAuth, requireAdmin, async (req, res, next) => {
    try {
        const [productCount, orderCount, revenueData, recentOrders] = await Promise.all([
            Product.countDocuments(),
            Order.countDocuments(),
            Order.aggregate([
                { $match: { paymentStatus: 'paid' } },
                { $group: { _id: null, total: { $sum: '$total' } } },
            ]),
            Order.find().populate('user', 'name email').sort('-createdAt').limit(8).lean(),
        ]);

        res.render('admin/dashboard', {
            title: 'Admin Dashboard — phoneez',
            productCount,
            orderCount,
            revenue: revenueData[0]?.total || 0,
            recentOrders,
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Admin: Products list ───────────────────────────────────────
router.get('/admin/products', requireAuth, requireAdmin, async (req, res, next) => {
    try {
        const products = await Product.find().sort('-year').lean();
        res.render('admin/products', {
            title: 'Manage Products — phoneez Admin',
            products,
            user: req.user,
        });
    } catch (err) { next(err); }
});

// ── Admin: Orders list ─────────────────────────────────────────
router.get('/admin/orders', requireAuth, requireAdmin, async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const LIMIT = 20;
        const skip = (page - 1) * LIMIT;

        const [orders, total] = await Promise.all([
            Order.find().populate('user', 'name email').sort('-createdAt').skip(skip).limit(LIMIT).lean(),
            Order.countDocuments(),
        ]);

        res.render('admin/orders', {
            title: 'Manage Orders — phoneez Admin',
            orders,
            total,
            page,
            pages: Math.ceil(total / LIMIT),
            user: req.user,
        });
    } catch (err) { next(err); }
});

module.exports = router;