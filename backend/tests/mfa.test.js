import test from 'node:test';
import assert from 'node:assert/strict';
import { mfaService, base32Decode, base32Encode, generateHOTP } from '../services/mfaService.js';

test('MFA Engine - Base32 Encoding and Decoding', () => {
    const rawData = Buffer.from('hello world');
    const encoded = base32Encode(rawData);
    
    // Check that encoded string is uppercase letters + digits 2-7
    assert.match(encoded, /^[A-Z2-7]+$/);
    
    const decoded = base32Decode(encoded);
    assert.deepEqual(decoded, rawData, 'Decoded buffer should match initial raw buffer');
});

test('MFA Engine - Secret Generation & OTP Auth URL structure', () => {
    const email = 'user@example.com';
    const { secret, otpauthUrl } = mfaService.generateMfaSecret(email);

    assert.ok(secret, 'Secret key should be generated');
    assert.equal(secret.length, 32, 'Secret key should be 32 Base32 characters (160-bit payload)');
    
    assert.ok(otpauthUrl.includes('otpauth://totp/'), 'URL protocol should be otpauth');
    assert.ok(otpauthUrl.includes('secret=' + secret), 'URL should contain the secret key parameter');
    assert.ok(otpauthUrl.includes(encodeURIComponent(email)), 'URL should encode the user email');
});

test('MFA Engine - TOTP Verification Flow', () => {
    const { secret } = mfaService.generateMfaSecret('test@example.com');
    const secretBuffer = base32Decode(secret);

    // Compute TOTP passcode for current time step
    const counter = Math.floor(Date.now() / 1000 / 30);
    const validCode = generateHOTP(secretBuffer, counter);

    // Validate code with current time step (window = 0)
    const isCurrentValid = mfaService.verifyTotp(secret, validCode, 0);
    assert.ok(isCurrentValid, 'Current code should be valid with window = 0');

    // Compute code for next time step (future 30s)
    const nextCode = generateHOTP(secretBuffer, counter + 1);
    
    // Verify that nextCode is INVALID when window = 0
    const isNextInvalidWithoutWindow = mfaService.verifyTotp(secret, nextCode, 0);
    assert.ok(!isNextInvalidWithoutWindow, 'Future code should be invalid with window = 0');

    // Verify that nextCode is VALID when window = 1
    const isNextValidWithWindow = mfaService.verifyTotp(secret, nextCode, 1);
    assert.ok(isNextValidWithWindow, 'Future code should be valid with window = 1');

    // Verify that arbitrary/malformed codes are rejected
    assert.ok(!mfaService.verifyTotp(secret, '123456'), 'Arbitrary passcode should be rejected');
    assert.ok(!mfaService.verifyTotp(secret, 'abc123'), 'Non-numeric passcode should be rejected');
    assert.ok(!mfaService.verifyTotp(secret, ''), 'Empty passcode should be rejected');
});
