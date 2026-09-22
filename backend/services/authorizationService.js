import logger from '../logger.js';
import { errorResponse } from '../middleware/responseHandler.js';

// ─────────────────────────────────────────────────────────────
// 1. ROLE HIERARCHY — Higher numeric level inherits all lower
// ─────────────────────────────────────────────────────────────
export const ROLE_HIERARCHY = Object.freeze({
    guest:  0,
    user:   1,
    pandit: 2,   // domain-specific "manager/employee" equivalent
    admin:  3,
});

/**
 * Returns true if `userRole` is equal to or higher than `requiredRole`
 * in the hierarchy.
 */
export const hasMinimumRole = (userRole, requiredRole) => {
    const userLevel   = ROLE_HIERARCHY[userRole]   ?? -1;
    const neededLevel = ROLE_HIERARCHY[requiredRole] ?? Infinity;
    return userLevel >= neededLevel;
};

// ─────────────────────────────────────────────────────────────
// 2. RBAC — Permissions Matrix
//    Format:  'resource:action'
// ─────────────────────────────────────────────────────────────
const PERMISSIONS = {
    guest: new Set([
        'temples:read',
        'poojas:read',
        'yatras:read',
        'books:read',
        'posts:read',
    ]),

    user: new Set([
        // inherits guest +
        'bookings:create',
        'bookings:read',
        'bookings:cancel',
        'bookings:reschedule',
        'sankalpas:create',
        'sankalpas:read',
        'posts:create',
        'posts:like',
        'chats:read',
        'chats:send',
        'users:readSelf',
        'users:updateSelf',
        'users:deleteSelf',
        'users:submitTemple',
        'users:submitPandit',
        'users:yatraQuote',
        'users:activity',
        'users:preferences',
        'users:follow',
        'ai:generate',
        'ai:stream',
        'mfa:enable',
        'mfa:confirm',
    ]),

    pandit: new Set([
        // inherits user +
        'sankalpas:readAll',
        'sankalpas:updateStatus',
        'bookings:readAll',
        'chats:moderate',
    ]),

    admin: new Set([
        // inherits pandit +
        'users:readAll',
        'users:updateRole',
        'users:deleteAny',
        'temples:verify',
        'temples:create',
        'temples:update',
        'temples:delete',
        'poojas:create',
        'poojas:update',
        'poojas:delete',
        'bookings:manage',
        'admin:dashboard',
        'admin:activityLog',
        'admin:analytics',
        'admin:featureFlags',
        'admin:maintenance',
        'admin:systemConfig',
    ]),
};

/**
 * Build an expanded set for a role by merging all inherited sets.
 * Cached once at startup for O(1) lookups at runtime.
 */
const buildExpandedPermissions = () => {
    const order = ['guest', 'user', 'pandit', 'admin'];
    const expanded = {};
    let cumulative = new Set();

    for (const role of order) {
        cumulative = new Set([...cumulative, ...(PERMISSIONS[role] || [])]);
        expanded[role] = new Set(cumulative);
    }
    return Object.freeze(expanded);
};

export const EXPANDED_PERMISSIONS = buildExpandedPermissions();

// ─────────────────────────────────────────────────────────────
// 3. ABAC — Attribute-Based Access Control Policies
// ─────────────────────────────────────────────────────────────
export const abacPolicies = {
    /**
     * Check if the requesting user owns the target resource.
     * @param {object} req - Express request (must have req.user.id).
     * @param {number|string} resourceOwnerId - The userId who owns the resource.
     * @returns {boolean}
     */
    isOwner(req, resourceOwnerId) {
        if (!req.user?.id) return false;
        return Number(req.user.id) === Number(resourceOwnerId);
    },

    /**
     * Check if the user account is active (not suspended/banned).
     * Relies on req.user.status being set during authentication.
     */
    isAccountActive(req) {
        const status = req.user?.status;
        if (!status) return true; // default active if field not present
        return status === 'active';
    },

    /**
     * Time-based policy: only allow access during business hours (IST 6 AM – 11 PM).
     * Useful for restricting admin destructive operations.
     */
    isWithinBusinessHours() {
        const now = new Date();
        // Convert to IST (UTC+5:30)
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istDate = new Date(now.getTime() + istOffset);
        const hour = istDate.getUTCHours();
        return hour >= 6 && hour < 23;
    },
};

// ─────────────────────────────────────────────────────────────
// 4. CORE — Permission Check Function
// ─────────────────────────────────────────────────────────────
/**
 * Checks if a role has a specific permission.
 * @param {string} role - The user's role (e.g. 'user', 'pandit', 'admin').
 * @param {string} resource - The resource name (e.g. 'bookings').
 * @param {string} action - The action name (e.g. 'create').
 * @returns {boolean}
 */
export const checkPermission = (role, resource, action) => {
    const normalizedRole = (role || 'guest').toLowerCase();
    const permSet = EXPANDED_PERMISSIONS[normalizedRole];
    if (!permSet) return false;
    return permSet.has(`${resource}:${action}`);
};

// ─────────────────────────────────────────────────────────────
// 5. MIDDLEWARE FACTORIES
// ─────────────────────────────────────────────────────────────

/**
 * Express middleware: checks if user's role has the `resource:action` permission.
 * Usage: router.post('/bookings', authenticate, requirePermission('bookings', 'create'), handler)
 */
export const requirePermission = (resource, action) => {
    return (req, res, next) => {
        const role = req.user?.role || 'guest';

        if (!checkPermission(role, resource, action)) {
            logger.warn(
                { role, resource, action, userId: req.user?.id },
                'Authorization denied: insufficient permission'
            );
            return errorResponse(res, 403, `Forbidden: You do not have permission to ${action} ${resource}.`);
        }

        // ABAC: account must be active
        if (!abacPolicies.isAccountActive(req)) {
            logger.warn({ userId: req.user?.id }, 'Authorization denied: account suspended');
            return errorResponse(res, 403, 'Forbidden: Your account has been suspended.');
        }

        next();
    };
};

/**
 * Express middleware: allows access if the user either owns the resource
 * OR has a role at or above `minimumRole`.
 * 
 * Usage: router.delete('/users/:userId', authenticate, requireOwnerOrRole('userId', 'admin'), handler)
 * 
 * @param {string} ownerIdParam - The req.params key holding the resource owner's userId.
 * @param {string} minimumRole - The minimum role that can bypass ownership (e.g. 'admin').
 */
export const requireOwnerOrRole = (ownerIdParam, minimumRole) => {
    return (req, res, next) => {
        const role = req.user?.role || 'guest';
        const resourceOwnerId = req.params?.[ownerIdParam];

        // Path 1: user owns the resource
        if (resourceOwnerId && abacPolicies.isOwner(req, resourceOwnerId)) {
            return next();
        }

        // Path 2: user has sufficient role
        if (hasMinimumRole(role, minimumRole)) {
            return next();
        }

        logger.warn(
            { role, minimumRole, ownerIdParam, userId: req.user?.id },
            'Authorization denied: not owner and insufficient role'
        );
        return errorResponse(res, 403, 'Forbidden: You do not have the required permissions.');
    };
};

export default {
    ROLE_HIERARCHY,
    EXPANDED_PERMISSIONS,
    hasMinimumRole,
    checkPermission,
    requirePermission,
    requireOwnerOrRole,
    abacPolicies,
};
