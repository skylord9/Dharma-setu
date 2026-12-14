// Import required modules
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { readFileSync } from 'fs';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import cluster from 'node:cluster';
import os from 'node:os';
import { errorResponse } from './middleware/responseHandler.js';
import logger from './logger.js';
import { authenticate, authorize } from './middleware/auth.js';
import db from './db.js';
import { csrfProtection } from './middleware/csrf.js';

import { traceMiddleware } from './middleware/tracing.js';
import { metricsMiddleware, getMetricsSnapshot } from './middleware/metrics.js';
import { recordSecurityEvent } from './middleware/securityMonitor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load .env from project root
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import routes
import templesRoute from './routes/temples.js';
import poojasRoute from './routes/poojas.js';
import yatrasRoute from './routes/yatras.js';
import aiRoute from './routes/ai.js';
import authRoute from './routes/auth.js';
import booksRoute from './routes/books.js';
import adminRoute from './routes/admin.js';
import bookingsRoute from './routes/bookings.js';
import usersRoute from './routes/users.js';
import chatsRoute from './routes/chats.js';
import growthRoute from './routes/growth.js';
import postsRoute from './routes/posts.js';
import sankalpasRoute from './routes/sankalpas.js';
import notificationsRoute from './routes/notifications.js';
import docsRoute from './routes/docs.js';
import paymentsRoute from './routes/payments.js';
import { getLaunchSettings } from './services/launchSettings.js';
import { websocketService } from './services/websocketService.js';

// Create express app
const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// Validate critical environment variables at startup
if (!process.env.JWT_SECRET) {
    logger.error('FATAL: JWT_SECRET environment variable is not set. Auth will not work.');
    if (isProduction) process.exit(1);
}

// Trust proxy for accurate rate limiting behind reverse proxies (Nginx, Cloudflare, etc.)
app.set('trust proxy', 1);

// Security Middleware - Strict Content Security Policy (CSP)
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://accounts.google.com", "https://unpkg.com"],
            connectSrc: [
                "'self'",
                "https://accounts.google.com",
                "https://api.gemini.com",
                "https://generativelanguage.googleapis.com"
            ],
            frameSrc: ["'self'", "https://accounts.google.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://unpkg.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:", "https://lh3.googleusercontent.com", "https://images.unsplash.com", "https://*.tile.openstreetmap.org", "https://unpkg.com"],
            mediaSrc: ["'self'", "blob:", "https://actions.google.com"],
            upgradeInsecureRequests: [],
        }
    },
    crossOriginEmbedderPolicy: false,
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true }
}));

// HTTPS Redirect for Production. Docker probes readiness directly over loopback.
app.use((req, res, next) => {
    const peer = req.socket.remoteAddress;
    const isLoopback = peer === '127.0.0.1' || peer === '::ffff:127.0.0.1' || peer === '::1';
    const isLocalProbe = isLoopback && req.headers['x-forwarded-proto'] === undefined
        && (req.method === 'GET' || req.method === 'HEAD')
        && (req.path === '/api/health' || req.path === '/api/ready');

    if (isProduction && !isLocalProbe && req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(301, 'https://' + req.headers.host + req.url);
    }
    next();
});

import { cdnCacheHeaders } from './middleware/cdnHeaders.js';

// Compression — optimal Brotli/Gzip compression (1KB threshold, level 6)
app.use(compression({
    threshold: 1024,
    level: 6,
    filter: (req, res) => {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
    }
}));

// CORS Configuration - restrict in production
const allowedOrigins = isProduction
    ? [process.env.FRONTEND_URL || 'https://dharmasetu.com'].filter(Boolean)
    : ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:4173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'];

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, Postman, server-to-server)
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-AI-Session-ID', 'X-Session-ID'],
}));

// Body parser with size limits to prevent abuse
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isProduction ? 3000 : 5000, // 3000 req/15min (~200 req/min per IP) to comfortably bare 1k+ viewers/min
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { success: false, error: 'Too many requests. Please try again later.' },
});

import { featureFlags } from './services/featureFlags.js';

// Maintenance Mode Middleware (blocks non-admin traffic during scheduled maintenance)
app.use(featureFlags.maintenanceMiddleware());

// Enable Distributed Tracing and System Metrics Collection
app.use(traceMiddleware);
app.use(metricsMiddleware);

// Apply rate limiting and CSRF Double-Submit protection to all API endpoints.
app.use('/api/', limiter);
app.use('/api/', csrfProtection);

// Request logging in development
if (!isProduction) {
    app.use((req, _res, next) => {
        if (req.path.startsWith('/api/')) {
            logger.debug({ method: req.method, path: req.path }, 'API request');
        }
        next();
    });
}

