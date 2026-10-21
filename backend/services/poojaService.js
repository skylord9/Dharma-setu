import { poojasRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let syncPoojaQueue = Promise.resolve();

async function syncPoojaToJsonFiles(updatedPooja) {
    if (process.env.NODE_ENV === 'test') return;
    syncPoojaQueue = syncPoojaQueue.then(async () => {
        const targets = [
            path.resolve(__dirname, '../data/poojas.json'),
            path.resolve(__dirname, '../database/poojas.json'),
            path.resolve(__dirname, '../../frontend/public/data/poojas.json'),
        ];

        for (const filePath of targets) {
            try {
                const raw = await fs.readFile(filePath, 'utf8');
                let data = JSON.parse(raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw);
                if (Array.isArray(data)) {
                    let found = false;
                    data = data.map(item => {
                        if (Number(item.id) === Number(updatedPooja.id)) {
                            found = true;
                            return { ...item, ...updatedPooja };
                        }
                        return item;
                    });
                    if (!found && updatedPooja.id) {
                        data.unshift(updatedPooja);
                    }
                    const tempPath = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2)}.tmp`;
                    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
                    await fs.rename(tempPath, filePath);
                }
            } catch (err) {
                logger.warn({ path: filePath, err: err.message }, 'Could not sync pooja to JSON file');
            }
        }
    }).catch(err => {
        logger.warn({ err: err.message }, 'Pooja sync queue error');
    });
    return syncPoojaQueue;
}

import { apiCache } from './cacheService.js';

export const poojaService = {
    async getPoojas(pagination = {}) {
        const cacheKey = `poojas:${pagination.limit || 'all'}:${pagination.offset || 0}`;

        return apiCache.getOrFetch(cacheKey, async () => {
            const query = {};
            if (pagination.limit) query.limit = parseInt(pagination.limit);
            if (pagination.offset) query.offset = parseInt(pagination.offset);
            return poojasRepo.find(query);
        });
    },

    async getPoojaById(id) {
        const cacheKey = `pooja:${id}`;
        return apiCache.getOrFetch(cacheKey, async () => {
            const pooja = await poojasRepo.findById(id);
            if (!pooja) {
                throw new NotFoundError('Pooja');
            }
            return pooja;
        });
    },

    async updatePoojaImage(id, imageUrl) {
        const numericId = Number(id);
        const existing = await poojasRepo.findById(numericId);
        if (!existing) {
            throw new NotFoundError('Pooja');
        }

        const updated = await poojasRepo.update(numericId, {
            imageUrl,
            image: imageUrl
        });

        // Invalidate pooja caches immediately
        apiCache.invalidate(`pooja:${numericId}`);
        apiCache.invalidate('poojas:all:0');
        apiCache.invalidate(new RegExp(`^poojas:`));

        syncPoojaToJsonFiles(updated || { ...existing, imageUrl, image: imageUrl }).catch(() => {});

        return updated || { ...existing, imageUrl, image: imageUrl };
    },
};

