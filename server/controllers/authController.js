/**
 * ================================================================
 * server/controllers/authController.js — Auth & User API
 * ================================================================
 * POST /api/auth/register  – create account
 * POST /api/auth/login     – start session
 * POST /api/auth/logout    – destroy session
 * GET  /api/auth/me        – current user info
 * PUT  /api/auth/me        – update name / email
 * PUT  /api/auth/password  – change password
 * ================================================================
 */

const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

// ── POST /api/auth/register ────────────────────────────────────
exports.register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Check for existing user
        const exists = await User.findOne({ email });
        if (exists) {
            return sendError(res, 409, 'An account with that email already exists');
        }

        // Create user (password hashed by pre-save hook in User model)
        const user = await User.create({ name, email, password });

        // Start session immediately after registration
        req.session.userId = user._id.toString();

        logger.info(`New user registered: ${email}`);

        return sendSuccess(res, 201, 'Account created successfully', {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } catch (err) {
        next(err);
    }
};

// ── POST /api/auth/login ───────────────────────────────────────
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Explicitly select password (it's excluded by default in the schema)
        const user = await User.findOne({ email }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            // Same generic message for both cases — don't reveal which field is wrong
            return sendError(res, 401, 'Invalid email or password');
        }

        // Regenerate session ID on login to prevent session fixation attacks
        req.session.regenerate(err => {
            if (err) return next(err);

            req.session.userId = user._id.toString();

            // If there was a returnTo URL saved before the login redirect, use it
            const returnTo = req.session.returnTo || null;
            delete req.session.returnTo;

            logger.info(`User logged in: ${email}`);

            return sendSuccess(res, 200, 'Logged in successfully', {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                returnTo,
            });
        });
    } catch (err) {
        next(err);
    }
};

// ── POST /api/auth/logout ──────────────────────────────────────
exports.logout = (req, res, next) => {
    req.session.destroy(err => {
        if (err) {
            logger.error(`Session destroy error: ${err.message}`);
            return next(err);
        }
        res.clearCookie(process.env.SESSION_NAME || 'phoneez_session');
        return sendSuccess(res, 200, 'Logged out successfully');
    });
};

// ── GET /api/auth/me ───────────────────────────────────────────
exports.getMe = async (req, res, next) => {
    try {
        // Populate cart items with product details for the cart display
        const user = await User.findById(req.user._id)
            .populate({
                path: 'cart.product',
                select: 'name price images slug series',
            })
            .lean();

        return sendSuccess(res, 200, 'User retrieved', {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            cart: user.cart,
            cartCount: user.cart.reduce((s, i) => s + i.qty, 0),
            createdAt: user.createdAt,
        });
    } catch (err) {
        next(err);
    }
};

// ── PUT /api/auth/me ───────────────────────────────────────────
exports.updateMe = async (req, res, next) => {
    try {
        // Only allow updating name and email — NOT password or role
        const { name, email } = req.body;
        const updates = {};
        if (name) updates.name = name;
        if (email) updates.email = email.toLowerCase().trim();

        if (!Object.keys(updates).length) {
            return sendError(res, 400, 'Nothing to update');
        }

        const user = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        });

        return sendSuccess(res, 200, 'Profile updated', {
            _id: user._id,
            name: user.name,
            email: user.email,
        });
    } catch (err) {
        next(err);
    }
};

// ── PUT /api/auth/password ─────────────────────────────────────
exports.changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return sendError(res, 400, 'Current password and new password are required');
        }
        if (newPassword.length < 8) {
            return sendError(res, 422, 'New password must be at least 8 characters');
        }

        // Re-fetch user with password field (it's select:false)
        const user = await User.findById(req.user._id).select('+password');

        if (!(await user.comparePassword(currentPassword))) {
            return sendError(res, 401, 'Current password is incorrect');
        }

        user.password = newPassword;
        await user.save(); // triggers bcrypt pre-save hook

        logger.info(`Password changed for user: ${user.email}`);
        return sendSuccess(res, 200, 'Password changed successfully');
    } catch (err) {
        next(err);
    }
};