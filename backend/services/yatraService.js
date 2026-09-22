import { yatrasRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';

export const yatraService = {
    async getYatras(pagination = {}) {
        const query = {};
        if (pagination.limit) query.limit = parseInt(pagination.limit);
        if (pagination.offset) query.offset = parseInt(pagination.offset);
        return yatrasRepo.find(query);
    },

    async getYatraById(id) {
        const yatra = await yatrasRepo.findById(id);
        if (!yatra) {
            throw new NotFoundError('Yatra');
        }
        return yatra;
    },
};
