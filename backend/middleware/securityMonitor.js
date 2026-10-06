import logger from '../logger.js';

// Sliding-window tracking for security events per client IP
const ipFailureMap = new Map(); // ip -> Array of timestamps
const WINDOW_MS = 60 * 1000;    // 1 minute window
const ALERT_THRESHOLD = 5;      // 5 failures within 1 minute triggers alert

// Aggregated security counters
const securityStats = {
    authFailures: 0,
    rateLimitHits: 0,
    blockedInjections: 0,
    alertsTriggered: 0,
    lastAlert: null,
};

/**
 * Record and inspect client failures (401/403/429) for attack patterns.
 */
export const recordSecurityEvent = (req, statusCode, reason) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();

    if (statusCode === 429) {
        securityStats.rateLimitHits++;
        logger.warn({ ip, path: req.originalUrl, securityEvent: 'RATE_LIMIT_EXCEEDED' }, 'Security Monitor: Rate limit exceeded');
        return;
    }

    if (statusCode === 401 || statusCode === 403) {
        securityStats.authFailures++;
        let timestamps = ipFailureMap.get(ip) || [];
        timestamps = timestamps.filter(t => now - t < WINDOW_MS);
        timestamps.push(now);
        ipFailureMap.set(ip, timestamps);

        if (timestamps.length >= ALERT_THRESHOLD) {
            securityStats.alertsTriggered++;
            securityStats.lastAlert = {
                ip,
                type: 'BRUTE_FORCE_OR_SCANNING_DETECTED',
                count: timestamps.length,
                timestamp: new Date().toISOString(),
            };

            logger.error({
                securityAlert: true,
                severity: 'HIGH',
                ip,
                failureCount: timestamps.length,
                windowSeconds: WINDOW_MS / 1000,
                path: req.originalUrl,
                method: req.method,
                reason: reason || 'Repeated authentication/authorization failures',
            }, '🚨 SECURITY MONITOR ALERT: Potential brute force or scanning activity detected');

            // Dispatch alert webhook if configured
            const alertWebhook = process.env.SECURITY_ALERT_WEBHOOK_URL;
            if (alertWebhook && alertWebhook.startsWith('https://')) {
                fetch(alertWebhook, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        text: `🚨 Dharma Setu Security Alert: High volume of auth failures (${timestamps.length}) from IP ${ip} on ${req.method} ${req.originalUrl}`,
                    }),
                }).catch(() => {});
            }
        }
    }
};

/**
 * Clean up stale IP records every 5 minutes to prevent memory leaks.
 */
setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of ipFailureMap.entries()) {
        const active = timestamps.filter(t => now - t < WINDOW_MS);
        if (active.length === 0) {
            ipFailureMap.delete(ip);
        } else {
            ipFailureMap.set(ip, active);
        }
    }
}, 5 * 60 * 1000).unref();

export const getSecurityStats = () => ({ ...securityStats });
