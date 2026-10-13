import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { isSafeWebhookUrl } from '../utils/ssrfProtection.js';
import { aiSecurityService } from '../services/aiSecurityService.js';
import { authService } from '../services/authService.js';
import { mfaService, base32Decode, generateHOTP } from '../services/mfaService.js';
import { usersRepo, growthRepo } from '../repositories/index.js';
import { growthService } from '../services/growthService.js';
import { computeProofOfSankalpa } from '../services/proofOfSankalpaService.js';

test('Security Hardening - Comprehensive SSRF Protection Suite', () => {
    // Valid public HTTPS endpoints
    assert.equal(isSafeWebhookUrl('https://script.google.com/macros/s/xyz/exec'), true);
    assert.equal(isSafeWebhookUrl('https://api.razorpay.com/v1/payments'), true);
    assert.equal(isSafeWebhookUrl('https://hooks.slack.com/services/T00/B00/X00'), true);

    // Invalid scheme
    assert.equal(isSafeWebhookUrl('http://script.google.com/macros/s/xyz/exec'), false);
    assert.equal(isSafeWebhookUrl('ftp://example.com/file'), false);
    assert.equal(isSafeWebhookUrl('file:///etc/passwd'), false);

    // Loopback IPv4 addresses (all 127.0.0.0/8)
    assert.equal(isSafeWebhookUrl('https://127.0.0.1/webhook'), false);
    assert.equal(isSafeWebhookUrl('https://127.0.0.2/admin'), false);
    assert.equal(isSafeWebhookUrl('https://127.255.255.254/hook'), false);
    assert.equal(isSafeWebhookUrl('https://localhost/webhook'), false);
    assert.equal(isSafeWebhookUrl('https://app.localhost/webhook'), false);

    // Cloud Metadata & Link-Local (169.254.0.0/16)
    assert.equal(isSafeWebhookUrl('https://169.254.169.254/latest/meta-data/'), false);
    assert.equal(isSafeWebhookUrl('https://169.254.1.1/secret'), false);

    // RFC-1918 Private subnets
    assert.equal(isSafeWebhookUrl('https://10.0.0.1/internal'), false);
    assert.equal(isSafeWebhookUrl('https://10.255.255.255/internal'), false);
    assert.equal(isSafeWebhookUrl('https://172.16.0.1/status'), false);
    assert.equal(isSafeWebhookUrl('https://172.31.255.255/status'), false);
    assert.equal(isSafeWebhookUrl('https://192.168.1.1/router'), false);
    assert.equal(isSafeWebhookUrl('https://192.168.0.254/service'), false);

    // Carrier-Grade NAT (100.64.0.0/10)
    assert.equal(isSafeWebhookUrl('https://100.64.0.1/cgnat'), false);
    assert.equal(isSafeWebhookUrl('https://100.127.255.255/cgnat'), false);

    // Non-routable / broadcast
    assert.equal(isSafeWebhookUrl('https://0.0.0.0/'), false);
    assert.equal(isSafeWebhookUrl('https://255.255.255.255/'), false);

    // Non-standard ports (enforce standard HTTPS 443)
    assert.equal(isSafeWebhookUrl('https://example.com:8080/webhook'), false);
    assert.equal(isSafeWebhookUrl('https://example.com:22/ssh'), false);

    // Internal and local hostnames
    assert.equal(isSafeWebhookUrl('https://database.local/query'), false);
    assert.equal(isSafeWebhookUrl('https://service.internal/api'), false);
    assert.equal(isSafeWebhookUrl('https://printer.lan/status'), false);

    // IPv6 Loopback and Unique Local
    assert.equal(isSafeWebhookUrl('https://[::1]/admin'), false);
    assert.equal(isSafeWebhookUrl('https://[fe80::1]/service'), false);
});

test('Security Hardening - Indian PAN Card & PII Redaction', () => {
    const textWithPan = 'Devotee PAN number is ABCDE1234F for ritual booking';
    const redacted = aiSecurityService.redactPii(textWithPan);
    assert.ok(!redacted.includes('ABCDE1234F'), 'Raw PAN card number must not appear in redacted output');
    assert.ok(redacted.includes('[REDACTED PAN]'), 'Should contain [REDACTED PAN] placeholder');

    const multiPii = 'Contact 9876543210 or pan BKZPM9876Q or email devotee@temple.org';
    const multiRedacted = aiSecurityService.redactPii(multiPii);
    assert.ok(multiRedacted.includes('[REDACTED PAN]'));
    assert.ok(multiRedacted.includes('[REDACTED PHONE]'));
    assert.ok(multiRedacted.includes('[REDACTED EMAIL]'));
});

