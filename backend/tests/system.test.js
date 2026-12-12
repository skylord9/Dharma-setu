import test from 'node:test';
import assert from 'node:assert/strict';

import db from '../db.js';
import { bookingService } from '../services/bookingService.js';
import { sankalpaService } from '../services/sankalpaService.js';
import { templeService } from '../services/templeService.js';
import { bookingsRepo, sankalpasRepo, templesRepo, usersRepo } from '../repositories/index.js';

test('Backend Repositories - User & Temple Reads', async () => {
    const allUsers = await usersRepo.listAll();
    assert.ok(Array.isArray(allUsers));

    const temples = await templeService.getTemples({ limit: 5 });
    assert.ok(Array.isArray(temples));
});

test('Backend Services - Booking Lifecycle (Create, List, Reschedule, Cancel)', async () => {
    const mockUser = {
        id: 8888,
        name: 'Test Devotee',
        email: 'testdevotee@dharmasetu.org',
        role: 'user'
    };

    const bookingInput = {
        type: 'darshan',
        itemId: 101,
        itemName: 'Kashi Vishwanath VIP Darshan',
        cost: 500,
        details: { timeSlot: '07:00 AM' },
        tierName: 'VIP',
        duration: 45
    };

    // 1. Create booking
    const booking = await bookingService.createBooking(bookingInput, mockUser);
    assert.ok(booking);
    assert.equal(booking.type, 'darshan');
    assert.equal(booking.userId, mockUser.id);
    assert.equal(booking.status, 'confirmed');

    // 2. Fetch user bookings
    const userBookings = await bookingService.getUserBookings(mockUser.id, mockUser);
    assert.ok(Array.isArray(userBookings));
    assert.ok(userBookings.some(b => Number(b.id) === Number(booking.id)));

    // 3. Reschedule booking
    const rescheduled = await bookingService.rescheduleBooking(booking.id, mockUser, {
        bookingDate: '2026-10-15T00:00:00.000Z',
        timeSlot: '08:00 AM'
    });
    assert.equal(rescheduled.status, 'confirmed');
    assert.equal(rescheduled.timeSlot, '08:00 AM');

    // 4. Cancel booking
    const cancelled = await bookingService.cancelBooking(booking.id, mockUser, 'Schedule conflict');
    assert.equal(cancelled.status, 'cancelled');
    assert.equal(cancelled.cancelReason, 'Schedule conflict');
});

test('Backend Services - Sankalpa Lifecycle (Create, Query, Status Update)', async (t) => {
    const seva = await db.insert('remote_sevas', { id: Date.now(), name: 'Test seva', panditIds: [5] });
    t.after(() => db.delete('remote_sevas', seva.id));
    const mockUser = {
        id: 7777,
        name: 'Sankalpa Devotee',
        email: 'sankalpa@dharmasetu.org',
        role: 'user'
    };

    const sankalpaInput = {
        sevaId: Number(seva.id),
        devoteeName: 'Anand Kumar',
        gotra: 'Bharadwaja',
        rashi: 'Karka',
        nakshatra: 'Pushya',
        address: 'Varanasi Sanctum Ward',
        pincode: '221001',
        phone: '+919876543210',
        date: '2026-08-10',
        panditId: 5
    };

    await assert.rejects(
        sankalpaService.createSankalpa({ ...sankalpaInput, panditId: 6 }, mockUser),
        /not assigned/
    );

    // 1. Create Sankalpa
    const created = await sankalpaService.createSankalpa(sankalpaInput, mockUser);
    assert.ok(created);
    assert.equal(created.devoteeName, 'Anand Kumar');
    assert.equal(created.status, 'Pending');

    // 2. Update status with Proof Video
    const updated = await sankalpaService.updateStatus(created.id, {
        status: 'Completed',
        proofVideoUrl: 'https://cdn.dharmasetu.org/proofs/sk-proof-1.mp4',
        panditNotes: 'Ritual chanted successfully at 06:15 AM'
    });
    assert.equal(updated.status, 'Completed');
    assert.equal(updated.proofVideoUrl, 'https://cdn.dharmasetu.org/proofs/sk-proof-1.mp4');
});
