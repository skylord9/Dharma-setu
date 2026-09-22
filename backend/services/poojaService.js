import { poojasRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';

export const poojaService = {
    async getPoojas(pagination = {}) {
        const query = {};
        if (pagination.limit) query.limit = parseInt(pagination.limit);
        if (pagination.offset) query.offset = parseInt(pagination.offset);
        return poojasRepo.find(query);
    },

    async getPoojaById(id) {
        const pooja = await poojasRepo.findById(id);
        if (!pooja) {
            throw new NotFoundError('Pooja');
        }
        return pooja;
    },
};
