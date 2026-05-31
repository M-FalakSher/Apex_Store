/**
 * ================================================================
 * server/routes/productRoutes.js — /api/products
 * ================================================================
 */

const express = require('express');
const router = express.Router();
const pc = require('../controllers/productController');
const rc = require('../controllers/reviewController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { validate, rules } = require('../middleware/validate');

// ── Public routes ──────────────────────────────────────────────
router.get('/', validate(rules.productQuery), pc.getProducts);
router.get('/featured', pc.getFeaturedProducts);
router.get('/series', pc.getSeries);
router.get('/:id', pc.getProduct);

// ── Product reviews (nested) ───────────────────────────────────
router.get('/:productId/reviews', rc.getReviews);
router.post('/:productId/reviews', requireAuth, validate(rules.createReview), rc.createReview);
router.delete('/:productId/reviews/:id', requireAuth, rc.deleteReview);

// ── Admin-only product CRUD ────────────────────────────────────
router.post('/', requireAuth, requireAdmin, validate(rules.createProduct), pc.createProduct);
router.put('/:id', requireAuth, requireAdmin, pc.updateProduct);
router.patch('/:id', requireAuth, requireAdmin, pc.patchProduct);
router.delete('/:id', requireAuth, requireAdmin, pc.deleteProduct);

module.exports = router;