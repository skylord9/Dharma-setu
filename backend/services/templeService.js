import { templesRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import { apiCache } from './cacheService.js';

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
};
