/**
 * ================================================================
 * server/utils/logger.js — Application Logger (Winston)
 * ================================================================
 * Outputs:
 *  - Console: colorised, human-readable (dev)
 *  - logs/error.log: errors only (persistent)
 *  - logs/combined.log: all levels (persistent)
 *
 * Usage:
 *   const logger = require('./utils/logger');
 *   logger.info('Server started');
 *   logger.error('Something broke', { err });
 * ================================================================
 */

const { createLogger, format, transports } = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

// ── Custom console format: timestamp + coloured level + message ──
const consoleFormat = format.combine(
    format.colorize({ all: true }),
    format.timestamp({ format: 'HH:mm:ss' }),
    format.printf(({ timestamp, level, message, ...meta }) => {
        const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
        return `[${timestamp}] ${level}: ${message}${extra}`;
    })
);

// ── File format: clean JSON for structured querying ──
const fileFormat = format.combine(
    format.timestamp(),
    format.errors({ stack: true }), // include stack traces in logs
    format.json()
);

const logger = createLogger({
    level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'warn' : 'debug'),

    transports: [
        // Console (always)
        new transports.Console({ format: consoleFormat }),

        // Persistent error log
        new transports.File({
            filename: path.join(logsDir, 'error.log'),
            level: 'error',
            format: fileFormat,
            maxsize: 5 * 1024 * 1024,  // 5 MB before rotation
            maxFiles: 5,
        }),

        // Persistent combined log (skip in test to keep output clean)
        ...(process.env.NODE_ENV !== 'test' ? [
            new transports.File({
                filename: path.join(logsDir, 'combined.log'),
                format: fileFormat,
                maxsize: 10 * 1024 * 1024,
                maxFiles: 5,
            }),
        ] : []),
    ],

    // Don't crash when logging throws
    exitOnError: false,
});

module.exports = logger;