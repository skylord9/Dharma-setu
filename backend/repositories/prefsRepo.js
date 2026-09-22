import db from '../db.js';

export const prefsRepo = {
    async getByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('user_preferences');
        const found = all.find((p) => Number(p.userId) === id);
        return found ? { id: found.id, userId: id, preferences: found.preferences || {} } : null;
    },

    async upsert(userId, preferences) {
        const id = Number(userId);
        const all = await db.read('user_preferences');
        const existing = all.find((p) => Number(p.userId) === id);
        if (existing) {
            const updated = await db.update('user_preferences', existing.id, { preferences });
            return { id: updated.id, userId: id, preferences: updated.preferences || {} };
        }
        const inserted = await db.insert('user_preferences', {
            userId: id,
            preferences: preferences || {},
        });
        return { id: inserted.id, userId: id, preferences: inserted.preferences || {} };
    },
};
