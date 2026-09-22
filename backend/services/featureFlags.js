import logger from '../logger.js';

/**
 * Dynamic Feature Flag Service
 * Enables zero-downtime feature toggles, maintenance mode, and blue/green rollout configurations.
 */
class FeatureFlagService {
    constructor() {
        this.flags = new Map([
            ['MAINTENANCE_MODE', false],
            ['VR_DARSHAN_ENABLED', true],
            ['AI_GURU_ENABLED', true],
            ['SATSANG_CHAT_ENABLED', true],
            ['PROOF_OF_SANKALPA_VERIFICATION', true],
            ['ECO_INNOVATION_HUB', true],
            ['KARMIC_PATH_ENGINE', true],
        ]);
    }

    isEnabled(flagName) {
        if (!this.flags.has(flagName)) return false;
        return this.flags.get(flagName);
    }

    setFlag(flagName, enabled) {
        this.flags.set(flagName, Boolean(enabled));
        logger.info({ flagName, enabled: Boolean(enabled) }, '[FeatureFlags] Feature flag updated');
    }

    getAllFlags() {
        return Object.fromEntries(this.flags);
    }

    /**
     * Express middleware to block non-admin traffic when Maintenance Mode is ON
     */
    maintenanceMiddleware() {
        return (req, res, next) => {
            if (this.isEnabled('MAINTENANCE_MODE')) {
                // Allow health and readiness probes
                if (req.path === '/api/health' || req.path === '/api/ready' || req.path.startsWith('/api/admin')) {
                    return next();
                }
                return res.status(530).json({
                    success: false,
                    error: 'Dharma Setu is currently undergoing scheduled maintenance. Please try again shortly.',
                    timestamp: new Date().toISOString()
                });
            }
            next();
        };
    }
}

export const featureFlags = new FeatureFlagService();
