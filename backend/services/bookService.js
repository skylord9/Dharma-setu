import { booksRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';

export const bookService = {
    async getBooks(pagination = {}) {
        const query = {};
        if (pagination.limit) query.limit = parseInt(pagination.limit);
        if (pagination.offset) query.offset = parseInt(pagination.offset);
        return booksRepo.find(query);
    },

    async getBookById(id) {
        const book = await booksRepo.findById(id);
        if (!book) {
            throw new NotFoundError('Book');
        }
        return book;
    },
};
