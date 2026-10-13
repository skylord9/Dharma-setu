import db from '../db.js';

export const poojasRepo = {
    async find(query = {}) {
        return db.find('poojas', query);
    },

    async findById(id) {
        const numId = Number(id);
        if (!Number.isFinite(numId)) return null;
        return db.findOne('poojas', (p) => Number(p.id) === numId);
    },

    async listAll() {
        return db.read('poojas');
    },

    async update(id, updates) {
        return db.update('poojas', id, updates);
    },
};
