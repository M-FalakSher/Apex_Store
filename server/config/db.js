/**
 * ================================================================
 * server/config/db.js — MongoDB Connection Manager
 * ================================================================
 * Handles:
 *  - Initial connection with retry logic (5 attempts, exp backoff)
 *  - Graceful shutdown on SIGINT / SIGTERM
 *  - Connection event logging
 *  - Mongoose global configuration (strictQuery, etc.)
 * ================================================================
 */

const mongoose = require('mongoose');
const logger = require('../utils/logger');

// ── Mongoose global settings ──────────────────────────────────
// Suppress the strictQuery deprecation warning in Mongoose 7+
mongoose.set('strictQuery', true);

/**
 * Connect to MongoDB with exponential back-off retry.
 *
 * @param {number} retries   – how many attempts remain
 * @param {number} delayMs   – current wait before next attempt (ms)
 * @returns {Promise<void>}
 */
async function connectDB(retries = 5, delayMs = 2000) {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/phoneez';

    try {
        await mongoose.connect(uri, {
            // These options make connection handling reliable:
            serverSelectionTimeoutMS: 5000,  // fail fast if no server found
            socketTimeoutMS: 45000, // drop slow operations
            maxPoolSize: 10,    // max simultaneous connections
            minPoolSize: 2,     // keep a few connections warm
        });

        logger.info(`✅  MongoDB connected → ${mongoose.connection.host}`);

        // ── Event listeners ────────────────────────────────────────
        mongoose.connection.on('error', err => {
            logger.error(`MongoDB error: ${err.message}`);
        });

        mongoose.connection.on('disconnected', () => {
            logger.warn('MongoDB disconnected. Attempting reconnect…');
        });

        mongoose.connection.on('reconnected', () => {
            logger.info('MongoDB reconnected');
        });

    } catch (err) {
        if (retries === 0) {
            logger.error(`MongoDB connection failed after all retries: ${err.message}`);
            process.exit(1); // crash loudly — let process manager restart the app
        }

        logger.warn(`MongoDB connection failed (${err.message}). Retrying in ${delayMs}ms… (${retries} attempts left)`);
        await new Promise(res => setTimeout(res, delayMs));
        return connectDB(retries - 1, delayMs * 2); // exponential back-off
    }
}

/**
 * Gracefully close the MongoDB connection.
 * Called on SIGINT / SIGTERM so in-flight operations can finish.
 */
async function disconnectDB() {
    try {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed gracefully');
    } catch (err) {
        logger.error(`Error closing MongoDB connection: ${err.message}`);
    }
}

module.exports = { connectDB, disconnectDB };