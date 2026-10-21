import { yatrasRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let syncYatraQueue = Promise.resolve();

async function syncYatraToJsonFiles(updatedYatra) {
    if (process.env.NODE_ENV === 'test') return;
    syncYatraQueue = syncYatraQueue.then(async () => {
        const targets = [
            path.resolve(__dirname, '../data/yatras.json'),
            path.resolve(__dirname, '../database/yatras.json'),
            path.resolve(__dirname, '../../frontend/public/data/yatras.json'),
        ];

        for (const filePath of targets) {
            try {
                const raw = await fs.readFile(filePath, 'utf8');
                let data = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
                if (Array.isArray(data)) {
                    let found = false;
                    data = data.map(item => {
                        if (Number(item.id) === Number(updatedYatra.id)) {
                            found = true;
                            return { ...item, ...updatedYatra };
                        }
                        return item;
                    });
                    if (!found && updatedYatra.id) {
                        data.unshift(updatedYatra);
                    }
                    const tempPath = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
                    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
                    await fs.rename(tempPath, filePath);
                }
            } catch (err) {
                logger.warn({ path: filePath, err: err.message }, 'Could not sync yatra to JSON file');
            }
        }
    }).catch(err => {
        logger.warn({ err: err.message }, 'Yatra sync queue error');
    });
    return syncYatraQueue;
}

import { apiCache } from './cacheService.js';

export const yatraService = {
    async getYatras(pagination = {}) {
        const cacheKey = `yatras:${pagination.limit || 'all'}:${pagination.offset || 0}`;

        return apiCache.getOrFetch(cacheKey, async () => {
            const query = {};
            if (pagination.limit) query.limit = parseInt(pagination.limit);
            if (pagination.offset) query.offset = parseInt(pagination.offset);
            return yatrasRepo.find(query);
        });
    },

    async getYatraById(id) {
        const cacheKey = `yatra:${id}`;
        return apiCache.getOrFetch(cacheKey, async () => {
            const yatra = await yatrasRepo.findById(id);
            if (!yatra) {
                throw new NotFoundError('Yatra');
            }
            return yatra;
        });
    },

    async updateYatraImage(id, imageUrl) {
        const numericId = Number(id);
        const existing = await yatrasRepo.findById(numericId);
        if (!existing) {
            throw new NotFoundError('Yatra');
        }

        const updated = await yatrasRepo.update(numericId, {
            imageUrl,
            image: imageUrl
        });

        // Invalidate yatra caches immediately
        apiCache.invalidate(`yatra:${numericId}`);
        apiCache.invalidate('yatras:all:0');
        apiCache.invalidate(new RegExp(`^yatras:`));

        syncYatraToJsonFiles(updated || { ...existing, imageUrl, image: imageUrl }).catch(() => {});

        return updated || { ...existing, imageUrl, image: imageUrl };
    },
};

