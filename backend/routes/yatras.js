import express from 'express';
import joi from 'joi';
import { yatraService } from '../services/yatraService.js';
import { computeKarmicRecommendations, karmicPathService } from '../services/karmicPathService.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';
import { authenticate } from './middleware/auth.js';
import db from '../db.js';

const router = express.Router();

const paginationSchema = joi.object({
    limit: joi.number().integer().min(1).optional(),
    offset: joi.number().integer().min(0).optional()
});

const idParamSchema = joi.object({
    id: joi.number().integer().positive().required()
});

const karmicProfileSchema = joi.object({
    nakshatra: joi.string().trim().min(2).max(50).required(),
    rashi: joi.string().trim().max(50).allow('', null),
    ishtaDevata: joi.string().trim().max(50).allow('', null),
    activeDosha: joi.string().valid('RahuKetu', 'ShaniSadeSati', 'MangalDosha', 'KalaSarpa', 'None').default('None'),
});

// GET all yatras
router.get('/', validateRequest(paginationSchema, 'query'), async (req, res, next) => {
    try {
        const yatras = await yatraService.getYatras(req.query);
        return standardResponse(res, 200, yatras);
    } catch (error) {
        next(error);
    }
});

const isSafeImageScheme = (value, helpers) => {
    if (!value) return value;
    const str = String(value).trim();
    const lower = str.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('data:text/html') || lower.includes('<script')) {
        return helpers.error('any.invalid');
    }
    if (!str.startsWith('http://') && !str.startsWith('https://') && !str.startsWith('data:image/')) {
        return helpers.error('any.invalid');
    }
    if (lower.includes('169.254.169.254') || lower.includes('metadata.google.internal')) {
        return helpers.error('any.invalid');
    }
    return str;
};

const updateImageSchema = joi.object({
    imageUrl: joi.string().trim().custom(isSafeImageScheme, 'Safe image protocol validation').required()
});

// GET yatra by ID
router.get('/:id', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const yatra = await yatraService.getYatraById(req.params.id);
        return standardResponse(res, 200, yatra);
    } catch (error) {
        next(error);
    }
});

// PUT update yatra image
router.put('/:id/image', validateRequest(idParamSchema, 'params'), validateRequest(updateImageSchema), async (req, res, next) => {
    try {
        const updated = await yatraService.updateYatraImage(req.params.id, req.body.imageUrl);
        return standardResponse(res, 200, updated, 'Yatra image updated successfully');
    } catch (error) {
        next(error);
    }
});

// ── KarmicPath™ Personalized Recommendations ──────────────────

// POST /api/yatras/karmic-path — Get personalized temple recommendations
router.post(
    '/karmic-path',
    authenticate,
    validateRequest(karmicProfileSchema),
    async (req, res, next) => {
        try {
            // Fetch all temples from the database/JSON store
            const temples = await db.read('temples');

            const recommendations = computeKarmicRecommendations(req.body, temples);

            return standardResponse(res, 200, {
                profile: {
                    nakshatra: req.body.nakshatra,
                    rashi: req.body.rashi || null,
                    ishtaDevata: req.body.ishtaDevata || null,
                    activeDosha: req.body.activeDosha,
                },
                recommendations: recommendations.slice(0, 20), // Top 20
                totalTemplesAnalyzed: temples.length,
                nakshatraRuler: karmicPathService.NAKSHATRA_PLANET_MAP[req.body.nakshatra] || 'Unknown',
            }, 'KarmicPath™ recommendations generated');
        } catch (error) {
            next(error);
        }
    }
);

// GET /api/yatras/nakshatras — List all valid nakshatras (for UI dropdowns)
router.get('/nakshatras/list', (_req, res) => {
    return standardResponse(res, 200, {
        nakshatras: Object.keys(karmicPathService.NAKSHATRA_PLANET_MAP),
    });
});

export default router;