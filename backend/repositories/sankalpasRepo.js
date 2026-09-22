import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizeSankalpa = (s) => {
    if (!s) return null;
    return {
        id: NUMERIC(s.id),
        sevaId: NUMERIC(s.sevaId),
        userId: s.userId,
        userIdNum: NUMERIC(s.userIdNum),
        devoteeName: s.devoteeName,
        gotra: s.gotra,
        rashi: s.rashi || null,
        nakshatra: s.nakshatra || null,
        address: s.address,
        pincode: s.pincode,
        phone: s.phone,
        date: s.date,
        panditId: NUMERIC(s.panditId),
        status: s.status || 'Pending',
        proofVideoUrl: s.proofVideoUrl || null,
        trackingId: s.trackingId || null,
        panditNotes: s.panditNotes || null,
        createdAt: s.createdAt,
        updatedAt: s.updatedAt || null,
    };
};

export const sankalpasRepo = {
    async insert(sankalpa) {
        const inserted = await db.insert('sankalpas', sankalpa);
        return sanitizeSankalpa(inserted || sankalpa);
    },

    async listByUser(userEmail, userIdNum) {
        const all = await db.read('sankalpas');
        return all
            .filter((s) => s.userId === userEmail || Number(s.userIdNum) === Number(userIdNum))
            .map(sanitizeSankalpa)
            .sort((a, b) => new Date(b.createdAt || b.date).getTime() - new Date(a.createdAt || a.date).getTime());
    },

    async listAll() {
        const all = await db.read('sankalpas');
        return all.map(sanitizeSankalpa);
    },

    async findById(id) {
        const targetId = Number(id);
        const all = await db.read('sankalpas');
        const found = all.find((s) => Number(s.id) === targetId || String(s.id) === String(id));
        return sanitizeSankalpa(found);
    },

    async updateById(id, updates) {
        const targetId = Number(id);
        const all = await db.read('sankalpas');
        const idx = all.findIndex((s) => Number(s.id) === targetId || String(s.id) === String(id));
        if (idx === -1) return null;

        all[idx] = { ...all[idx], ...updates };
        await db.write('sankalpas', all);
        return sanitizeSankalpa(all[idx]);
    },
};
