/**
 * CDN & HTTP Caching Headers Middleware
 * Configures optimal Cache-Control, ETag, and Vary headers for CDN edge caching.
 */
export const cdnCacheHeaders = (maxAgeSeconds = 86400, isImmutable = false) => {
    return (_req, res, next) => {
        const cacheControl = isImmutable
            ? `public, max-age=${maxAgeSeconds}, immutable`
            : `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}, stale-while-revalidate=3600`;

        res.setHeader('Cache-Control', cacheControl);
        res.setHeader('Vary', 'Accept-Encoding, Accept-Language');
        next();
    };
};

/**
 * No-cache header for sensitive/authenticated user endpoints
 */
export const noCacheHeaders = (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
};
