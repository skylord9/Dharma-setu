import db from '../db.js';

const NUMERIC = (v) => (v === null || v === undefined ? v : Number(v));

const sanitizeBooking = (booking) => {
    if (!booking) return null;
    return {
        id: NUMERIC(booking.id),
        userId: NUMERIC(booking.userId),
        userName: booking.userName,
        userEmail: booking.userEmail,
        type: booking.type,
        itemId: NUMERIC(booking.itemId),
        itemName: booking.itemName,
        cost: NUMERIC(booking.cost),
        bookingDate: booking.bookingDate,
        timeSlot: booking.timeSlot,
        details: booking.details,
        tierName: booking.tierName,
        duration: NUMERIC(booking.duration),
        status: booking.status,
        cancelledAt: booking.cancelledAt,
        cancelReason: booking.cancelReason,
        rescheduledAt: booking.rescheduledAt,
        timestamp: booking.timestamp,
    };
};

export const bookingsRepo = {
    async insert(booking) {
        const inserted = await db.insert('bookings', { ...booking });
        return sanitizeBooking(inserted);
    },

    async listByUserId(userId) {
        const id = Number(userId);
        const all = await db.read('bookings');
        return all
            .filter((b) => Number(b.userId) === id)
            .map(sanitizeBooking)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },

    async listAll() {
        const all = await db.read('bookings');
        return all.map(sanitizeBooking);
    },

    async findById(id) {
        const numericId = Number(id);
        if (!Number.isFinite(numericId)) return null;
        const booking = await db.findOne('bookings', (b) => Number(b.id) === numericId);
        return sanitizeBooking(booking);
    },

    async updateStatus(id, updates) {
        const updated = await db.update('bookings', id, updates);
        return sanitizeBooking(updated);
    },
};
