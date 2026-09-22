import express from 'express';
import joi from 'joi';
import { growthService } from '../services/growthService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

const userIdParamsSchema = joi.object({
    userId: joi.number().integer().positive().required(),
});

const completeTaskSchema = joi.object({
    taskType: joi.string().trim().min(1).max(50).required(),
});

// GET spiritual growth for a user
router.get('/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const data = await growthService.getGrowth(userId, req.user);
        return standardResponse(res, 200, data);
    } catch (error) {
        next(error);
    }
});

// POST complete a spiritual task
router.post('/:userId/complete-task', authenticate, validateRequest(userIdParamsSchema, 'params'), validateRequest(completeTaskSchema), async (req, res, next) => {
    try {
        const userId = parseInt(req.params.userId);
        const { data, xpGain, alreadyCompleted } = await growthService.completeTask(userId, req.body.taskType, req.user);
        const message = alreadyCompleted ? 'Task already completed today' : `+${xpGain} XP earned!`;
        return standardResponse(res, 200, data, message);
    } catch (error) {
        next(error);
    }
});

export default router;
