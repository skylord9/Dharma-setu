import crypto from 'crypto';
import db from '../db.js';
import { usersRepo, activityRepo, prefsRepo } from '../repositories/index.js';
import {
    NotFoundError,
    AuthorizationError,
    ValidationError,
} from '../middleware/responseHandler.js';

export const userService = {
    async updateProfile(userId, updates) {
        const { role, passwordHash, password, id, ...safeUpdates } = updates;
        const updatedUser = await usersRepo.updateById(userId, safeUpdates);

        if (!updatedUser) {
            throw new NotFoundError('User');
        }

        const { passwordHash: _ph, password: _pw, ...userWithoutPass } = updatedUser;
        return userWithoutPass;
    },

    async toggleFollow(userId, targetId) {
        if (userId === targetId) {
            throw new ValidationError('Cannot follow yourself');
        }

        const result = await usersRepo.toggleFollow(userId, targetId);
        if (!result) {
            throw new NotFoundError('User');
        }
        return result;
    },

    async getPreferences(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }

        const userPrefs = await prefsRepo.getByUserId(userId);
        return userPrefs ? userPrefs.preferences : {};
    },

    async updatePreferences(userId, body) {
        const { chantId, imageData } = body;

        let userPrefs = await prefsRepo.getByUserId(userId);
        const existingPrefs = userPrefs?.preferences || {};

        if (chantId !== undefined && imageData !== undefined) {
            if (!existingPrefs.chantImages) {
                existingPrefs.chantImages = {};
            }
            existingPrefs.chantImages[chantId] = imageData;
        } else {
            // Generic preferences update
            const { chantId: _c, imageData: _i, ...otherPrefs } = body;
            Object.assign(existingPrefs, otherPrefs);
        }

        const updated = await prefsRepo.upsert(userId, existingPrefs);
        return {
            id: updated.id,
            userId: updated.userId || updated.user_id,
            preferences: updated.preferences,
        };
    },

    async deleteAccount(userId, currentUser) {
        if (currentUser.id !== userId && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }

        const deleted = await usersRepo.deleteById(userId);
        if (!deleted) {
            throw new NotFoundError('User');
        }

        await activityRepo.insert({
            id: crypto.randomUUID(),
            type: 'deletion',
            message: `User account ${userId} deleted`,
            userId: currentUser.id,
            userName: currentUser.name,
            timestamp: new Date().toISOString(),
        });

        return true;
    },

    async submitTemple(data, user) {
        const newSubmission = {
            ...data,
            lat: 0,
            lng: 0,
            crowdLevel: 'Medium',
            deity: data.deity || 'Unknown',
            submittedBy: user.email,
            status: 'pending',
            estimatedCost: 0,
            estimatedDays: 0,
        };
        const inserted = await db.insert('pending_temples', newSubmission);

        await activityRepo.insert({
            type: 'submission',
            message: `Submitted new temple for review: ${data.name}.`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
        });

        return inserted || newSubmission;
    },

    async submitPandit(data, user) {
        const newSubmission = {
            ...data,
            status: 'pending',
            rating: 0,
        };
        const inserted = await db.insert('pending_pandits', newSubmission);

        await activityRepo.insert({
            type: 'submission',
            message: `New pandit registration from ${data.name}.`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
        });

        return inserted || newSubmission;
    },

    async submitYatraQuote(data, user) {
        const quote = {
            ...data,
            userId: user.id,
            timestamp: new Date().toISOString(),
        };
        const inserted = await db.insert('yatra_quotes', quote);

        await activityRepo.insert({
            type: 'submission',
            message: 'Submitted a custom yatra quote request.',
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
        });

        return inserted || quote;
    },

    async logActivity(user, type, message) {
        await activityRepo.insert({
            type: type || 'general',
            message,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
        });
    },
};
