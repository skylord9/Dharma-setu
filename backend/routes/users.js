import express from 'express';
import joi from 'joi';
import { userService } from '../services/userService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

const router = express.Router();

// --- Validation Schemas ---

const submitTempleSchema = joi.object({
    name: joi.string().required(),
    location: joi.string().required(),
    deity: joi.string().allow('', null),
    description: joi.string().max(5000).allow('', null),
    imageUrl: joi.string().uri().allow('', null),
    history: joi.string().max(5000).allow('', null),
    darshanTimings: joi.string().max(500).allow('', null),
    lat: joi.number().min(-90).max(90),
    lng: joi.number().min(-180).max(180),
    tags: joi.array().items(joi.string()).max(50),
});

const submitPanditSchema = joi.object({
    name: joi.string().required(),
    specialization: joi.string().max(300).allow('', null),
    phone: joi.string().max(20).allow('', null),
    location: joi.string().max(300).allow('', null),
    experience: joi.number().integer().min(0).max(100),
    services: joi.array().items(joi.string()),
});

const yatraQuoteSchema = joi.object({
    yatraId: joi.number().integer().required(),
    groupSize: joi.number().integer().min(1).required(),
    preferredDate: joi.string().allow('', null),
    message: joi.string().max(2000).allow('', null),
});

const updateProfileSchema = joi.object({
    name: joi.string().trim().min(1).max(100),
    phone: joi.string().max(20).allow('', null),
    avatarUrl: joi.string().max(800000).custom((value, helpers) => {
        if (!value || value === '') return value;
        if (value.startsWith('http://') || value.startsWith('https://')) return value;
        if (value.startsWith('data:image/')) return value;
        return helpers.error('string.uri');
    }).allow('', null),
    bio: joi.string().max(500).allow('', null),
});

const activitySchema = joi.object({
    type: joi.string().trim().max(50).allow('', null),
    message: joi.string().trim().min(1).max(500).required(),
});

const targetUserSchema = joi.object({ targetId: joi.number().integer().required() });
const userPrefsParamsSchema = joi.object({ userId: joi.number().integer().required() });
const userIdParamsSchema = joi.object({ userId: joi.number().integer().required() });
const updatePreferencesSchema = joi.object({
    chantId: joi.number().integer().optional(),
    imageData: joi.string().max(800000).allow('', null).optional(),
    theme: joi.string().max(50).allow('', null),
    language: joi.string().max(10).allow('', null),
    notifications: joi.boolean(),
});

// --- Routes ---

// Update user profile
router.put('/profile', authenticate, validateRequest(updateProfileSchema), async (req, res, next) => {
    try {
        const user = await userService.updateProfile(req.user.id, req.body);
        return standardResponse(res, 200, { user }, 'Profile updated successfully');
    } catch (error) {
        next(error);
    }
});

// Toggle follow user
router.post('/follow/:targetId', authenticate, validateRequest(targetUserSchema, 'params'), async (req, res, next) => {
    try {
        const targetId = Number(req.params.targetId);
        const result = await userService.toggleFollow(req.user.id, targetId);
        return standardResponse(res, 200, null, result.isFollowing ? 'Followed' : 'Unfollowed');
    } catch (error) {
        next(error);
    }
});

// GET user preferences
router.get('/preferences/:userId', authenticate, validateRequest(userPrefsParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = Number(req.params.userId);
        const prefs = await userService.getPreferences(userId, req.user);
        return standardResponse(res, 200, prefs);
    } catch (error) {
        next(error);
    }
});

// PUT update user preferences
router.put('/preferences', authenticate, validateRequest(updatePreferencesSchema), async (req, res, next) => {
    try {
        const result = await userService.updatePreferences(req.user.id, req.body);
        return standardResponse(res, 200, result, 'Preferences updated successfully');
    } catch (error) {
        next(error);
    }
});

// DELETE own account (or admin can delete any account)
router.delete('/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userId = Number(req.params.userId);
        await userService.deleteAccount(userId, req.user);
        return standardResponse(res, 200, null, 'Account deleted successfully');
    } catch (error) {
        next(error);
    }
});

// POST submit a temple for review
router.post('/submit-temple', authenticate, validateRequest(submitTempleSchema), async (req, res, next) => {
    try {
        await userService.submitTemple(req.body, req.user);
        return standardResponse(res, 201, null, 'Temple submitted for review. Thank you for your contribution!');
    } catch (error) {
        next(error);
    }
});

// POST submit pandit registration
router.post('/submit-pandit', authenticate, validateRequest(submitPanditSchema), async (req, res, next) => {
    try {
        await userService.submitPandit(req.body, req.user);
        return standardResponse(res, 201, null, 'Your application has been submitted for review. We will contact you shortly.');
    } catch (error) {
        next(error);
    }
});

// POST submit yatra quote request
router.post('/yatra-quote', authenticate, validateRequest(yatraQuoteSchema), async (req, res, next) => {
    try {
        await userService.submitYatraQuote(req.body, req.user);
        return standardResponse(res, 201, null, 'Your custom yatra plan has been submitted! Our partners will contact you shortly.');
    } catch (error) {
        next(error);
    }
});

// POST log activity
router.post('/activity', authenticate, validateRequest(activitySchema), async (req, res, next) => {
    try {
        const { type, message } = req.body;
        await userService.logActivity(req.user, type, message);
        return standardResponse(res, 201, null, 'Activity logged');
    } catch (error) {
        next(error);
    }
});

export default router;
