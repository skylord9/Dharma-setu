import express from 'express';
import joi from 'joi';
import { authenticate, authorize } from './middleware/auth.js';
import db from '../db.js';
import { usersRepo, bookingsRepo, activityRepo } from '../repositories/index.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';
import logger from '../logger.js';

import { defaultLaunchSettings, setLaunchStatus } from '../services/launchSettings.js';

const router = express.Router();

// Validation schemas
const processTempleSchema = joi.object({
    templeId: joi.number().integer().required(),
    status: joi.string().valid('approved', 'rejected').required()
});

const updateRoleSchema = joi.object({
    role: joi.string().valid('user', 'admin', 'pandit').required()
});

// Apply auth middleware to all admin routes
router.use(authenticate);
router.use(authorize(['admin']));

router.patch('/launch-settings', validateRequest(joi.object({
    section: joi.string().valid(...Object.keys(defaultLaunchSettings)).required(),
    status: joi.string().valid('hidden', 'visible', 'live').required(),
})), async (req, res) => {
    const { section, status } = req.body;
    return standardResponse(res, 200, await setLaunchStatus(section, status));
});

// GET all users — uses repository for PG compatibility
router.get('/users', async (req, res, next) => {
    try {
        const users = await usersRepo.listAll();
        return standardResponse(res, 200, users);
    } catch (error) {
        next(error);
    }
});

// GET activity log — uses repository for PG compatibility
router.get('/activity-log', async (req, res, next) => {
    try {
        const logs = await activityRepo.listAll();
        return standardResponse(res, 200, logs);
    } catch (error) {
        next(error);
    }
});

// GET security monitoring stats — tracks auth failures, rate limits, and alerts
router.get('/security-stats', async (req, res, next) => {
    try {
        const { getSecurityStats } = await import('../middleware/securityMonitor.js');
        return standardResponse(res, 200, getSecurityStats());
    } catch (error) {
        next(error);
    }
});

// GET all bookings — uses repository for PG compatibility
router.get('/bookings', async (req, res, next) => {
    try {
        const bookings = await bookingsRepo.listAll();
        return standardResponse(res, 200, bookings);
    } catch (error) {
        next(error);
    }
});

// GET admin stats
router.get('/stats', async (req, res, next) => {
    try {
        const [users, bookings, temples, poojas, yatras, events, pandits, books, festivals, products] = await Promise.all([
            db.read('users'),
            db.read('bookings'),
            db.read('temples'),
            db.read('poojas'),
            db.read('yatras'),
            db.read('events'),
            db.read('pandits'),
            db.read('books'),
            db.read('festivals'),
            db.read('products'),
        ]);

        return standardResponse(res, 200, {
            users: users.length,
            bookings: bookings.length,
            temples: temples.length,
            poojas: poojas.length,
            yatras: yatras.length,
            events: events.length,
            pandits: pandits.length,
            books: books.length,
            festivals: festivals.length,
            products: products.length
        });
    } catch (error) {
        next(error);
    }
});

// GET pending temples
router.get('/pending-temples', async (req, res, next) => {
    try {
        const temples = await db.read('pending_temples');
        return standardResponse(res, 200, temples);
    } catch (error) {
        next(error);
    }
});

// GET pending pandits
router.get('/pending-pandits', async (req, res, next) => {
    try {
        const pandits = await db.read('pending_pandits');
        return standardResponse(res, 200, pandits);
    } catch (error) {
        next(error);
    }
});

// Process temple submission
router.post('/process-temple', validateRequest(processTempleSchema), async (req, res, next) => {
    const { templeId, status } = req.body;
    try {
        let pending = await db.read('pending_temples');
        const submission = pending.find(t => t.id === templeId);
        if (!submission) return errorResponse(res, 404, 'Submission not found');

        pending = pending.filter(t => t.id !== templeId);
        await db.write('pending_temples', pending);

        if (status === 'approved') {
            const { submittedBy, status: _, ...newTemple } = submission;
            await db.insert('temples', newTemple);

            await activityRepo.insert({
                type: 'approval',
                message: `Temple "${newTemple.name}" approved and published`,
                userId: req.user.id,
                userName: req.user.name,
                timestamp: new Date().toISOString(),
            });

            return standardResponse(res, 200, null, 'Temple approved and added successfully');
        } else {
            await activityRepo.insert({
                type: 'rejection',
                message: `Temple submission "${submission.name}" rejected`,
                userId: req.user.id,
                userName: req.user.name,
                timestamp: new Date().toISOString(),
            });

            return standardResponse(res, 200, null, 'Temple submission rejected');
        }
    } catch (error) {
        next(error);
    }
});

