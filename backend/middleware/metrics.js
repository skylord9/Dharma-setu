/**
 * Metrics Collector Module
 * Tracks request metrics, latency distribution, error counters, and system metrics.
 */

const metrics = {
    requestsTotal: 0,
    requestsByStatus: { 200: 0, 201: 0, 400: 0, 401: 0, 403: 0, 404: 0, 429: 0, 500: 0, other: 0 },
    requestsByRoute: {},
    latencyBuckets: {
        '<50ms': 0,
        '50-100ms': 0,
        '100-300ms': 0,
        '300-500ms': 0,
        '500-1000ms': 0,
        '>1000ms': 0
    },
    totalDurationMs: 0,
    startTime: Date.now()
};

export const metricsMiddleware = (req, res, next) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const status = res.statusCode;
        const route = req.route ? req.route.path : req.path;

        metrics.requestsTotal++;

        // Status code counting
        if (metrics.requestsByStatus[status] !== undefined) {
            metrics.requestsByStatus[status]++;
        } else {
            metrics.requestsByStatus.other++;
        }

        // Route counting
        metrics.requestsByRoute[route] = (metrics.requestsByRoute[route] || 0) + 1;

        // Latency buckets
        metrics.totalDurationMs += duration;
        if (duration < 50) metrics.latencyBuckets['<50ms']++;
        else if (duration < 100) metrics.latencyBuckets['50-100ms']++;
        else if (duration < 300) metrics.latencyBuckets['100-300ms']++;
        else if (duration < 500) metrics.latencyBuckets['300-500ms']++;
        else if (duration < 1000) metrics.latencyBuckets['500-1000ms']++;
        else metrics.latencyBuckets['>1000ms']++;
    });

    next();
};

export const getMetricsSnapshot = () => {
    const mem = process.memoryUsage();
    const uptimeSec = Math.floor((Date.now() - metrics.startTime) / 1000);
    const avgLatencyMs = metrics.requestsTotal > 0 ? (metrics.totalDurationMs / metrics.requestsTotal).toFixed(2) : 0;

    return {
        timestamp: new Date().toISOString(),
        uptimeSeconds: uptimeSec,
        system: {
            memoryHeapUsedMB: (mem.heapUsed / 1024 / 1024).toFixed(2),
            memoryHeapTotalMB: (mem.heapTotal / 1024 / 1024).toFixed(2),
            memoryRssMB: (mem.rss / 1024 / 1024).toFixed(2),
            nodeVersion: process.version,
        },
        http: {
            requestsTotal: metrics.requestsTotal,
            avgLatencyMs: Number(avgLatencyMs),
            requestsByStatus: metrics.requestsByStatus,
            latencyDistribution: metrics.latencyBuckets,
            requestsByRoute: metrics.requestsByRoute,
        }
    };
};