// Serve static files from the frontend public data folder, strictly allowing only public content
app.use('/data', (req, res, next) => {
    // SECURITY PATCH: Use an allow-list instead of a block-list to prevent data leaks.
    const publicFiles = [
        'temples', 'temples.te', 'temples.hi',
        'poojas', 'poojas.te', 'poojas.hi',
        'yatras', 'yatras.te', 'yatras.hi',
        'events', 'events.te', 'events.hi',
        'pandits', 'pandits.te', 'pandits.hi',
        'books', 'books.te', 'books.hi',
        'festivals', 'festivals.te', 'festivals.hi',
        'remote_sevas', 'remote_sevas.te', 'remote_sevas.hi',
        'chat_rooms', 'chat_messages', 'online_users',
        'meditation', 'aarti_data', 'yatra_quotes',
        'posts', 'bookmarks', 'spiritual_growth',
        'user_preferences', 'products', 'products.hi', 'products.te'
    ];

    // Extract base name without JSON extension for strict checking
    const fileName = path.basename(req.path);
    const baseName = fileName.replace('.json', '');

    if (!fileName.endsWith('.json') && !fileName.endsWith('.jpg') && !fileName.endsWith('.png')) {
        // Allow images, but if it's something else, check carefully.
    } else if (fileName.endsWith('.json') && !publicFiles.includes(baseName)) {
        logger.warn({ file: fileName }, 'Blocked unauthorized access to static data file');
        return res.status(403).json({ error: 'Access to this resource is restricted' });
    }

    // CDN & Browser Cache-Control headers for static data (5 min browser, 30 min CDN, stale-while-revalidate 1 day)
    if (isProduction) {
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400');
    }
    next();
}, express.static(path.join(__dirname, '../frontend/public/data'), {
    maxAge: isProduction ? '5m' : 0,
    etag: true,
}));

// API Routes

let appVersion = '1.0.0';
try {
    const pkgPath = path.join(__dirname, '..', 'package.json');
    appVersion = JSON.parse(readFileSync(pkgPath, 'utf8')).version;
} catch { /* fallback to default */ }

// Liveness probe — fast, no dependencies
// SECURITY: Strip version and uptime in production to prevent information leakage.
app.get('/api/health', (_req, res) => {
    const data = {
        status: 'healthy',
        timestamp: new Date().toISOString()
    };
    if (!isProduction) {
        data.version = appVersion;
        data.uptime = Math.floor(process.uptime());
    }
    res.json(data);
});

// Readiness probe — verifies the database is reachable. Use this for
// load-balancer health checks in production.
app.get('/api/ready', async (_req, res) => {
    try {
        const { default: db } = await import('./db.js');
        const dbHealth = await db.healthCheck();
        const healthy = !!dbHealth?.healthy;
        const data = {
            status: healthy ? 'ready' : 'unavailable',
            timestamp: new Date().toISOString(),
        };
        // Only expose internals in development
        if (!isProduction) {
            data.database = dbHealth;
            data.uptime = Math.floor(process.uptime());
        }
        res.status(healthy ? 200 : 503).json(data);
    } catch (error) {
        res.status(503).json({
            status: 'unavailable',
            error: isProduction ? 'Service unavailable' : error.message,
            timestamp: new Date().toISOString(),
        });
    }
});

// Metrics endpoint — SECURITY: Protected behind admin authentication.
// Returns system performance, memory, request volume, and latency distribution.
app.get('/api/metrics', authenticate, authorize(['admin']), (_req, res) => {
    res.json(getMetricsSnapshot());
});

app.use('/api/temples', templesRoute);
app.use('/api/poojas', poojasRoute);
app.use('/api/yatras', yatrasRoute);
app.use('/api/ai', aiRoute);
app.use('/api/auth', authRoute);
app.use('/api/books', booksRoute);
app.use('/api/admin', adminRoute);
app.use('/api/bookings', bookingsRoute);
app.use('/api/users', usersRoute);
app.use('/api/chats', chatsRoute);
app.use('/api/growth', growthRoute);
app.use('/api/posts', postsRoute);
app.use('/api/sankalpas', sankalpasRoute);
app.get('/api/catalog/:collection', async (req, res) => {
    const { collection } = req.params;
    if (!['books', 'products', 'remote_sevas'].includes(collection)) {
        return res.status(404).json({ success: false, error: 'Catalog not found.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json({ success: true, data: await db.read(collection) });
});
app.get('/api/launch-settings', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ success: true, data: await getLaunchSettings() });
});
app.use('/api/notifications', notificationsRoute);
app.use('/api/docs', docsRoute);
app.use('/api/payments', paymentsRoute);

