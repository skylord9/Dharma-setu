import express from 'express';
import joi from 'joi';
import { templeService } from '../services/templeService.js';
import { verificationService } from '../services/verificationService.js';
import { authenticate, authorize } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

const paginationSchema = joi.object({
    limit: joi.number().integer().min(1).optional(),
    offset: joi.number().integer().min(0).optional()
});

const idParamSchema = joi.object({
    id: joi.number().integer().positive().required()
});

const verifyBodySchema = joi.object({
    status: joi.string().valid('verified', 'pending', 'community').required(),
    authorizingBody: joi.string().allow('', null).optional(),
    certificateRef: joi.string().allow('', null).optional()
});

// GET all temples (with optional pagination)
router.get('/', validateRequest(paginationSchema, 'query'), async (req, res, next) => {
    try {
        const temples = await templeService.getTemples(req.query);
        return standardResponse(res, 200, temples);
    } catch (error) {
        next(error);
    }
});

// GET temple verification details
router.get('/:id/verification', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const details = await verificationService.getVerificationDetails(req.params.id);
        return standardResponse(res, 200, details);
    } catch (error) {
        next(error);
    }
});

// POST verify temple (Admin only)
router.post('/:id/verify', authenticate, authorize(['admin']), validateRequest(idParamSchema, 'params'), validateRequest(verifyBodySchema), async (req, res, next) => {
    try {
        const updatedTemple = await verificationService.verifyTemple(req.params.id, req.body);
        return standardResponse(res, 200, updatedTemple, 'Temple verification status updated successfully');
    } catch (error) {
        next(error);
    }
});

// GET temple by ID
router.get('/:id', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const temple = await templeService.getTempleById(req.params.id);
        return standardResponse(res, 200, temple);
    } catch (error) {
        next(error);
    }
});

export default router;