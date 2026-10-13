import { templesRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import { apiCache } from './cacheService.js';

import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let syncQueue = Promise.resolve();

async function syncTempleToJsonFiles(updatedTemple) {
    if (process.env.NODE_ENV === 'test') return;
    syncQueue = syncQueue.then(async () => {
        const targets = [
            path.resolve(__dirname, '../data/temples.json'),
            path.resolve(__dirname, '../database/temples.json'),
            path.resolve(__dirname, '../../frontend/public/data/temples.json'),
        ];

        for (const filePath of targets) {
            try {
                const raw = await fs.readFile(filePath, 'utf8');
                let data = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
                if (Array.isArray(data)) {
                    let found = false;
                    data = data.map(item => {
                        if (Number(item.id) === Number(updatedTemple.id)) {
                            found = true;
                            return { ...item, ...updatedTemple };
                        }
                        return item;
                    });
                    if (!found && updatedTemple.id) {
                        data.unshift(updatedTemple);
                    }
                    const tempPath = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
                    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
                    await fs.rename(tempPath, filePath);
                }
            } catch (err) {
                logger.warn({ path: filePath, err: err.message }, 'Could not sync temple to JSON file');
            }
        }
    }).catch(err => {
        logger.warn({ err: err.message }, 'Sync queue error');
    });
    return syncQueue;
}

export const templeService = {
    async getTemples(pagination = {}) {
        const cacheKey = `temples:${pagination.limit || 'all'}:${pagination.offset || 0}`;

        return apiCache.getOrFetch(cacheKey, async () => {
            const query = {};
            if (pagination.limit) query.limit = parseInt(pagination.limit);
            if (pagination.offset) query.offset = parseInt(pagination.offset);
            return templesRepo.find(query);
        }, 300); // Cache for 5 minutes
    },

    async getTempleById(id) {
        const cacheKey = `temple:${id}`;

        return apiCache.getOrFetch(cacheKey, async () => {
            const temple = await templesRepo.findById(id);
            if (!temple) {
                throw new NotFoundError('Temple');
            }
            return temple;
        }, 600); // Cache for 10 minutes
    },

    async updateTempleImage(id, imageUrl) {
        const numericId = Number(id);
        const existing = await templesRepo.findById(numericId);
        if (!existing) {
            throw new NotFoundError('Temple');
        }

        const updated = await templesRepo.update(numericId, {
            imageUrl,
            image: imageUrl
        });

        // Invalidate in-memory caches
        apiCache.invalidate('temples:*');
        apiCache.invalidate(`temple:${numericId}`);

        // Persist to disk JSON files
        syncTempleToJsonFiles(updated || { ...existing, imageUrl, image: imageUrl }).catch(() => {});

        return updated || { ...existing, imageUrl, image: imageUrl };
    },

    async addTemple(templeData) {
        const newTemple = {
            name: templeData.name || 'Sacred Temple',
            location: templeData.location || 'India',
            history: templeData.history || '',
            imageUrl: templeData.imageUrl || templeData.image || '',
            lat: templeData.lat || 20.0,
            lng: templeData.lng || 78.0,
            crowdLevel: templeData.crowdLevel || 'Medium',
            darshanTimings: templeData.darshanTimings || '6:00 AM - 8:00 PM',
            deity: templeData.deity || 'Divine',
            tags: templeData.tags || ['sacred', 'temple'],
            estimatedCost: templeData.estimatedCost || 1000,
            estimatedDays: templeData.estimatedDays || 1,
            verificationStatus: 'community',
        };

        const created = await templesRepo.insert(newTemple);

        // Invalidate in-memory caches
        apiCache.invalidate('temples:*');

        // Persist to disk JSON files
        syncTempleToJsonFiles(created).catch(() => {});

        return created;
    },
};
