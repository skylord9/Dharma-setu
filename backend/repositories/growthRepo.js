import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizeGrowth = (data) => {
    if (!data) return null;
    return {
        id: NUMERIC(data.id),
        userId: NUMERIC(data.userId),
        xp: NUMERIC(data.xp) || 0,
        streak: NUMERIC(data.streak) || 0,
        dailyTasks: Array.isArray(data.dailyTasks) ? data.dailyTasks : [],
        lastUpdate: data.lastUpdate || null,
    };
};

export const growthRepo = {
    async findByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('spiritual_growth');
        const found = all.find((d) => Number(d.userId) === id);
        return sanitizeGrowth(found);
    },

    async upsert(userId, data) {
        const id = Number(userId);
        const all = await db.read('spiritual_growth');
        const idx = all.findIndex((d) => Number(d.userId) === id);

        if (idx > -1) {
            all[idx] = { ...all[idx], ...data, userId: id };
            await db.write('spiritual_growth', all);
            return sanitizeGrowth(all[idx]);
        }

        const newRecord = { id: Date.now(), userId: id, ...data };
        const inserted = await db.insert('spiritual_growth', newRecord);
        return sanitizeGrowth(inserted || newRecord);
    },

    /**
     * Persist an entire growth record array. Used when the growth route
     * needs to save daily-task resets alongside data reads.
     */
    async writeAll(data) {
        await db.write('spiritual_growth', data);
    },
};
