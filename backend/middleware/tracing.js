import crypto from 'crypto';
import logger from '../logger.js';

/**
 * Tracing Middleware
 * Attaches a unique X-Trace-ID and X-Span-ID to each incoming HTTP request
 * and propagates it via response headers and logger context.
 */
export const traceMiddleware = (req, res, next) => {
    const traceId = req.headers['x-trace-id'] || req.headers['x-request-id'] || crypto.randomUUID();
    const spanId = crypto.randomUUID().slice(0, 8);

    req.traceId = traceId;
    req.spanId = spanId;

    res.setHeader('X-Trace-ID', traceId);
    res.setHeader('X-Span-ID', spanId);

    // Attach request timing
    req.startTime = Date.now();

    res.on('finish', () => {
        const durationMs = Date.now() - req.startTime;
        if (req.path.startsWith('/api/') && req.path !== '/api/health' && req.path !== '/api/ready' && req.path !== '/api/metrics') {
            logger.info({
                traceId,
                spanId,
                method: req.method,
                path: req.path,
                status: res.statusCode,
                durationMs,
                userId: req.user?.id || null,
            }, 'HTTP Response Completed');
        }
    });

    next();
};