// Update user role — uses repository for PG compatibility
router.put('/users/:id/role', validateRequest(updateRoleSchema), async (req, res, next) => {
    const { role } = req.body;
    const userId = parseInt(req.params.id);
    try {
        const updatedUser = await usersRepo.setRole(userId, role);
        if (!updatedUser) return errorResponse(res, 404, 'User not found');

        await activityRepo.insert({
            type: 'role_change',
            message: `Role for ${updatedUser.name} updated to ${role}`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString(),
        });

        return standardResponse(res, 200, null, `Role for ${updatedUser.name} updated to ${role}`);
    } catch (error) {
        next(error);
    }
});

const cascadeDeleteUserData = async (userId) => {
    const collections = [
        'bookings',
        'activity_log',
        'satsang_messages',
        'posts',
        'user_preferences',
        'bookmarks',
        'chat_history',
    ];
    for (const collection of collections) {
        try {
            let data = await db.read(collection);
            if (Array.isArray(data)) {
                const newData = data.filter((item) => Number(item.userId) !== Number(userId));
                if (data.length !== newData.length) {
                    await db.write(collection, newData);
                }
            }
        } catch (error) {
            logger.error({ collection, err: error.message }, 'Error cascading delete');
        }
    }
};

// Delete user by admin
router.delete('/users/:id', async (req, res, next) => {
    const userId = parseInt(req.params.id);
    try {
        const user = await usersRepo.findById(userId);
        if (!user) return errorResponse(res, 404, 'User not found');

        await cascadeDeleteUserData(userId);
        await usersRepo.deleteById(userId);

        await activityRepo.insert({
            type: 'deletion',
            message: `User ${user.name} and all associated data deleted`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString(),
        });

        return standardResponse(res, 200, null, `User ${user.name} and all associated data deleted successfully`);
    } catch (error) {
        next(error);
    }
});

// Approve Pandit
router.post('/approve-pandit/:id', async (req, res, next) => {
    const panditId = parseInt(req.params.id);
    try {
        const pending = await db.read('pending_pandits');
        const pandit = pending.find(p => p.id === panditId);
        if (!pandit) return errorResponse(res, 404, 'Pending pandit not found');

        const newPending = pending.filter(p => p.id !== panditId);
        await db.write('pending_pandits', newPending);

        await db.insert('pandits', { ...pandit, status: 'verified', rating: 4.5 });

        await activityRepo.insert({
            type: 'approval',
            message: `Pandit ${pandit.name} approved and verified`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString(),
        });

        return standardResponse(res, 200, null, 'Pandit approved and verified');
    } catch (error) {
        next(error);
    }
});

// Reject Pandit
router.post('/reject-pandit/:id', async (req, res, next) => {
    const panditId = parseInt(req.params.id);
    try {
        const pending = await db.read('pending_pandits');
        const newPending = pending.filter(p => p.id !== panditId);
        await db.write('pending_pandits', newPending);

        await activityRepo.insert({
            type: 'rejection',
            message: `Pandit registration (ID: ${panditId}) rejected`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString(),
        });

        return standardResponse(res, 200, null, 'Pandit registration rejected');
    } catch (error) {
        next(error);
    }
});

// --- Generic CRUD helper for admin entity management ---
const idParamSchema = joi.object({ id: joi.number().integer().positive().required() });

