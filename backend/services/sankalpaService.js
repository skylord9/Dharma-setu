import crypto from 'crypto';
import { sankalpasRepo, activityRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';

export const sankalpaService = {
    async createSankalpa(data, user) {
        const { sevaId, devoteeName, gotra, rashi, nakshatra, address, pincode, phone, date, panditId } = data;

        const newSankalpa = {
            sevaId,
            userId: user.email,
            userIdNum: user.id,
            devoteeName,
            gotra,
            rashi: rashi || null,
            nakshatra: nakshatra || null,
            address,
            pincode,
            phone,
            date,
            panditId,
            status: 'Pending',
            createdAt: new Date().toISOString(),
        };

        const inserted = await sankalpasRepo.insert(newSankalpa);

        await activityRepo.insert({
            id: crypto.randomUUID(),
            type: 'sankalpa',
            message: `Sankalpa booked for seva #${sevaId} by ${devoteeName} (${gotra} gotra)`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString(),
        });

        return inserted;
    },

    async getUserSankalpas(user) {
        return sankalpasRepo.listByUser(user.email, user.id);
    },

    async getAllSankalpas() {
        return sankalpasRepo.listAll();
    },

    async updateStatus(sankalpaId, updates) {
        const { status, proofVideoUrl, trackingId, panditNotes } = updates;

        const patchData = { status, updatedAt: new Date().toISOString() };
        if (proofVideoUrl) patchData.proofVideoUrl = proofVideoUrl;
        if (trackingId) patchData.trackingId = trackingId;
        if (panditNotes) patchData.panditNotes = panditNotes;

        const updated = await sankalpasRepo.updateById(sankalpaId, patchData);

        if (!updated) {
            throw new NotFoundError('Sankalpa');
        }

        return updated;
    },
};
