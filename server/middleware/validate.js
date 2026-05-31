/**
 * ================================================================
 * server/middleware/validate.js — Request Validation Middleware
 * ================================================================
 * Uses express-validator to define reusable validation rule chains.
 * Call validate(rules) before your controller in route definitions.
 *
 * Usage in routes:
 *   router.post('/register', validate(rules.register), authController.register);
 * ================================================================
 */

const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

/**
 * Run validation rules and short-circuit with 422 if any fail.
 * @param {import('express-validator').ValidationChain[]} rules
 * @returns {import('express').RequestHandler[]}
 */
function validate(rules) {
    return [
        ...rules,
        (req, res, next) => {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                const messages = errors.array().map(e => e.msg);
                return sendError(res, 422, 'Validation failed', messages);
            }
            next();
        },
    ];
}

/* ── Rule sets ────────────────────────────────────────────────── */
const rules = {

    // ── Auth ─────────────────────────────────────────────────────
    register: [
        body('name')
            .trim()
            .notEmpty().withMessage('Name is required')
            .isLength({ max: 60 }).withMessage('Name cannot exceed 60 characters'),
        body('email')
            .trim()
            .isEmail().withMessage('Please provide a valid email')
            .normalizeEmail(),
        body('password')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
            .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
            .matches(/[0-9]/).withMessage('Password must contain at least one number'),
    ],

    login: [
        body('email').trim().isEmail().withMessage('Valid email required').normalizeEmail(),
        body('password').notEmpty().withMessage('Password is required'),
    ],

    // ── Products ─────────────────────────────────────────────────
    createProduct: [
        body('name').trim().notEmpty().withMessage('Product name is required'),
        body('series').isInt({ min: 13, max: 20 }).withMessage('Series must be between 13 and 20'),
        body('year').isInt({ min: 2021 }).withMessage('Year must be 2021 or later'),
        body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
        body('specs.chip').notEmpty().withMessage('Chip is required'),
        body('specs.display').notEmpty().withMessage('Display is required'),
        body('specs.camera').notEmpty().withMessage('Camera is required'),
        body('specs.battery').notEmpty().withMessage('Battery is required'),
        body('specs.storage').notEmpty().withMessage('Storage is required'),
        body('specs.weight').notEmpty().withMessage('Weight is required'),
    ],

    // ── Cart ─────────────────────────────────────────────────────
    addToCart: [
        body('productId').isMongoId().withMessage('Invalid product ID'),
        body('qty')
            .optional()
            .isInt({ min: 1, max: 5 }).withMessage('Quantity must be between 1 and 5'),
        body('color').optional().trim().isLength({ max: 50 }),
    ],

    updateCartItem: [
        param('productId').isMongoId().withMessage('Invalid product ID'),
        body('qty').isInt({ min: 0, max: 5 }).withMessage('Quantity must be between 0 and 5'),
    ],

    // ── Orders ───────────────────────────────────────────────────
    placeOrder: [
        body('shippingAddress.name').trim().notEmpty().withMessage('Shipping name is required'),
        body('shippingAddress.line1').trim().notEmpty().withMessage('Address line 1 is required'),
        body('shippingAddress.city').trim().notEmpty().withMessage('City is required'),
        body('shippingAddress.state').trim().notEmpty().withMessage('State is required'),
        body('shippingAddress.zip').trim().notEmpty().withMessage('ZIP code is required'),
    ],

    // ── Reviews ──────────────────────────────────────────────────
    createReview: [
        param('productId').isMongoId().withMessage('Invalid product ID'),
        body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
        body('title').optional().trim().isLength({ max: 80 }),
        body('body').optional().trim().isLength({ max: 1000 }),
    ],

    // ── Pagination / filter queries ───────────────────────────────
    productQuery: [
        query('page').optional().isInt({ min: 1 }).withMessage('Page must be ≥ 1'),
        query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be 1–50'),
        query('series').optional().isInt({ min: 13, max: 20 }),
        query('sort').optional().isIn(['newest', 'price-asc', 'price-desc', 'name', 'rating']),
    ],
};

module.exports = { validate, rules };