/**
 * ================================================================
 * server/routes/cartRoutes.js — /api/cart
 * ================================================================
 */

const express = require('express');
const router = express.Router();
const cc = require('../controllers/cartController');
const { requireAuth } = require('../middleware/auth');
const { validate, rules } = require('../middleware/validate');

// All cart routes require authentication
router.use(requireAuth);

router.get('/', cc.getCart);
router.post('/', validate(rules.addToCart), cc.addToCart);
router.put('/:productId', validate(rules.updateCartItem), cc.updateCartItem);
router.delete('/:productId', cc.removeFromCart);
router.delete('/', cc.clearCart);

module.exports = router;