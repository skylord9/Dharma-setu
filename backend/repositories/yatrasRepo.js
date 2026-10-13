import db from '../db.js';

export const yatrasRepo = {
    async find(query = {}) {
        return db.find('yatras', query);
    },

    async findById(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId)) return null;
        return db.findOne('yatras', (y) => Number(y.id) === numId);
    },

    async listAll() {
        return db.read('yatras');
    },

    async update(id, updates) {
        return db.update('yatras', id, updates);
    },
};