test('Security Hardening - Two-Factor Authentication (MFA) Lifecycle Verification', async () => {
    const uniqueEmail = `mfa_user_${Date.now()}@dharmasetu.org`;
    const password = 'StrongPassword!2026';
    const hashedPassword = await bcrypt.hash(password, 12);

    // 1. Insert user with MFA enabled
    const user = await usersRepo.insert({
        name: 'MFA Sadhaka',
        email: uniqueEmail,
        password: hashedPassword,
        role: 'user',
    });

    const { secret } = mfaService.generateMfaSecret(uniqueEmail);

    // Enable MFA
    await usersRepo.update(user.id, {
        mfaEnabled: true,
        mfaSecret: secret,
    });

    // 2. Login should require MFA and return tempToken
    const loginResult = await authService.loginUser({
        email: uniqueEmail,
        password,
    });

    assert.equal(loginResult.mfaRequired, true, 'User with MFA enabled must require MFA verification');
    assert.ok(loginResult.tempToken, 'Temporary token must be returned');

    // 3. Verifying with invalid code must fail
    await assert.rejects(
        () => authService.verifyMfaLogin({ tempToken: loginResult.tempToken, code: '000000' }),
        (err) => err.name === 'AuthenticationError'
    );

    // 4. Verifying with valid TOTP code must succeed
    const secretBuffer = base32Decode(secret);
    const counter = Math.floor(Date.now() / 1000 / 30);
    const validCode = generateHOTP(secretBuffer, counter);

    const verified = await authService.verifyMfaLogin({
        tempToken: loginResult.tempToken,
        code: validCode,
    });

    assert.ok(verified.token, 'Access token must be returned on successful MFA verification');
    assert.ok(verified.refreshToken, 'Refresh token must be returned');
    assert.equal(verified.user.email, uniqueEmail);
});

test('Security Hardening - Haversine Distance & Proof-of-Sankalpa Robustness', () => {
    // Normal coordinates within Garbhagriha
    const validResult = computeProofOfSankalpa({
        bookingId: 'BK-101',
        devoteeName: 'Ramanuja',
        gotra: 'Kashyapa',
        templeId: '1',
        templeCoords: { lat: 13.6833, lng: 79.3472 },
        scheduledStart: new Date(Date.now() - 60000).toISOString(),
        scheduledEnd: new Date(Date.now() + 60000).toISOString(),
        actualCoords: { lat: 13.6833, lng: 79.3472 },
        actualTime: new Date().toISOString(),
    });

    assert.equal(validResult.spatialMatch.isValidGarbhagriha, true);
    assert.equal(validResult.isVerified, true);
    assert.ok(!isNaN(validResult.trustScore));

    // Edge case: Null coordinates do not produce NaN or unhandled exceptions
    const nullCoordsResult = computeProofOfSankalpa({
        bookingId: 'BK-102',
        devoteeName: 'Shankara',
        gotra: 'Atri',
        templeId: '2',
        templeCoords: { lat: 13.6833, lng: 79.3472 },
        scheduledStart: new Date().toISOString(),
        scheduledEnd: new Date().toISOString(),
        actualCoords: { lat: null, lng: null },
    });

    assert.equal(nullCoordsResult.spatialMatch.isValidGarbhagriha, false);
    assert.ok(!isNaN(nullCoordsResult.trustScore));
    assert.ok(Number.isFinite(nullCoordsResult.trustScore));
});

test('Security Hardening - Growth Service Repository Integration', async () => {
    const testUserId = Math.floor(Math.random() * 500000) + 400000;
    const testUser = { id: testUserId, role: 'user' };

    // Get growth
    const growth = await growthService.getGrowth(testUserId, testUser);
    assert.ok(growth);
    assert.equal(growth.userId, testUserId);

    // Verify stored in growthRepo
    const repoRecord = await growthRepo.findByUserId(testUserId);
    assert.ok(repoRecord);
    assert.equal(repoRecord.userId, testUserId);
});
