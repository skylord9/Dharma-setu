import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { authService, isTokenRevoked } from '../services/authService.js';
import { bookingService } from '../services/bookingService.js';
import { paymentService } from '../services/paymentService.js';
import { usersRepo } from '../repositories/index.js';

test('Security Fixes - Password Reset Single-Use & User Enumeration Protection', async () => {
    // 1. Non-existent email returns generic message (no user enumeration)
    const nonExistent = await authService.requestPasswordReset('nobody-123456@dharmasetu.org');
    assert.ok(nonExistent.message.includes('password reset link has been sent'));
    assert.equal(nonExistent._devToken, undefined);

    // 2. Existing user gets token
    const testUser = await usersRepo.findByEmail('devotee@dharmasetu.org') || await usersRepo.insert({
        name: 'Reset Test Devotee',
        email: 'reset_devotee@dharmasetu.org',
        password: '$2a$12$eX4mp13h45h........................',
        role: 'user',
    });

    const resetReq = await authService.requestPasswordReset(testUser.email);
    assert.ok(resetReq._devToken, 'Development token should be returned in non-prod');

    // 3. Reset password with short password fails
    await assert.rejects(
        () => authService.resetPassword(resetReq._devToken, 'short'),
        (err) => err.name === 'ValidationError'
    );

    // 4. Reset password with valid token succeeds
    const resetSuccess = await authService.resetPassword(resetReq._devToken, 'StrongP@ssw0rd2026!');
    assert.ok(resetSuccess.message.includes('successfully'));

    // 5. Reusing the SAME token fails immediately (single-use)
    await assert.rejects(
        () => authService.resetPassword(resetReq._devToken, 'AnotherP@ss2026!'),
        (err) => err.name === 'AuthenticationError'
    );
});

test('Security Fixes - Refresh Token Rotation & Replay Attack Prevention', async () => {
    let user = await usersRepo.findByEmail('devotee@dharmasetu.org');
    if (!user) {
        user = await usersRepo.insert({
            name: 'Rotation Devotee',
            email: 'rotation_devotee@dharmasetu.org',
            password: 'hashed_pw_test',
            role: 'user',
        });
    }
    const refreshSecret = process.env.JWT_REFRESH_SECRET || 'your_jwt_refresh_secret_here';
    const initialRefresh = jwt.sign(
        { id: user.id, email: user.email, role: user.role, jti: crypto.randomUUID() },
        refreshSecret,
        { algorithm: 'HS256', expiresIn: '7d' }
    );

    // 1. First refresh succeeds and rotates tokens
    const { token, refreshToken: newRefreshToken } = await authService.refreshToken(initialRefresh);
    assert.ok(token);
    assert.ok(newRefreshToken);
    assert.notEqual(newRefreshToken, initialRefresh, 'Refresh token must be rotated to a new token');

    // 2. Replaying the OLD refresh token is blocked (replay attack prevention)
    await assert.rejects(
        () => authService.refreshToken(initialRefresh),
        (err) => err.name === 'AuthenticationError' && err.message.includes('revoked')
    );
});

test('Security Fixes - Token Revocation on Logout', async () => {
    const user = { id: 7771, email: 'logout_test@dharmasetu.org', role: 'user' };
    const jti = crypto.randomUUID();
    const secret = process.env.JWT_SECRET || 'your_jwt_secret_here';
    const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, jti },
        secret,
        { algorithm: 'HS256', expiresIn: '15m' }
    );

    assert.equal(isTokenRevoked(jti), false);

    // Call logout
    await authService.logout(token);

    // Token must now be marked as revoked
    assert.equal(isTokenRevoked(jti), true);
});

test('Security Fixes - Server-Side Price Tampering Prevention', async () => {
    const user = { id: 5551, name: 'Attacker', email: 'tamper@test.org', role: 'user' };

    // Attacker tries to book a ₹5000 pooja for ₹0
    // Item 1 in poojas costs > 0
    await assert.rejects(
        () => bookingService.createBooking({
            type: 'pooja',
            itemId: 1,
            itemName: 'Maha Rudrabhishekam',
            cost: 0, // Tampered cost
            details: {}
        }, user),
        (err) => err.name === 'ValidationError' && err.message.includes('Price mismatch')
    );
});

test('Security Fixes - Payment Service Cryptographic Verification', async () => {
    const user = { id: 3331, name: 'Pay Devotee', email: 'pay@test.org', role: 'user' };

    // 1. Order creation verifies amount server-side
    const order = await paymentService.createOrder({
        type: 'pooja',
        itemId: 1
    }, user);

    assert.ok(order.orderId);
    assert.ok(order.amount > 0);

    // 2. Forged signature is rejected
    await assert.rejects(
        () => paymentService.verifyPayment({
            orderId: order.orderId,
            paymentId: 'pay_fake_123',
            signature: 'forged_signature_hash_value_that_does_not_match'
        }),
        (err) => err.name === 'ValidationError' && err.message.includes('Invalid payment signature')
    );

    // 3. Genuine HMAC-SHA256 signature is accepted
    const secret = process.env.PAYMENT_SECRET_KEY || process.env.JWT_SECRET || 'fallback_payment_secret';
    const validPaymentId = 'pay_real_987654';
    const validSignature = crypto
        .createHmac('sha256', secret)
        .update(`${order.orderId}|${validPaymentId}`)
        .digest('hex');

    const verified = await paymentService.verifyPayment({
        orderId: order.orderId,
        paymentId: validPaymentId,
        signature: validSignature
    });

    assert.equal(verified.success, true);
    assert.equal(verified.status, 'paid');
});
