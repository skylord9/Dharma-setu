import db from '../db.js';

export const templesRepo = {
    async find(query = {}) {
        return db.find('temples', query);
    },

    async findById(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId)) return null;
        return db.findOne('temples', (t) => Number(t.id) === numId);
    },

    async listAll() {
        return db.read('temples');
    },

    async update(id, updates) {
        return db.update('temples', id, updates);
    },

    async insert(item) {
        return db.insert('temples', item);
    },
};
