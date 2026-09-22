import express from 'express';
import joi from 'joi';
import { bookService } from '../services/bookService.js';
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

// GET all books
router.get('/', validateRequest(paginationSchema, 'query'), async (req, res, next) => {
    try {
        const books = await bookService.getBooks(req.query);
        return standardResponse(res, 200, books);
    } catch (error) {
        next(error);
    }
});

// GET book by ID
router.get('/:id', validateRequest(idParamSchema, 'params'), async (req, res, next) => {
    try {
        const book = await bookService.getBookById(req.params.id);
        return standardResponse(res, 200, book);
    } catch (error) {
        next(error);
    }
});

export default router;