// Re-export from the canonical auth middleware location
export {
    authenticate,
    authorize,
    requirePermission,
    requireOwnerOrRole,
    checkPermission,
    hasMinimumRole,
    abacPolicies,
    ROLE_HIERARCHY,
} from '../routes/middleware/auth.js';
