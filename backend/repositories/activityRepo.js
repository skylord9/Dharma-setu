import db from '../db.js';

export const activityRepo = {
    async insert(activity) {
        const numId = Number(activity.id);
        const item = {
            ...(Number.isFinite(numId) ? { id: numId } : {}),
            type: activity.type || 'general',
            message: activity.message,
            userId: activity.userId ?? null,
            userName: activity.userName ?? null,
            timestamp: activity.timestamp || new Date().toISOString(),
            ...(activity.meta ? { meta: activity.meta } : {}),
        };
        return db.insert('activity_log', item);
    },

    async listAll() {
        const all = await db.read('activity_log');
        return [...all].sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
    },
};
