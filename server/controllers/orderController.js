/**
 * ================================================================
 * server/controllers/orderController.js — Orders API
 * ================================================================
 * Customer:
 *   POST /api/orders             – place order from cart
 *   GET  /api/orders             – my order history
 *   GET  /api/orders/:id         – single order detail
 *   PUT  /api/orders/:id/cancel  – cancel pending order
 *
 * Admin:
 *   GET   /api/admin/orders            – all orders (paginated)
 *   PATCH /api/admin/orders/:id/status – update order status
 * ================================================================
 */

const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { sendSuccess, sendError, paginationMeta } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ── POST /api/orders ───────────────────────────────────────────
// Converts the authenticated user's cart into a persisted order
exports.placeOrder = async (req, res, next) => {
    try {
        const { shippingAddress, paymentMethod = 'demo', notes } = req.body;

        // Load user with populated cart
        const user = await User.findById(req.user._id)
            .populate('cart.product', 'name price images inStock stockCount');

        if (!user.cart.length) {
            return sendError(res, 400, 'Your cart is empty. Add some items before checking out.');
        }

        // Validate all items are still in stock
        for (const item of user.cart) {
            if (!item.product) {
                return sendError(res, 400, 'One or more products in your cart are no longer available');
            }
            if (!item.product.inStock) {
                return sendError(res, 400, `"${item.product.name}" is currently out of stock`);
            }
        }

        // Build order items array (snapshot prices at this moment)
        const orderItems = user.cart.map(item => ({
            product: item.product._id,
            productName: item.product.name,
            productImage: item.product.images?.[0] || '',
            color: item.color || '',
            qty: item.qty,
            unitPrice: item.product.price,
        }));

        // Calculate financials
        const subtotal = orderItems.reduce((s, i) => s + i.unitPrice * i.qty, 0);
        const tax = Math.round(subtotal * 0.08 * 100) / 100; // 8% demo tax
        const shipping = subtotal >= 100 ? 0 : 9.99;              // free shipping over $100
        const total = Math.round((subtotal + tax + shipping) * 100) / 100;

        // Create order
        const order = await Order.create({
            user: user._id,
            items: orderItems,
            subtotal,
            tax,
            shipping,
            total,
            shippingAddress,
            paymentMethod,
            paymentStatus: paymentMethod === 'demo' ? 'paid' : 'pending',
            status: paymentMethod === 'demo' ? 'confirmed' : 'pending',
            notes: notes || '',
        });

        // Add order reference to user + clear cart in one atomic-ish operation
        await User.findByIdAndUpdate(user._id, {
            $push: { orders: order._id },
            $set: { cart: [] },
        });

        logger.info(`Order placed: ${order.orderNumber} by user ${user.email} — $${total}`);

        return sendSuccess(res, 201, 'Order placed successfully', {
            orderId: order._id,
            orderNumber: order.orderNumber,
            total,
        });
    } catch (err) {
        next(err);
    }
};

// ── GET /api/orders ────────────────────────────────────────────
exports.getMyOrders = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const [orders, total] = await Promise.all([
            Order.find({ user: req.user._id })
                .sort('-createdAt')
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments({ user: req.user._id }),
        ]);

        return sendSuccess(
            res, 200, 'Orders retrieved', orders,
            paginationMeta(total, page, limit)
        );
    } catch (err) {
        next(err);
    }
};

// ── GET /api/orders/:id ────────────────────────────────────────
exports.getOrder = async (req, res, next) => {
    try {
        const order = await Order.findOne({
            _id: req.params.id,
            user: req.user._id, // users can only see their own orders
        }).lean();

        if (!order) return sendError(res, 404, 'Order not found');
        return sendSuccess(res, 200, 'Order retrieved', order);
    } catch (err) {
        next(err);
    }
};

// ── PUT /api/orders/:id/cancel ─────────────────────────────────
exports.cancelOrder = async (req, res, next) => {
    try {
        const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
        if (!order) return sendError(res, 404, 'Order not found');

        try {
            await order.cancel(req.body.reason || '');
        } catch (cancelErr) {
            return sendError(res, 400, cancelErr.message);
        }

        logger.info(`Order cancelled: ${order.orderNumber}`);
        return sendSuccess(res, 200, 'Order cancelled', { status: order.status });
    } catch (err) {
        next(err);
    }
};

// ── GET /api/admin/orders ──────────────────────────────────────
exports.adminGetOrders = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const status = req.query.status;

        const filter = status ? { status } : {};

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate('user', 'name email')
                .sort('-createdAt')
                .skip(skip)
                .limit(limit)
                .lean(),
            Order.countDocuments(filter),
        ]);

        return sendSuccess(
            res, 200, 'All orders retrieved', orders,
            paginationMeta(total, page, limit)
        );
    } catch (err) {
        next(err);
    }
};

// ── PATCH /api/admin/orders/:id/status ────────────────────────
exports.adminUpdateStatus = async (req, res, next) => {
    try {
        const { status, trackingNumber } = req.body;
        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];

        if (!validStatuses.includes(status)) {
            return sendError(res, 400, `Invalid status. Must be one of: ${validStatuses.join(', ')}`);
        }

        const updates = { status };
        if (trackingNumber) updates.trackingNumber = trackingNumber;

        const order = await Order.findByIdAndUpdate(req.params.id, updates, { new: true });
        if (!order) return sendError(res, 404, 'Order not found');

        logger.info(`Order ${order.orderNumber} status → ${status} by admin ${req.user._id}`);
        return sendSuccess(res, 200, `Order status updated to "${status}"`, order);
    } catch (err) {
        next(err);
    }
};

// ── GET /api/admin/orders/stats ────────────────────────────────
exports.adminStats = async (req, res, next) => {
    try {
        const [statusCounts, revenueData, recentOrders] = await Promise.all([
            // Status breakdown
            Order.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            // Total revenue (paid orders)
            Order.aggregate([
                { $match: { paymentStatus: 'paid' } },
                { $group: { _id: null, total: { $sum: '$total' }, count: { $sum: 1 } } },
            ]),
            // Recent 5 orders
            Order.find().populate('user', 'name email').sort('-createdAt').limit(5).lean(),
        ]);

        return sendSuccess(res, 200, 'Stats retrieved', {
            statusCounts,
            revenue: revenueData[0]?.total || 0,
            ordersCount: revenueData[0]?.count || 0,
            recentOrders,
        });
    } catch (err) {
        next(err);
    }
};