/**
 * ================================================================
 * server/utils/apiResponse.js — Standardised API Response Helpers
 * ================================================================
 * Every JSON response from the API follows the same envelope:
 *
 *   Success:
 *   { "success": true,  "message": "...", "data": {...}, "meta": {...} }
 *
 *   Error:
 *   { "success": false, "message": "...", "errors": [...] }
 *
 * This consistency makes it easy for the frontend to handle responses
 * without checking different response shapes per endpoint.
 * ================================================================
 */

/**
 * Send a successful JSON response.
 *
 * @param {import('express').Response} res
 * @param {number}  statusCode  – HTTP status (default 200)
 * @param {string}  message     – human-readable message
 * @param {*}       data        – payload (object, array, etc.)
 * @param {object}  [meta]      – pagination / extra metadata
 */
function sendSuccess(res, statusCode = 200, message = 'Success', data = null, meta = null) {
    const body = { success: true, message };
    if (data !== null) body.data = data;
    if (meta !== null) body.meta = meta;
    return res.status(statusCode).json(body);
}

/**
 * Send an error JSON response.
 *
 * @param {import('express').Response} res
 * @param {number}  statusCode  – HTTP status (default 500)
 * @param {string}  message     – human-readable error message
 * @param {Array}   [errors]    – validation errors array (optional)
 */
function sendError(res, statusCode = 500, message = 'Internal Server Error', errors = null) {
    const body = { success: false, message };
    if (errors) body.errors = errors;
    return res.status(statusCode).json(body);
}

/**
 * Build pagination metadata object.
 * Attach as the `meta` param of sendSuccess() on list endpoints.
 *
 * @param {number} total   – total matching documents
 * @param {number} page    – current page (1-indexed)
 * @param {number} limit   – items per page
 * @returns {object}
 */
function paginationMeta(total, page, limit) {
    return {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
    };
}

module.exports = { sendSuccess, sendError, paginationMeta };