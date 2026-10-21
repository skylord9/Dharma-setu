import { booksRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import { apiCache } from './cacheService.js';

export const bookService = {
    async getBooks(pagination = {}) {
        const cacheKey = `books:${pagination.limit || 'all'}:${pagination.offset || 0}`;
        return apiCache.getOrFetch(cacheKey, async () => {
            const query = {};
            if (pagination.limit) query.limit = parseInt(pagination.limit);
            if (pagination.offset) query.offset = parseInt(pagination.offset);
            return booksRepo.find(query);
        }, 900); // 15 min TTL for static scriptures
    },

    async getBookById(id) {
        const cacheKey = `book:${id}`;
        return apiCache.getOrFetch(cacheKey, async () => {
            const book = await booksRepo.findById(id);
            if (!book) {
                throw new NotFoundError('Book');
            }
            return book;
        }, 900);
    },
};
