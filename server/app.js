/**
 * ================================================================
 * server/app.js — Express Application
 * ================================================================
 * This file:
 *  1. Loads environment variables
 *  2. Creates and configures the Express app
 *  3. Registers all middleware (security, sessions, parsing)
 *  4. Mounts all routes (API + page)
 *  5. Connects to MongoDB
 *  6. Starts the HTTP server
 *  7. Handles graceful shutdown
 * ================================================================
 */

'use strict';

// ── Environment ─────────────────────────────────────────────────
// Load .env BEFORE anything else (dotenv needs to run first)
require('dotenv').config();

const express = require('express');
const path = require('path');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoSanitize = require('express-mongo-sanitize');
const methodOverride = require('method-override');
const hpp = require('hpp');

const { connectDB, disconnectDB } = require('./config/db');
const { loadUser } = require('./middleware/auth');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// ── Route imports ───────────────────────────────────────────────
const pageRoutes = require('./routes/pageRoutes');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');

// ── Create app ──────────────────────────────────────────────────
const app = express();

/* ================================================================
   SECURITY MIDDLEWARE
   Helmet sets safe HTTP headers (CSP, HSTS, X-Frame-Options, etc.)
================================================================ */
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https:", "http:"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            connectSrc: ["'self'"],
        },
    },
}));

/* ================================================================
   CORS
   Allow cross-origin requests from the configured origin
   (useful when running a separate frontend SPA in future)
================================================================ */
app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true, // needed for cookies / session
}));

/* ================================================================
   REQUEST PARSING
================================================================ */
app.use(express.json({ limit: '10kb' }));        // JSON body (capped to prevent large payloads)
app.use(express.urlencoded({ extended: true, limit: '10kb' })); // Form bodies
app.use(methodOverride('_method'));              // Support PUT/DELETE from HTML forms via ?_method=

/* ================================================================
   SANITIZATION
   Prevent NoSQL injection: { "email": { "$gt": "" } }
   Prevent HTTP parameter pollution: ?sort=price&sort=name
================================================================ */
app.use(mongoSanitize());
app.use(hpp({ whitelist: ['series', 'sort', 'page', 'limit'] }));

/* ================================================================
   COMPRESSION
   Gzip responses for faster page loads
================================================================ */
app.use(compression());

/* ================================================================
   LOGGING
   HTTP request log — pretty in dev, JSON in prod
================================================================ */
if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(
        process.env.NODE_ENV === 'production' ? 'combined' : 'dev',
        { stream: { write: msg => logger.http(msg.trim()) } }
    ));
}

/* ================================================================
   RATE LIMITING
   Protects against brute-force and DoS attacks.
   Stricter limit on auth endpoints.
================================================================ */
const globalLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 min
    max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
    message: { success: false, message: 'Too many requests — please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 min window
    max: 20,               // only 20 login attempts per window
    message: { success: false, message: 'Too many auth attempts — please wait 15 minutes.' },
});

app.use('/api/', globalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

/* ================================================================
   SESSIONS (MongoDB-backed)
   Using connect-mongo so sessions survive server restarts.
================================================================ */
app.use(session({
    name: process.env.SESSION_NAME || 'phoneez_session',
    secret: process.env.SESSION_SECRET || 'dev_secret_change_in_production',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI || 'mongodb://localhost:27017/phoneez',
        touchAfter: 24 * 3600,  // lazy session update (once per 24h unless data changes)
        ttl: 7 * 24 * 3600, // session TTL: 7 days
    }),
    cookie: {
        httpOnly: true,  // JS can't read cookie (XSS protection)
        secure: process.env.NODE_ENV === 'production', // HTTPS only in prod
        sameSite: 'lax',
        maxAge: parseInt(process.env.SESSION_MAX_AGE) || 7 * 24 * 60 * 60 * 1000,
    },
}));

/* ================================================================
   LOAD AUTHENTICATED USER
   Runs on every request. Attaches req.user from session.
================================================================ */
app.use(loadUser);

/* ================================================================
   TEMPLATE ENGINE — EJS for server-rendered pages
================================================================ */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../client/views'));

/* ================================================================
   STATIC FILES
================================================================ */
app.use(express.static(path.join(__dirname, '../client/public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '7d' : '0',
    etag: true,
}));

/* ================================================================
   ROUTES
   Order matters: more specific routes before catch-alls.
================================================================ */

// ── REST API routes ─────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// ── Server-rendered page routes ─────────────────────────────────
app.use('/', pageRoutes);

/* ================================================================
   ERROR HANDLING
   Must be registered AFTER all routes.
================================================================ */
app.use(notFoundHandler);
app.use(errorHandler);

/* ================================================================
   START SERVER
================================================================ */
const PORT = parseInt(process.env.PORT) || 3000;

async function start() {
    try {
        // Connect to DB before accepting traffic
        await connectDB();

        const server = app.listen(PORT, () => {
            logger.info(`🚀  phoneez server running on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`);
        });

        // ── Graceful shutdown ──────────────────────────────────────
        // Handle SIGINT (Ctrl+C) and SIGTERM (Docker / process manager stop)
        async function shutdown(signal) {
            logger.info(`${signal} received. Shutting down gracefully…`);

            server.close(async () => {
                logger.info('HTTP server closed');
                await disconnectDB();
                logger.info('Shutdown complete');
                process.exit(0);
            });

            // Force shutdown after 10s if graceful close stalls
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 10_000);
        }

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

        // Catch unhandled promise rejections (shouldn't happen but safety net)
        process.on('unhandledRejection', (reason, promise) => {
            logger.error('Unhandled rejection', { reason, promise });
        });

        return server;
    } catch (err) {
        logger.error(`Failed to start server: ${err.message}`);
        process.exit(1);
    }
}

// Start the server (not called when imported for testing)
if (require.main === module) {
    start();
}

module.exports = app; // export for supertest