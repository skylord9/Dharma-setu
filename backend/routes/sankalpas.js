import express from 'express';
import joi from 'joi';
import { sankalpaService } from '../services/sankalpaService.js';
import { authenticate, authorize } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

import { requireLiveSection } from '../services/launchSettings.js';

const router = express.Router();

const SANKALPA_STATUSES = [
    'Pending', 'Accepted', 'InProgress', 'Completed',
    'ProofUploaded', 'PrasadShipped', 'Delivered', 'Cancelled'
];

const sankalpaSchema = joi.object({
    sevaId: joi.number().integer().required(),
    devoteeName: joi.string().trim().min(2).max(100).required(),
    gotra: joi.string().trim().max(100).required(),
    rashi: joi.string().trim().max(100).allow('', null),
    nakshatra: joi.string().trim().max(100).allow('', null),
    address: joi.string().trim().min(5).max(300).required(),
    pincode: joi.string().trim().pattern(/^\d{6}$/).required(),
    phone: joi.string().trim().pattern(/^\d{10}$/).required(),
    date: joi.string().isoDate().required(),
    panditId: joi.number().integer().required(),
});

const sankalpaIdSchema = joi.object({
    sankalpaId: joi.string().trim().min(1).max(100).required(),
});

const sankalpaStatusSchema = joi.object({
    status: joi.string().valid(...SANKALPA_STATUSES).required(),
    proofVideoUrl: joi.string().uri().max(500).allow('', null),
    trackingId: joi.string().trim().max(100).allow('', null),
    panditNotes: joi.string().trim().max(2000).allow('', null),
});

// Create a sankalpa
router.post('/', authenticate, validateRequest(sankalpaSchema), requireLiveSection(() => 'seva'), async (req, res, next) => {
    try {
        const sankalpa = await sankalpaService.createSankalpa(req.body, req.user);
        return standardResponse(res, 201, { sankalpa }, 'Sankalpa created successfully!');
    } catch (error) {
        next(error);
    }
});

// Get current user's sankalpas
router.get('/user', authenticate, async (req, res, next) => {
    try {
        const sankalpas = await sankalpaService.getUserSankalpas(req.user);
        return standardResponse(res, 200, sankalpas);
    } catch (error) {
        next(error);
    }
});

// Get all sankalpas — restricted to pandits and admins
router.get('/all', authenticate, authorize(['pandit', 'admin']), async (req, res, next) => {
    try {
        const sankalpas = await sankalpaService.getAllSankalpas();
        return standardResponse(res, 200, sankalpas);
    } catch (error) {
        next(error);
    }
});

// Update sankalpa status (pandit/admin workflow)
router.put(
    '/:sankalpaId/status',
    authenticate,
    authorize(['pandit', 'admin']),
    validateRequest(sankalpaIdSchema, 'params'),
    validateRequest(sankalpaStatusSchema),
    async (req, res, next) => {
        try {
            const sankalpa = await sankalpaService.updateStatus(req.params.sankalpaId, req.body);
            return standardResponse(res, 200, { sankalpa }, `Status updated to ${req.body.status}`);
        } catch (error) {
            next(error);
        }
    }
);

// ── Proof-of-Sankalpa™ Verification Endpoints ──────────────────

import { verifySankalpaProof, getSankalpaCertificate } from '../services/proofOfSankalpaService.js';

const proofSchema = joi.object({
    templeCoords: joi.object({
        lat: joi.number().required(),
        lng: joi.number().required(),
    }).required(),
    actualCoords: joi.object({
        lat: joi.number().required(),
        lng: joi.number().required(),
    }).required(),
    actualTime: joi.string().isoDate().required(),
    scheduledStart: joi.string().isoDate().required(),
    scheduledEnd: joi.string().isoDate().required(),
    acousticConfidence: joi.number().min(0).max(1).optional(),
    proofVideoUrl: joi.string().uri().max(500).allow('', null),
});

// Submit proof for a sankalpa (pandit uploads GPS, timestamp, optional audio confidence)
router.post(
    '/:sankalpaId/verify',
    authenticate,
    authorize(['pandit', 'admin']),
    validateRequest(sankalpaIdSchema, 'params'),
    validateRequest(proofSchema),
    async (req, res, next) => {
        try {
            const result = await verifySankalpaProof(req.params.sankalpaId, req.body);
            if (!result) {
                return standardResponse(res, 404, null, 'Sankalpa not found');
            }
            return standardResponse(res, 200, result, 'Proof verification completed');
        } catch (error) {
            next(error);
        }
    }
);

// Get verification certificate for a completed sankalpa
router.get(
    '/:sankalpaId/certificate',
    authenticate,
    validateRequest(sankalpaIdSchema, 'params'),
    async (req, res, next) => {
        try {
            const cert = await getSankalpaCertificate(req.params.sankalpaId);
            if (!cert) {
                return standardResponse(res, 404, null, 'Certificate not found or not yet generated');
            }
            return standardResponse(res, 200, cert, 'Certificate retrieved');
        } catch (error) {
            next(error);
        }
    }
);

// Get detailed proof status for a sankalpa
router.get(
    '/:sankalpaId/proof-status',
    authenticate,
    validateRequest(sankalpaIdSchema, 'params'),
    async (req, res, next) => {
        try {
            const sankalpa = await sankalpaService.getAllSankalpas()
                .then(all => all.find(s => String(s.id) === String(req.params.sankalpaId)));
            if (!sankalpa) {
                return standardResponse(res, 404, null, 'Sankalpa not found');
            }
            return standardResponse(res, 200, {
                id: sankalpa.id,
                status: sankalpa.status,
                trustScore: sankalpa.trustScore || null,
                certificateId: sankalpa.certificateId || null,
                sankalpaHash: sankalpa.sankalpaHash || null,
                spatialValid: sankalpa.spatialValid || false,
                temporalValid: sankalpa.temporalValid || false,
                acousticConfidence: sankalpa.acousticConfidence || null,
                verifiedAt: sankalpa.verifiedAt || null,
                proofVideoUrl: sankalpa.proofVideoUrl || null,
            });
        } catch (error) {
            next(error);
        }
    }
);

export default router;
