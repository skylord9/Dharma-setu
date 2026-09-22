import express from 'express';
import joi from 'joi';
import { notificationService } from '../services/notificationService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

const notificationIdParamSchema = joi.object({
    id: joi.number().integer().positive().required(),
});

const queryParamsSchema = joi.object({
    limit: joi.number().integer().min(1).max(100).optional(),
    offset: joi.number().integer().min(0).optional(),
    unreadOnly: joi.boolean().optional(),
});

const updatePrefsSchema = joi.object({
    email: joi.boolean().optional(),
    sms: joi.boolean().optional(),
    push: joi.boolean().optional(),
    whatsapp: joi.boolean().optional(),
    inApp: joi.boolean().optional(),
});

// Apply authentication to all notification routes
router.use(authenticate);

// GET in-app notifications for authenticated user
router.get('/', validateRequest(queryParamsSchema, 'query'), (req, res, next) => {
    try {
        const { limit, offset, unreadOnly } = req.query;
        const data = notificationService.getUserNotifications(req.user.id, {
            limit: limit ? Number(limit) : undefined,
            offset: offset ? Number(offset) : undefined,
            unreadOnly: unreadOnly === 'true' || unreadOnly === true,
        });
        return standardResponse(res, 200, data);
    } catch (error) {
        next(error);
    }
});

// PATCH mark single notification as read
router.patch('/:id/read', validateRequest(notificationIdParamSchema, 'params'), (req, res, next) => {
    try {
        const success = notificationService.markAsRead(req.user.id, req.params.id);
        if (!success) {
            return errorResponse(res, 44, 'Notification not found or access denied');
        }
        return standardResponse(res, 200, null, 'Notification marked as read');
    } catch (error) {
        next(error);
    }
});

// PATCH mark all notifications as read
router.patch('/read-all', (req, res, next) => {
    try {
        notificationService.markAllAsRead(req.user.id);
        return standardResponse(res, 200, null, 'All notifications marked as read');
    } catch (error) {
        next(error);
    }
});

// GET channel preferences
router.get('/preferences', (req, res, next) => {
    try {
        const preferences = notificationService.getUserPreferences(req.user.id);
        return standardResponse(res, 200, { preferences });
    } catch (error) {
        next(error);
    }
});

// PUT update channel preferences
router.put('/preferences', validateRequest(updatePrefsSchema), (req, res, next) => {
    try {
        const updated = notificationService.updateUserPreferences(req.user.id, req.body);
        return standardResponse(res, 200, { preferences: updated }, 'Notification preferences updated');
    } catch (error) {
        next(error);
    }
});

export default router;