// Strict per-entity Joi schemas. Unknown keys are stripped to prevent
// mass-assignment attacks (e.g. an attacker setting `role` or `id`).
const entitySchemas = {
    temples: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        location: joi.string().trim().max(300).allow('', null),
        history: joi.string().max(5000).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
        lat: joi.number().min(-90).max(90),
        lng: joi.number().min(-180).max(180),
        crowdLevel: joi.string().valid('Low', 'Medium', 'High', 'Very High'),
        darshanTimings: joi.string().max(500).allow('', null),
        deity: joi.string().max(200).allow('', null),
        tags: joi.array().items(joi.string()).max(50),
        estimatedCost: joi.number().min(0),
        estimatedDays: joi.number().integer().min(0),
        featuredOrder: joi.number().integer(),
    }),
    poojas: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        description: joi.string().max(5000).allow('', null),
        cost: joi.number().min(0),
        duration: joi.string().max(100).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
        serviceType: joi.string().max(100).allow('', null),
        templeIds: joi.array().items(joi.number().integer()),
        deity: joi.string().max(200).allow('', null),
        benefits: joi.array().items(joi.string()),
        samagri: joi.array().items(joi.string()),
        procedure: joi.string().max(10000).allow('', null),
        isOnline: joi.boolean(),
    }),
    yatras: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        description: joi.string().max(5000).allow('', null),
        itinerary: joi.array(),
        imageUrl: joi.string().uri().allow('', null),
        tiers: joi.array(),
        durationDays: joi.number().integer().min(1),
        groupSize: joi.string().max(100).allow('', null),
    }),
    books: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        description: joi.string().max(5000).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
        contentKey: joi.string().alphanum().min(1).max(100),
        tags: joi.array().items(joi.string()),
    }),
    festivals: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        date: joi.string().max(100).allow('', null),
        description: joi.string().max(5000).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
    }),
    events: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        description: joi.string().max(5000).allow('', null),
        dates: joi.string().max(200).allow('', null),
        location: joi.string().max(300).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
        crowdLevel: joi.string().valid('Low', 'Medium', 'High', 'Very High').allow('', null),
    }),
    pandits: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        location: joi.string().max(300).allow('', null),
        specialization: joi.string().max(300).allow('', null),
        specialties: joi.array().items(joi.string()),
        services: joi.array().items(joi.string()),
        experience: joi.number().integer().min(0).max(100),
        rating: joi.number().min(0).max(5),
        cost: joi.number().min(0),
        imageUrl: joi.string().uri().allow('', null),
        status: joi.string().valid('verified', 'pending', 'rejected'),
        availability: joi.array(),
        coordinates: joi.object(),
        isRural: joi.boolean(),
        transportCostPerKm: joi.number().min(0),
        eventId: joi.number().integer(),
    }),
    'remote-sevas': joi.object({
        templeId: joi.number().integer().positive().required(),
        name: joi.string().trim().min(1).max(200).required(),
        description: joi.string().trim().min(1).max(5000).required(),
        price: joi.number().integer().min(0).required(),
        duration: joi.string().trim().min(1).max(80).required(),
        panditId: joi.number().integer().positive().required(),
    }),
    products: joi.object({
        name: joi.string().trim().min(1).max(200).required(),
        desc: joi.string().max(5000).allow('', null),
        price: joi.number().min(0).required(),
        originalPrice: joi.number().min(0).allow(null),
        type: joi.string().max(100).allow('', null),
        imageUrl: joi.string().uri().allow('', null),
        tag: joi.string().max(100).allow('', null),
        featured: joi.boolean(),
    }),
};

const createEntityRoutes = (entityName, collection) => {
    const schema = entitySchemas[entityName];

    // POST - Add item
    router.post(`/${entityName}`, validateRequest(schema), async (req, res, next) => {
        try {
            const itemData = { ...req.body, id: Date.now() };
            const newItem = await db.insert(collection, itemData);

            await activityRepo.insert({
                type: 'addition',
                message: `${entityName} added: "${itemData.name || 'unnamed'}"`,
                userId: req.user.id,
                userName: req.user.name,
                timestamp: new Date().toISOString(),
            });

            return standardResponse(res, 201, newItem, `${entityName} added successfully.`);
        } catch (error) {
            next(error);
        }
    });

    // PUT - Update item
    router.put(
        `/${entityName}/:id`,
        validateRequest(idParamSchema, 'params'),
        validateRequest(schema.fork(Object.keys(schema.describe().keys), (s) => s.optional())),
        async (req, res, next) => {
            const itemId = Number(req.params.id);
            try {
                const { id, ...updates } = req.body;
                const updated = await db.update(collection, itemId, updates);
                if (!updated) return errorResponse(res, 404, `${entityName} not found`);

                await activityRepo.insert({
                    type: 'update',
                    message: `${entityName} updated: "${updated.name || itemId}"`,
                    userId: req.user.id,
                    userName: req.user.name,
                    timestamp: new Date().toISOString(),
                });

                return standardResponse(res, 200, updated, `${entityName} updated successfully.`);
            } catch (error) {
                next(error);
            }
        }
    );

    // DELETE - Delete item
    router.delete(`/${entityName}/:id`, validateRequest(idParamSchema, 'params'), async (req, res, next) => {
        const itemId = Number(req.params.id);
        try {
            const deleted = await db.delete(collection, itemId);
            if (!deleted) return errorResponse(res, 404, `${entityName} not found`);

            await activityRepo.insert({
                type: 'deletion',
                message: `${entityName} deleted (ID: ${itemId})`,
                userId: req.user.id,
                userName: req.user.name,
                timestamp: new Date().toISOString(),
            });

            return standardResponse(res, 200, null, `${entityName} deleted successfully.`);
        } catch (error) {
            next(error);
        }
    });
};

