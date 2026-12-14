import express from 'express';
import joi from 'joi';
import { bookingService } from '../services/bookingService.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';

import { requireLiveSection } from '../services/launchSettings.js';

const router = express.Router();

const bookingSchema = joi.object({
    type: joi.string().valid('darshan', 'pooja', 'yatra', 'donation', 'pandit', 'custom_yatra', 'mart').required(),
    itemId: joi.alternatives().try(joi.number().integer(), joi.string()).required(),
    itemName: joi.string().required(),
    cost: joi.number().min(0).required(),
    details: joi.alternatives().try(
        joi.object().unknown(true),
        joi.string().allow('', null),
        joi.allow(null)
    ),
    tierName: joi.string().allow('', null),
    duration: joi.number().integer().min(1)
});

const userIdParamsSchema = joi.object({ userId: joi.number().integer().required() });
const bookingIdParamsSchema = joi.object({ bookingId: joi.number().integer().required() });

// Create a booking
router.post('/', authenticate, validateRequest(bookingSchema), requireLiveSection(req => req.body.type === 'mart' ? 'mart' : 'other'), async (req, res, next) => {
    try {
        const newBooking = await bookingService.createBooking(req.body, req.user);
        const { type, itemName, cost } = req.body;
        return standardResponse(
            res,
            201,
            { booking: newBooking },
            `${type.charAt(0).toUpperCase() + type.slice(1)} booked successfully!`
        );
    } catch (error) {
        next(error);
    }
});

// GET user bookings
router.get('/user/:userId', authenticate, validateRequest(userIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const userBookings = await bookingService.getUserBookings(req.params.userId, req.user);
        return standardResponse(res, 200, userBookings);
    } catch (error) {
        next(error);
    }
});

// Cancel a booking
router.put('/:bookingId/cancel', authenticate, validateRequest(bookingIdParamsSchema, 'params'), async (req, res, next) => {
    try {
        const updated = await bookingService.cancelBooking(req.params.bookingId, req.user, req.body.reason);
        return standardResponse(res, 200, { booking: updated }, 'Booking cancelled successfully');
    } catch (error) {
        next(error);
    }
});

const rescheduleSchema = joi.object({
    bookingDate: joi.string().isoDate().required(),
    timeSlot: joi.string().allow('', null)
});

// Reschedule a booking
router.put('/:bookingId/reschedule', authenticate, validateRequest(bookingIdParamsSchema, 'params'), validateRequest(rescheduleSchema), async (req, res, next) => {
    try {
        const updated = await bookingService.rescheduleBooking(req.params.bookingId, req.user, req.body);
        return standardResponse(res, 200, { booking: updated }, 'Booking rescheduled successfully');
    } catch (error) {
        next(error);
    }
});

export default router;
