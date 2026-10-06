import jwt from 'jsonwebtoken';
import { errorResponse } from '../../middleware/responseHandler.js';
import {
    ROLE_HIERARCHY,
    hasMinimumRole,
    checkPermission,
    requirePermission,
    requireOwnerOrRole,
    abacPolicies,
} from '../../services/authorizationService.js';
import { isTokenRevoked } from '../../services/authService.js';

// SECURITY: Lock JWT verification to HS256 to prevent algorithm confusion attacks.
const JWT_VERIFY_OPTIONS = { algorithms: ['HS256'] };

const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return errorResponse(res, 401, 'Access token required');
    }

    try {
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not defined in environment variables');
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET, JWT_VERIFY_OPTIONS);

        // SECURITY: Check if token has been revoked (e.g. via logout or rotation)
        if (decoded.jti && isTokenRevoked(decoded.jti)) {
            return errorResponse(res, 401, 'Token has been revoked');
        }

        req.user = decoded;
        next();
    } catch (error) {
        return errorResponse(res, 401, 'Invalid or expired token');
    }
};

/**
 * Backward-compatible authorize middleware.
 * Now uses the role hierarchy: if a user's role level >= any of the
 * required roles' levels, access is granted.
 *
 * Usage (unchanged): authorize(['admin']), authorize(['pandit', 'admin'])
 */
const authorize = (roles = []) => {
    // Normalize: accept a single string or an array
    const roleList = Array.isArray(roles) ? roles : [roles];

    return (req, res, next) => {
        if (!req.user) {
            return errorResponse(res, 401, 'Not authenticated');
        }

        // If no specific roles required, just being authenticated is enough
        if (!roleList.length) {
            return next();
        }

        const userRole = (req.user.role || 'guest').toLowerCase();

        // Check if user's role is at or above any of the listed roles
        const hasAccess = roleList.some(requiredRole =>
            hasMinimumRole(userRole, requiredRole.toLowerCase())
        );

        if (!hasAccess) {
            return errorResponse(res, 403, 'Forbidden: You do not have the required permissions');
        }

        next();
    };
};

export {
    authenticate,
    authorize,
    requirePermission,
    requireOwnerOrRole,
    checkPermission,
    hasMinimumRole,
    abacPolicies,
    ROLE_HIERARCHY,
};
