import crypto from 'crypto';
import { bookingsRepo, activityRepo } from '../repositories/index.js';
import {
    NotFoundError,
    AuthorizationError,
    ValidationError,
} from '../middleware/responseHandler.js';
import logger from '../logger.js';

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

export const bookingService = {
    async createBooking({ type, itemId, itemName, cost, details, tierName, duration }, user) {
        const draft = createBookingObject(type, user, itemId, itemName, cost, details, tierName, duration);
        const persisted = await bookingsRepo.insert(draft);
        const newBooking = persisted || draft;

        await activityRepo.insert({
            type: 'booking',
            message: `Booked ${itemName} (${type}) for ₹${cost}`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString()
        });

        // --- Google Sheets Integration ---
        if (process.env.GOOGLE_SHEETS_WEBHOOK_URL && type === 'mart') {
            try {
                fetch(process.env.GOOGLE_SHEETS_WEBHOOK_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        orderId: newBooking.id,
                        userId: user.id,
                        userName: user.name,
                        userEmail: user.email,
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

        return newBooking;
    },

    async getUserBookings(targetUserId, currentUser) {
        const userIdNum = Number(targetUserId);

        // Authorization: User can only see their own bookings unless they are an admin
        if (currentUser.id !== userIdNum && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }

        return bookingsRepo.listByUserId(userIdNum);
    },

    async cancelBooking(bookingId, currentUser, reason) {
        const idNum = Number(bookingId);
        const booking = await bookingsRepo.findById(idNum);

        if (!booking) {
            throw new NotFoundError('Booking');
        }

        // Authorization: Only the booking owner or an admin can cancel
        if (booking.userId !== currentUser.id && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }

        if (booking.status === 'cancelled') {
            throw new ValidationError('Booking is already cancelled');
        }

        const updated = await bookingsRepo.updateStatus(idNum, {
            status: 'cancelled',
            cancelledAt: new Date().toISOString(),
            cancelReason: reason || 'User requested cancellation'
        });

        await activityRepo.insert({
            id: crypto.randomUUID(),
            type: 'cancellation',
            message: `Cancelled ${booking.itemName} (${booking.type}) booking`,
            userId: currentUser.id,
            userName: currentUser.name,
            timestamp: new Date().toISOString()
        });

        return updated;
    },

    async rescheduleBooking(bookingId, currentUser, { bookingDate, timeSlot }) {
        const idNum = Number(bookingId);
        const booking = await bookingsRepo.findById(idNum);

        if (!booking) {
            throw new NotFoundError('Booking');
        }

        // Authorization
        if (booking.userId !== currentUser.id && currentUser.role !== 'admin') {
            throw new AuthorizationError('Access denied');
        }

        if (booking.status === 'cancelled') {
            throw new ValidationError('Cannot reschedule a cancelled booking');
        }

        const updates = {
            bookingDate,
            timeSlot: timeSlot || booking.timeSlot,
            rescheduledAt: new Date().toISOString(),
            status: 'confirmed'
        };

        const updated = await bookingsRepo.updateStatus(idNum, updates);

        await activityRepo.insert({
            id: crypto.randomUUID(),
            type: 'reschedule',
            message: `Rescheduled ${booking.itemName} (${booking.type}) to ${bookingDate}`,
            userId: currentUser.id,
            userName: currentUser.name,
            timestamp: new Date().toISOString()
        });

        return updated;
    }
};
