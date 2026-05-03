import express from 'express';
import joi from 'joi';
import { activityRepo, bookingsRepo } from '../repositories/index.js';
import { authenticate } from './middleware/auth.js';
import { standardResponse, errorResponse } from '../middleware/responseHandler.js';
import { validateRequest } from '../middleware/validator.js';
import logger from '../logger.js';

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

// Helper to create a unified booking object. The DB layer assigns the id —
// we no longer pre-compute it here so JSON and PostgreSQL drivers behave
// identically and the persisted id is always authoritative.
const createBookingObject = (type, user, itemId, itemName, cost, details, tierName, duration = 30) => {
    return {
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        type,
        itemId,
        itemName,
        cost,
        timestamp: new Date().toISOString(),
        details,
        tierName,
        duration,
        status: 'confirmed'
    };
};

// Create a booking
router.post('/', authenticate, validateRequest(bookingSchema), async (req, res, next) => {
    const { type, itemId, itemName, cost, details, tierName, duration } = req.body;
    try {
        const draft = createBookingObject(type, req.user, itemId, itemName, cost, details, tierName, duration);
        const persisted = await bookingsRepo.insert(draft);
        const newBooking = persisted || draft;

        await activityRepo.insert({
            type: 'booking',
            message: `Booked ${itemName} (${type}) for ₹${cost}`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString()
        });

        // --- Google Sheets Integration ---
        // If the admin has configured a Google Apps Script Webhook, forward the order data.
        if (process.env.GOOGLE_SHEETS_WEBHOOK_URL && type === 'mart') {
            try {
                // Ensure we don't block the response if the webhook is slow
                fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderId: newBooking.id,
                        userId: req.user.id,
                        userName: req.user.name,
                        userEmail: req.user.email,
                        itemName: itemName,
                        quantity: details?.quantity || 1,
                        cost: cost,
                        status: newBooking.status,
                        timestamp: newBooking.timestamp
                    })
                }).catch(err => logger.error({ err: err.message }, 'Google Sheets Webhook Error'));
            } catch (err) {
                logger.error({ err: err.message }, 'Failed to trigger Google Sheets webhook');
            }
        }
        // ---------------------------------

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
    const userId = Number(req.params.userId);

    // Authorization: User can only see their own bookings unless they are an admin
    if (req.user.id !== userId && req.user.role !== 'admin') {
        return errorResponse(res, 403, 'Access denied');
    }

    try {
        const userBookings = await bookingsRepo.listByUserId(userId);
        return standardResponse(res, 200, userBookings);
    } catch (error) {
        next(error);
    }
});

// Cancel a booking
router.put('/:bookingId/cancel', authenticate, validateRequest(bookingIdParamsSchema, 'params'), async (req, res, next) => {
    const bookingId = Number(req.params.bookingId);

    try {
        const booking = await bookingsRepo.findById(bookingId);

        if (!booking) {
            return errorResponse(res, 404, 'Booking not found');
        }

        // Authorization: Only the booking owner or an admin can cancel
        if (booking.userId !== req.user.id && req.user.role !== 'admin') {
            return errorResponse(res, 403, 'Access denied');
        }

        if (booking.status === 'cancelled') {
            return errorResponse(res, 400, 'Booking is already cancelled');
        }

        const updated = await bookingsRepo.updateStatus(bookingId, {
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
            cancelReason: req.body.reason || 'User requested cancellation'
        });

        await activityRepo.insert({
            id: Date.now(),
            type: 'cancellation',
            message: `Cancelled ${booking.itemName} (${booking.type}) booking`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString()
        });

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
    const bookingId = Number(req.params.bookingId);
    const { bookingDate, timeSlot } = req.body;

    try {
        const booking = await bookingsRepo.findById(bookingId);

        if (!booking) {
            return errorResponse(res, 404, 'Booking not found');
        }

        if (booking.userId !== req.user.id && req.user.role !== 'admin') {
            return errorResponse(res, 403, 'Access denied');
        }

        if (booking.status === 'cancelled') {
            return errorResponse(res, 400, 'Cannot reschedule a cancelled booking');
        }

        const updates = {
            bookingDate,
            timeSlot: timeSlot || booking.timeSlot,
            rescheduledAt: new Date().toISOString(),
            status: 'confirmed'
        };

        const updated = await bookingsRepo.updateStatus(bookingId, updates);

        await activityRepo.insert({
            id: Date.now(),
            type: 'reschedule',
            message: `Rescheduled ${booking.itemName} (${booking.type}) to ${bookingDate}`,
            userId: req.user.id,
            userName: req.user.name,
            timestamp: new Date().toISOString()
        });

        return standardResponse(res, 200, { booking: updated }, 'Booking rescheduled successfully');
    } catch (error) {
        next(error);
    }
});

export default router;
