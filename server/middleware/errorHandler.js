/**
 * ================================================================
 * server/middleware/errorHandler.js — Global Error Handler
 * ================================================================
 * Express error-handling middleware (4 parameters: err, req, res, next).
 * Must be registered LAST in app.js — after all routes.
 *
 * Handles:
 *  - Mongoose CastError (invalid ObjectId) → 400
 *  - Mongoose ValidationError              → 422
 *  - Mongoose Duplicate key (code 11000)   → 409
 *  - All other errors                      → 500
 *
 * In production: generic messages (no stack traces to client).
 * In development: full error details for debugging.
 * ================================================================
 */

const logger = require('../utils/logger');

/**
 * Normalise a Mongoose CastError (e.g. invalid _id format) to a 400.
 * @param {Error} err
 * @returns {{ status: number, message: string }}
 */
function handleCastError(err) {
    return { status: 400, message: `Invalid ${err.path}: "${err.value}"` };
}

/**
 * Normalise a Mongoose ValidationError (required fields, min/max, etc.) to a 422.
 * @param {Error} err
 * @returns {{ status: number, message: string, errors: string[] }}
 */
function handleValidationError(err) {
    const errors = Object.values(err.errors).map(e => e.message);
    return {
        status: 422,
        message: 'Validation failed',
        errors,
    };
}

/**
 * Normalise a MongoDB duplicate key error (code 11000) to a 409.
 * Extracts the field name from the error message.
 * @param {Error} err
 * @returns {{ status: number, message: string }}
 */
function handleDuplicateKey(err) {
    // err.keyValue = { email: 'test@test.com' }
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field] || '';
    return { status: 409, message: `${field} "${value}" is already in use.` };
}

// ── Main error-handling middleware ─────────────────────────────
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    let status = err.statusCode || err.status || 500;
    let message = err.message || 'Something went wrong';
    let errors = null;

    // ── Normalise known error types ────────────────────────────
    if (err.name === 'CastError') {
        ({ status, message } = handleCastError(err));
    } else if (err.name === 'ValidationError') {
        ({ status, message, errors } = handleValidationError(err));
    } else if (err.code === 11000) {
        ({ status, message } = handleDuplicateKey(err));
    }

    // ── Log server-side errors ─────────────────────────────────
    if (status >= 500) {
        logger.error(`[${req.method}] ${req.originalUrl} → ${status} ${message}`, {
            stack: err.stack,
            body: req.body,
            user: req.user?._id,
        });
    } else {
        logger.warn(`[${req.method}] ${req.originalUrl} → ${status} ${message}`);
    }

    // ── Determine response format ──────────────────────────────
    const isApiRequest =
        req.originalUrl.startsWith('/api/') ||
        req.xhr ||
        req.headers.accept?.includes('application/json');

    if (isApiRequest) {
        // JSON response for API consumers
        const body = { success: false, message };
        if (errors) body.errors = errors;
        if (process.env.NODE_ENV !== 'production') body.stack = err.stack;
        return res.status(status).json(body);
    }

    // HTML response for browser page requests
    return res.status(status).render('error', {
        title: status >= 500 ? 'Server Error' : 'Error',
        message: process.env.NODE_ENV === 'production' && status >= 500
            ? 'Something went wrong. Please try again later.'
            : message,
        status,
        stack: process.env.NODE_ENV !== 'production' ? err.stack : null,
        user: req.user,
    });
}

/**
 * Catch-all for requests that didn't match any route (404 handler).
 * Register this BEFORE errorHandler, AFTER all routes.
 */
function notFoundHandler(req, res, next) {
    const err = new Error(`Route not found: ${req.originalUrl}`);
    err.statusCode = 404;
    next(err);
}

module.exports = { errorHandler, notFoundHandler };