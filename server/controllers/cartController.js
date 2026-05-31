/**
 * ================================================================
 * server/controllers/cartController.js — Shopping Cart API
 * ================================================================
 * Cart is embedded inside the User document (see User model).
 * Endpoints:
 *   GET    /api/cart          – get current user's cart
 *   POST   /api/cart          – add item (or increment qty)
 *   PUT    /api/cart/:productId – update qty (0 = remove)
 *   DELETE /api/cart/:productId – remove item
 *   DELETE /api/cart           – clear entire cart
 * ================================================================
 */

const User = require('../models/User');
const Product = require('../models/Product');
const { sendSuccess, sendError } = require('../utils/apiResponse');

// ── GET /api/cart ──────────────────────────────────────────────
exports.getCart = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: 'cart.product',
                select: 'name price images slug series inStock stockCount',
            })
            .lean();

        const cartWithTotals = user.cart.map(item => ({
            ...item,
            lineTotal: (item.product?.price || 0) * item.qty,
        }));

        const subtotal = cartWithTotals.reduce((s, i) => s + i.lineTotal, 0);
        const total = cartWithTotals.reduce((s, i) => s + i.qty, 0);

        return sendSuccess(res, 200, 'Cart retrieved', {
            items: cartWithTotals,
            subtotal,
            itemCount: total,
        });
    } catch (err) {
        next(err);
    }
};

// ── POST /api/cart ─────────────────────────────────────────────
exports.addToCart = async (req, res, next) => {
    try {
        const { productId, qty = 1, color } = req.body;

        // Verify product exists and is in stock
        const product = await Product.findById(productId).lean();
        if (!product) return sendError(res, 404, 'Product not found');
        if (!product.inStock) return sendError(res, 400, 'Product is out of stock');

        // Load user with current cart
        const user = await User.findById(req.user._id);
        const existingIdx = user.cart.findIndex(
            i => i.product.toString() === productId &&
                i.color === (color || product.colors[0]?.name)
        );

        if (existingIdx !== -1) {
            // Already in cart — increment qty (max 5)
            const newQty = user.cart[existingIdx].qty + qty;
            if (newQty > 5) return sendError(res, 400, 'Maximum 5 units per item allowed');
            user.cart[existingIdx].qty = newQty;
        } else {
            // New cart entry
            user.cart.push({
                product: productId,
                qty: Math.min(qty, 5),
                color: color || product.colors[0]?.name || '',
            });
        }

        await user.save();

        return sendSuccess(res, 200, `${product.name} added to cart`, {
            cartCount: user.cart.reduce((s, i) => s + i.qty, 0),
        });
    } catch (err) {
        next(err);
    }
};

// ── PUT /api/cart/:productId ───────────────────────────────────
// qty=0 removes the item; qty 1–5 updates it
exports.updateCartItem = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const { qty, color } = req.body;

        const user = await User.findById(req.user._id);
        const itemIdx = user.cart.findIndex(i => i.product.toString() === productId);

        if (itemIdx === -1) {
            return sendError(res, 404, 'Item not in cart');
        }

        if (parseInt(qty) === 0) {
            // Remove item when qty set to 0
            user.cart.splice(itemIdx, 1);
        } else {
            user.cart[itemIdx].qty = parseInt(qty);
            if (color) user.cart[itemIdx].color = color;
        }

        await user.save();

        return sendSuccess(res, 200, 'Cart updated', {
            cartCount: user.cart.reduce((s, i) => s + i.qty, 0),
        });
    } catch (err) {
        next(err);
    }
};

// ── DELETE /api/cart/:productId ────────────────────────────────
exports.removeFromCart = async (req, res, next) => {
    try {
        const { productId } = req.params;
        const user = await User.findById(req.user._id);

        const before = user.cart.length;
        user.cart = user.cart.filter(i => i.product.toString() !== productId);

        if (user.cart.length === before) {
            return sendError(res, 404, 'Item not found in cart');
        }

        await user.save();
        return sendSuccess(res, 200, 'Item removed from cart', {
            cartCount: user.cart.reduce((s, i) => s + i.qty, 0),
        });
    } catch (err) {
        next(err);
    }
};

// ── DELETE /api/cart ───────────────────────────────────────────
exports.clearCart = async (req, res, next) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { cart: [] });
        return sendSuccess(res, 200, 'Cart cleared');
    } catch (err) {
        next(err);
    }
};