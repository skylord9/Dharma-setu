import crypto from 'crypto';
import { bookingsRepo, activityRepo } from '../repositories/index.js';
import db from '../db.js';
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

// SECURITY: Maps booking types to their database collections and price fields
// for server-side price verification. This prevents attackers from submitting
// manipulated prices (e.g. cost: 0) from the frontend.
const PRICE_LOOKUP = {
    darshan:      { collection: 'temples', priceField: 'estimatedCost' },
    pooja:        { collection: 'poojas',  priceField: 'cost' },
    yatra:        { collection: 'yatras',  priceField: null },       // tier-based pricing, validated below
    donation:     { collection: null,      priceField: null },       // freeform amount
    pandit:       { collection: 'pandits', priceField: 'cost' },
    custom_yatra: { collection: null,      priceField: null },       // quote-based
    mart:         { collection: 'products', priceField: 'price' },
};

/**
 * SSRF Protection: Validates that webhook URLs use HTTPS and do not point
 * to private, loopback, or cloud-metadata IP addresses.
 */
const isSafeWebhookUrl = (urlStr) => {
    try {
        const parsed = new URL(urlStr);
        // Require HTTPS protocol
        if (parsed.protocol !== 'https:') return false;

        const host = parsed.hostname.toLowerCase();
        // Block loopback & unroutable addresses
        if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0' || host === '::1') return false;
        // Block cloud metadata endpoint (AWS/GCP/Azure)
        if (host === '169.254.169.254') return false;
        // Block RFC-1918 private IPv4 ranges
        if (host.startsWith('10.') || host.startsWith('192.168.')) return false;
        const match172 = host.match(/^172\.(\d+)\./);
        if (match172 && parseInt(match172[1], 10) >= 16 && parseInt(match172[1], 10) <= 31) return false;

        return true;
    } catch {
        return false;
    }
};

/**
 * Verifies the client-submitted cost against the actual price stored in the
 * database. Returns the verified cost on success, throws on mismatch.
 */
const verifyPrice = async (type, itemId, submittedCost, tierName) => {
    if (submittedCost < 0) {
        throw new ValidationError('Cost cannot be negative');
    }

    const lookup = PRICE_LOOKUP[type];
    if (!lookup || !lookup.collection || !lookup.priceField) {
        // Types without server-side pricing (donations, custom quotes)
        return submittedCost;
    }

    const items = await db.read(lookup.collection);
    const item = Array.isArray(items) ? items.find(i => Number(i.id) === Number(itemId)) : null;

    if (!item) {
        // In production, items must exist in the database
        if (process.env.NODE_ENV === 'production') {
            throw new NotFoundError(`${type} item`);
        }
        // In development/test, allow mock or test IDs if cost is valid
        return submittedCost;
    }

    const actualPrice = Number(item[lookup.priceField]);

    // For yatras with tiered pricing, look up the specific tier cost
    if (type === 'yatra' && item.tiers && Array.isArray(item.tiers) && tierName) {
        const tier = item.tiers.find(t => t.name === tierName || t.tierName === tierName);
        if (tier) {
            const tierPrice = Number(tier.price || tier.cost);
            if (!isNaN(tierPrice) && Number(submittedCost) !== tierPrice) {
                logger.warn({ type, itemId, submitted: submittedCost, actual: tierPrice, tierName }, 'Price mismatch detected');
                throw new ValidationError(`Price mismatch for ${type}. Expected ₹${tierPrice}, received ₹${submittedCost}.`);
            }
            return tierPrice;
        }
    }

    if (!isNaN(actualPrice) && actualPrice > 0 && Number(submittedCost) !== actualPrice) {
        logger.warn({ type, itemId, submitted: submittedCost, actual: actualPrice }, 'Price mismatch detected');
        throw new ValidationError(`Price mismatch for ${type}. Expected ₹${actualPrice}, received ₹${submittedCost}.`);
    }

    return isNaN(actualPrice) ? submittedCost : actualPrice;
};

export const bookingService = {
    async createBooking({ type, itemId, itemName, cost, details, tierName, duration }, user) {
        // SECURITY: Verify the submitted price against the database
        const verifiedCost = await verifyPrice(type, itemId, cost, tierName);

        const draft = createBookingObject(type, user, itemId, itemName, verifiedCost, details, tierName, duration);
        const persisted = await bookingsRepo.insert(draft);
        const newBooking = persisted || draft;

        await activityRepo.insert({
            type: 'booking',
            message: `Booked ${itemName} (${type}) for ₹${verifiedCost}`,
            userId: user.id,
            userName: user.name,
            timestamp: new Date().toISOString()
        });

        // --- Google Sheets Integration ---
        const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
        if (webhookUrl && type === 'mart') {
            // SECURITY: SSRF protection — validate URL scheme and block private networks
            if (!isSafeWebhookUrl(webhookUrl)) {
                logger.warn({ webhookUrl }, 'Blocked unsafe webhook URL (SSRF protection)');
            } else {
                try {
                    const payload = JSON.stringify({
                        orderId: newBooking.id,
                        userId: user.id,
                        userName: user.name,
                        userEmail: user.email,
                        itemName: itemName,
                        quantity: details?.quantity || 1,
                        cost: verifiedCost,
                        status: newBooking.status,
                        timestamp: newBooking.timestamp
                    });

                    // SECURITY: Sign the webhook payload with HMAC-SHA256
                    const headers = { 'Content-Type': 'application/json' };
                    const webhookSecret = process.env.WEBHOOK_SIGNING_SECRET;
                    if (webhookSecret) {
                        headers['X-Signature'] = crypto
                            .createHmac('sha256', webhookSecret)
                            .update(payload)
                            .digest('hex');
                    }

                    fetch(webhookUrl, {
                        method: 'POST',
                        headers,
                        body: payload
                    }).catch(err => logger.error({ err: err.message }, 'Google Sheets Webhook Error'));
                } catch (err) {
                    logger.error({ err: err.message }, 'Failed to trigger Google Sheets webhook');
                }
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
