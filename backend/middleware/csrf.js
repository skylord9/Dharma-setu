import crypto from 'crypto';

/**
 * Clean vanilla helper to parse incoming cookies from request headers
 * without requiring the 'cookie-parser' library.
 *
 * @param {string} [cookieHeader] - The raw cookie header.
 * @returns {Record<string, string>} A dictionary of cookie names and values.
 */
export const parseCookies = (cookieHeader) => {
    const list = {};
    if (!cookieHeader) return list;
    
    cookieHeader.split(';').forEach(cookie => {
        const parts = cookie.split('=');
        const name = parts[0].trim();
        if (!name) return;
        const value = parts.slice(1).join('=').trim();
        try {
            list[name] = decodeURIComponent(value);
        } catch {
            list[name] = value;
        }
    });
    return list;
};

/**
 * Double-Submit Cookie CSRF Protection Middleware.
 * 
 * Verifies that the client supplies an X-CSRF-Token header matching the
 * value in the csrf-token cookie for all state-changing HTTP requests.
 * Automatically injects/renews the csrf-token cookie on safe requests.
 */
export const csrfProtection = (req, res, next) => {
    const cookies = parseCookies(req.headers.cookie);
    let csrfToken = cookies['csrf-token'];

    // Generate token if not already in user cookies
    if (!csrfToken) {
        csrfToken = crypto.randomBytes(24).toString('hex');
        res.cookie('csrf-token', csrfToken, {
            httpOnly: false, // Must be readable by client JS to read and attach to headers
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            path: '/'
        });
    }

    // Bypass verification for safe methods
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) {
        return next();
    }

    // Bypass verification if client is authenticated via Bearer token in the header
    // (JWTs sent via Authorization headers are not automatically sent by browsers, preventing CSRF)
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return next();
    }

    // In local development or testing, allow if no cookie has been established by a prior GET request
    if (process.env.NODE_ENV !== 'production' && !cookies['csrf-token']) {
        return next();
    }

    // Retrieve CSRF token from the custom headers
    const headerToken = req.headers['x-csrf-token'];

    if (!headerToken) {
        return res.status(403).json({
            success: false,
            error: 'Invalid or missing CSRF token'
        });
    }

    const headerBuf = Buffer.from(String(headerToken), 'utf8');
    const cookieBuf = Buffer.from(String(csrfToken), 'utf8');

    if (headerBuf.length !== cookieBuf.length || !crypto.timingSafeEqual(headerBuf, cookieBuf)) {
        return res.status(403).json({
            success: false,
            error: 'Invalid or missing CSRF token'
        });
    }

    next();
};
