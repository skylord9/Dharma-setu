import db from '../db.js';

export const booksRepo = {
    async find(query = {}) {
        return db.find('books', query);
    },

    async findById(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId)) return null;
        return db.findOne('books', (b) => Number(b.id) === numId);
    },

    async listAll() {
        return db.read('books');
    },
};
