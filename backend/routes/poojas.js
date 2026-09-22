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

// GET pooja by ID
router.get('/:id', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const pooja = await poojaService.getPoojaById(req.params.id);
        return standardResponse(res, 200, pooja);
    } catch (error) {
        next(error);
    }
});

export default router;