import express from 'express';
import joi from 'joi';
import { poojaService } from '../services/poojaService.js';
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

// GET all poojas
router.get('/', validateRequest(paginationSchema, 'query'), async (req, res, next) => {
    try {
        const poojas = await poojaService.getPoojas(req.query);
        return standardResponse(res, 200, poojas);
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

// GET pooja by ID
router.get('/:id', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const pooja = await poojaService.getPoojaById(req.params.id);
        return standardResponse(res, 200, pooja);
    } catch (error) {
        next(error);
    }
});

// PUT update pooja image
router.put('/:id/image', validateRequest(idParamSchema, 'params'), validateRequest(updateImageSchema), async (req, res, next) => {
    try {
        const updated = await poojaService.updatePoojaImage(req.params.id, req.body.imageUrl);
        return standardResponse(res, 200, updated, 'Pooja image updated successfully');
    } catch (error) {
        next(error);
    }
});

export default router;