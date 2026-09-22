import { templesRepo } from '../repositories/index.js';
import { NotFoundError } from '../middleware/responseHandler.js';
import db from '../db.js';

export const verificationService = {
    async getVerificationDetails(templeId) {
        const numericId = Number(templeId);
        const temple = await templesRepo.findById(numericId);
        if (!temple) {
            throw new NotFoundError('Temple');
        }
        return {
            templeId: temple.id,
            templeName: temple.name,
            verificationStatus: temple.verificationStatus || 'community',
            verifiedDate: temple.verifiedDate || null,
            authorizingBody: temple.authorizingBody || null,
            certificateRef: temple.certificateRef || null,
            totalVerifiedBookings: temple.totalVerifiedBookings || 0
        };
    },

    async verifyTemple(templeId, { status, authorizingBody, certificateRef }) {
        const numericId = Number(templeId);
        const temple = await templesRepo.findById(numericId);
        if (!temple) {
            throw new NotFoundError('Temple');
        }

        const updatedData = {
            verificationStatus: status,
            verifiedDate: status === 'verified' ? new Date().toISOString().split('T')[0] : null,
            authorizingBody: status === 'verified' ? authorizingBody : null,
            certificateRef: status === 'verified' ? certificateRef : null,
        };

        const updated = await db.update('temples', numericId, updatedData);
        return updated;
    }
};
