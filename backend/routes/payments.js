import express from 'express';
import joi from 'joi';
import { authenticate } from './middleware/auth.js';
import { paymentService } from '../services/paymentService.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

import { requireLiveSection } from '../services/launchSettings.js';

const router = express.Router();

const createOrderSchema = joi.object({
    type: joi.string().valid('pooja', 'darshan', 'yatra', 'mart').required(),
    itemId: joi.number().integer().required(),
    bookingId: joi.number().integer().allow(null).optional(),
    tierName: joi.string().allow('', null).optional(),
    currency: joi.string().default('INR'),
});

const verifyPaymentSchema = joi.object({
    orderId: joi.string().required(),
    paymentId: joi.string().required(),
    signature: joi.string().required(),
});

// Create payment order with server-verified cost
router.post('/create-order', authenticate, validateRequest(createOrderSchema), requireLiveSection(req => req.body.type === 'mart' ? 'mart' : 'other'), async (req, res, next) => {
    try {
        const order = await paymentService.createOrder(req.body, req.user);
        return standardResponse(res, 201, order, 'Payment order created');
    } catch (error) {
        next(error);
    }
});

// Verify payment signature
router.post('/verify', authenticate, validateRequest(verifyPaymentSchema), async (req, res, next) => {
    try {
        const result = await paymentService.verifyPayment(req.body);
        return standardResponse(res, 200, result, 'Payment verified successfully');
    } catch (error) {
        next(error);
    }
});

// Inbound webhook from payment provider
router.post('/webhook', async (req, res, next) => {
    try {
        const signature = req.headers['x-razorpay-signature'] || req.headers['x-signature'];
        const result = await paymentService.handleWebhook(req.body, signature);
        return standardResponse(res, 200, result, 'Webhook processed');
    } catch (error) {
        next(error);
    }
});

export default router;
