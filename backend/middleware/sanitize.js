import createDOMPurify from 'dompurify';

let DOMPurify;
try {
    const { JSDOM } = await import('jsdom');
    const window = new JSDOM('').window;
    DOMPurify = createDOMPurify(window);
} catch {
    // Fallback plain-text sanitizer for Node environment when JSDOM is absent
    DOMPurify = {
        sanitize: (str) => {
            if (typeof str !== 'string') return str;
            return str
                .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
                .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
                .replace(/<[^>]+>/g, '')
                .replace(/on\w+\s*=\s*(["']).*?\1/gi, '')
                .replace(/on\w+\s*=\s*[^"\s>]+/gi, '')
                .trim();
        }
    };
}

// Strip all HTML — only allow plain text
const PLAIN_TEXT_CONFIG = {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
};

/**
 * Middleware that sanitizes specified string fields in `req.body`.
 * Use after validation to strip any HTML/script content.
 *
 * @param {string[]} fields - Array of field names to sanitize.
 * @returns Express middleware function
 */
export const sanitizeFields = (fields = []) => {
    return (req, _res, next) => {
        if (!req.body || typeof req.body !== 'object') {
            return next();
        }

        for (const field of fields) {
            if (typeof req.body[field] === 'string') {
                req.body[field] = DOMPurify.sanitize(req.body[field], PLAIN_TEXT_CONFIG).trim();
            }
        }

        next();
    };
};

/**
 * Recursively sanitize ALL string values in the request body.
 * Useful as a catch-all for routes that accept dynamic/unknown fields.
 */
export const sanitizeAll = () => {
    const sanitizeValue = (val) => {
        if (typeof val === 'string') {
            return DOMPurify.sanitize(val, PLAIN_TEXT_CONFIG).trim();
        }
        if (Array.isArray(val)) {
            return val.map(sanitizeValue);
        }
        if (val && typeof val === 'object') {
            const cleaned = {};
            for (const [k, v] of Object.entries(val)) {
                cleaned[k] = sanitizeValue(v);
            }
            return cleaned;
        }
        return val;
    };

    return (req, _res, next) => {
        if (req.body && typeof req.body === 'object') {
            req.body = sanitizeValue(req.body);
        }
        next();
    };
};