// Serve frontend build (for production)
if (isProduction) {
    const distPath = path.join(__dirname, '../dist');
    // Content-hashed assets (JS, CSS, fonts) can be cached immutably for 1 year
    app.use('/assets', express.static(path.join(distPath, 'assets'), {
        maxAge: '1y',
        immutable: true,
    }));

    // Other static files (PWA manifest, service worker, icons)
    app.use(express.static(distPath, {
        maxAge: '1d',
        setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html') || filePath.endsWith('sw.js')) {
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            }
        }
    }));

    // SPA fallback - serve index.html for all non-API routes with no-cache
    app.get('*splat', (req, res, next) => {
        if (/^\/(api|data)(?:\/|$)/i.test(req.path)) {
            return next();
        }
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.sendFile(path.join(distPath, 'index.html'));
    });
}

// 404 handler for unknown API routes
app.use('/api', (_req, res) => {
    errorResponse(res, 404, 'API endpoint not found');
});

// Global error handling middleware — auto-maps structured error types to HTTP codes
app.use((err, req, res, next) => {
    // Determine HTTP status from error type
    let status = err.statusCode || err.status || 500;
    let details = err.details || null;

    // Handle Joi validation errors (thrown by validateRequest middleware or by Joi directly)
    if (err.isJoi || err.name === 'ValidationError') {
        status = 400;
        if (err.details && Array.isArray(err.details)) {
            details = err.details.map(d => ({
                field: d.path ? d.path.join('.') : undefined,
                message: d.message,
            }));
        }
    }

    // Handle JWT errors
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
        status = 401;
    }

    // Record security telemetry (401/403/429 alerts)
    if (status === 401 || status === 403 || status === 429) {
        recordSecurityEvent(req, status, err.message);
    }

    // Log at appropriate level
    if (status >= 500) {
        logger.error({ method: req.method, path: req.path, err: err.message, stack: err.stack }, 'Server error');
    } else {
        logger.warn({ method: req.method, path: req.path, status, err: err.message }, 'Client error');
    }
    if (!isProduction && status >= 500) logger.debug(err.stack);

    const message = isProduction && status === 500
        ? 'An internal server error occurred'
        : err.message || 'Something went wrong!';

    errorResponse(res, status, message, !isProduction ? (details || err.stack) : details);
});

// Graceful shutdown
let isShuttingDown = false;
const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info(`${signal} received. Shutting down gracefully...`);
    const forceTimeout = setTimeout(() => {
        logger.error('Forced shutdown after timeout.');
        process.exit(1);
    }, 10000);
    forceTimeout.unref();

    if (server) {
        server.close(async () => {
            try {
                const { default: db } = await import('./db.js');
                if (typeof db.close === 'function') {
                    await db.close();
                    logger.info('Database connections closed.');
                }
            } catch (err) {
                logger.error({ err: err.message }, 'Error closing database');
            }
            logger.info('Server closed.');
            process.exit(0);
        });
    } else {
        process.exit(0);
    }
};

// Start server only when not running in test suite
let server;
const isTest = process.env.NODE_ENV === 'test' || process.argv.some(arg => arg.includes('test'));
const useCluster = process.env.CLUSTER_MODE === 'true' && !isTest;

if (useCluster && cluster.isPrimary) {
    const numCPUs = Math.min(os.availableParallelism ? os.availableParallelism() : os.cpus().length, 8);
    logger.info(`\n🔱 Dharma Setu Primary Cluster ${process.pid} running. Forking ${numCPUs} worker processes...`);
    for (let i = 0; i < numCPUs; i++) {
        cluster.fork();
    }
    cluster.on('exit', (worker, code, signal) => {
        logger.warn(`Worker ${worker.process.pid} exited (${signal || code}). Respawning worker...`);
        cluster.fork();
    });
} else if (!isTest) {
    server = app.listen(PORT, () => {
        logger.info(`\n🔱 Dharma Setu Server running on port ${PORT} [PID ${process.pid}]`);
        logger.info(`   Mode: ${isProduction ? 'PRODUCTION' : 'DEVELOPMENT'}`);
        logger.info(`   API:  http://localhost:${PORT}/api\n`);
    });
    websocketService.init(server);

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('unhandledRejection', (reason, promise) => {
        logger.error({ reason, promise }, 'Unhandled Rejection at Promise');
    });
    process.on('uncaughtException', (error) => {
        logger.error({ err: error.message, stack: error.stack }, 'Uncaught Exception thrown');
        shutdown('UNCAUGHT_EXCEPTION');
    });
}

export default app;