// Register CRUD routes for all entity types
createEntityRoutes('temples', 'temples');
createEntityRoutes('poojas', 'poojas');
createEntityRoutes('yatras', 'yatras');
createEntityRoutes('books', 'books');
createEntityRoutes('festivals', 'festivals');
createEntityRoutes('events', 'events');
createEntityRoutes('pandits', 'pandits');
createEntityRoutes('products', 'products');

router.post('/remote-sevas', validateRequest(entitySchemas['remote-sevas']), async (req, res) => {
    const { templeId, name, description, price, duration, panditId } = req.body;
    const [temple, pandit] = await Promise.all([
        db.findOne('temples', item => Number(item.id) === templeId),
        db.findOne('pandits', item => Number(item.id) === panditId && item.status === 'verified'),
    ]);
    if (!temple || !pandit) return errorResponse(res, 400, 'Select an existing temple and verified pandit.');
    const seva = await db.insert('remote_sevas', {
        id: Date.now(), templeId, templeName: temple.name, templeLocation: temple.location,
        name, description, cost: price, duration, panditIds: [panditId],
        category: 'Other', deliverables: [],
    });
    return standardResponse(res, 201, seva, 'Remote seva published to the catalog.');
});

// DELETE event with cascade (also remove associated pandits)
router.delete('/events/:id/cascade', async (req, res, next) => {
    const eventId = parseInt(req.params.id);
    try {
        // Remove associated pandits first
        const pandits = await db.read('pandits');
        const filtered = pandits.filter(p => p.eventId !== eventId);
        if (filtered.length !== pandits.length) {
            await db.write('pandits', filtered);
        }
        const deleted = await db.delete('events', eventId);
        if (!deleted) return errorResponse(res, 404, 'Event not found');
        return standardResponse(res, 200, null, 'Event and associated pandits deleted successfully.');
    } catch (error) {
        next(error);
    }
});

// PUT - Update crowd level for a temple
const crowdSchema = joi.object({
    crowdLevel: joi.string().valid('Low', 'Medium', 'High', 'Very High').required()
});
router.put('/temples/:id/crowd', validateRequest(idParamSchema, 'params'), validateRequest(crowdSchema), async (req, res, next) => {
    const templeId = Number(req.params.id);
    const { crowdLevel } = req.body;
    try {
        const updated = await db.update('temples', templeId, { crowdLevel });
        if (!updated) return errorResponse(res, 404, 'Temple not found');

        await activityRepo.insert({
            type: 'update',
            message: `Crowd level for ${updated.name} set to ${crowdLevel}`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString(),
        });

        return standardResponse(res, 200, updated, `Crowd level for ${updated.name} updated.`);
    } catch (error) {
        next(error);
    }
});

// PUT - Update pooja associations for a temple
const poojaAssocSchema = joi.object({
    selectedPoojaIds: joi.array().items(joi.number().integer()).required()
});
router.put('/temples/:id/pooja-associations', validateRequest(idParamSchema, 'params'), validateRequest(poojaAssocSchema), async (req, res, next) => {
    const templeId = Number(req.params.id);
    const { selectedPoojaIds } = req.body;
    try {
        const poojas = await db.read('poojas');
        const updated = poojas.map((pooja) => {
            const isSelected = selectedPoojaIds.includes(Number(pooja.id));
            const isAssociated = (pooja.templeIds || []).includes(templeId);
            if (isSelected && !isAssociated) {
                return { ...pooja, templeIds: [...(pooja.templeIds || []), templeId] };
            } else if (!isSelected && isAssociated) {
                return { ...pooja, templeIds: (pooja.templeIds || []).filter((id) => id !== templeId) };
            }
            return pooja;
        });
        await db.write('poojas', updated);
        return standardResponse(res, 200, null, 'Pooja associations updated successfully.');
    } catch (error) {
        next(error);
    }
});

export default router;
