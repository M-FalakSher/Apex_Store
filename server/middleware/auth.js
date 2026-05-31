/**
 * ================================================================
 * server/middleware/auth.js — Authentication & Authorisation
 * ================================================================
 * Session-based auth (no JWT — keeps it simple for SSR + API).
 *
 * Middleware exported:
 *   requireAuth    – user must be logged in
 *   requireAdmin   – user must be admin
 *   optionalAuth   – attaches user if logged in, doesn't block
 *   loadUser       – loads full User doc from session userId
 * ================================================================
 */

const User = require('../models/User');
const { sendError } = require('../utils/apiResponse');
const logger = require('../utils/logger');

/**
 * Load User document from DB using session.userId.
 * Attaches user to req.user. Called once at the top of every
 * request via app.use(loadUser) in app.js.
 *
 * We use .select('+password') only on login — here we skip it.
 */
async function loadUser(req, _res, next) {
    req.user = null; // default

    if (!req.session?.userId) return next();

    try {
        req.user = await User.findById(req.session.userId).lean();
        if (!req.user) {
            // Session points to a deleted user — clear it
            req.session.destroy();
        }
    } catch (err) {
        logger.error(`loadUser error: ${err.message}`);
        // Don't block the request — just continue without a user
    }

    next();
}

/**
 * Require that the request comes from an authenticated user.
 * Responds with 401 for API routes, redirect for HTML routes.
 */
function requireAuth(req, res, next) {
    if (req.user) return next();

    // Detect API request vs browser navigation
    if (req.xhr || req.headers.accept?.includes('application/json') || req.path.startsWith('/api/')) {
        return sendError(res, 401, 'Authentication required. Please log in.');
    }

    // For page requests: redirect to login, preserving the intended destination
    req.session.returnTo = req.originalUrl;
    return res.redirect('/auth/login');
}

/**
 * Require admin role.
 * Must be used AFTER requireAuth.
 */
function requireAdmin(req, res, next) {
    if (req.user?.role === 'admin') return next();

    if (req.path.startsWith('/api/')) {
        return sendError(res, 403, 'Access denied. Admin privileges required.');
    }

    return res.status(403).render('error', {
        title: 'Access Denied',
        message: 'You do not have permission to access this page.',
        status: 403,
    });
}

/**
 * Optional auth — attach user if available but never block.
 * Use this for pages where being logged in enhances the experience
 * but isn't required (e.g. product listing).
 */
function optionalAuth(req, _res, next) {
    // loadUser already ran via app.use — req.user is set or null
    next();
}

module.exports = { loadUser, requireAuth, requireAdmin, optionalAuth };