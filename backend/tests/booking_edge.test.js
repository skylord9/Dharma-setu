import test from 'node:test';
import assert from 'node:assert/strict';
import { bookingService } from '../services/bookingService.js';

test('Booking Service - Double Cancellation & Edge Case Protection', async () => {
    const ownerUser = { id: 7001, name: 'Booking Owner', email: 'owner@dharmasetu.org', role: 'user' };
    const strangerUser = { id: 7002, name: 'Stranger User', email: 'stranger@dharmasetu.org', role: 'user' };
    const adminUser = { id: 9999, name: 'Admin', email: 'admin@dharmasetu.org', role: 'admin' };

    const bookingData = {
        type: 'pooja',
        itemId: 202,
        itemName: 'Maha Rudrabhishekam',
        cost: 1500,
        details: { gotra: 'Kashyapa' },
        tierName: 'Gold',
        duration: 60
    };

    // 1. Create booking
    const booking = await bookingService.createBooking(bookingData, ownerUser);
    assert.ok(booking);

    // 2. Stranger tries to view user's bookings -> AuthorizationError
    await assert.rejects(
        async () => {
            await bookingService.getUserBookings(ownerUser.id, strangerUser);
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );

    // 3. Admin views user's bookings -> Succeeds
    const adminFetch = await bookingService.getUserBookings(ownerUser.id, adminUser);
    assert.ok(Array.isArray(adminFetch));

    // 4. Stranger tries to cancel user's booking -> AuthorizationError
    await assert.rejects(
        async () => {
            await bookingService.cancelBooking(booking.id, strangerUser, 'Hijack attempt');
        },
        (err) => err.name === 'AuthorizationError' || err.statusCode === 403
    );

    // 5. Owner cancels booking -> Succeeds
    const cancelled = await bookingService.cancelBooking(booking.id, ownerUser, 'Plan changed');
    assert.equal(cancelled.status, 'cancelled');

    // 6. Owner attempts double cancellation -> ValidationError
    await assert.rejects(
        async () => {
            await bookingService.cancelBooking(booking.id, ownerUser, 'Cancel again');
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // 7. Owner attempts to reschedule cancelled booking -> ValidationError
    await assert.rejects(
        async () => {
            await bookingService.rescheduleBooking(booking.id, ownerUser, { bookingDate: '2026-12-01' });
        },
        (err) => err.name === 'ValidationError' || err.statusCode === 400
    );

    // 8. Non-existent booking operations -> NotFoundError
    await assert.rejects(
        async () => {
            await bookingService.cancelBooking(999999, ownerUser, 'Reason');
        },
        (err) => err.name === 'NotFoundError' || err.statusCode === 404
    );

    await assert.rejects(
        async () => {
            await bookingService.rescheduleBooking(999999, ownerUser, { bookingDate: '2026-12-01' });
        },
        (err) => err.name === 'NotFoundError' || err.statusCode === 404
    );
});
