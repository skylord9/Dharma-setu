import test from 'node:test';
import assert from 'node:assert/strict';
import { authService } from '../services/authService.js';

test('Auth Service - Registration & Token Generation', async () => {
    const timestamp = Date.now();
    const testUserData = {
        name: 'Vedic Devotee',
        email: `devotee_${timestamp}@dharmasetu.org`,
        password: 'SecurePassword123!',
        phone: '+919998887770'
    };

    // 1. Register User
    const regResult = await authService.registerUser(testUserData);
    assert.ok(regResult);
    assert.ok(regResult.user);
    assert.equal(regResult.user.email, testUserData.email);
    assert.ok(regResult.token);
    assert.ok(regResult.refreshToken);

    // 2. Duplicate Registration Rejection
    await assert.rejects(
        async () => {
            await authService.registerUser(testUserData);
        },
        (err) => {
            return err.statusCode === 409 || err.message.includes('already exists') || err.message.includes('registered');
        }
    );

    // 3. Login with correct credentials
    const loginResult = await authService.loginUser({
        email: testUserData.email,
        password: testUserData.password
    });
    assert.ok(loginResult.token);
    assert.equal(loginResult.user.email, testUserData.email);

    // 4. Login with incorrect password
    await assert.rejects(
        async () => {
            await authService.loginUser({
                email: testUserData.email,
                password: 'WrongPassword999!'
            });
        },
        (err) => {
            return err.statusCode === 401 || err.message.includes('Invalid');
        }
    );

    // 5. Token Verification
    const verified = await authService.verifyToken(loginResult.token);
    assert.ok(verified);
    assert.ok(verified.user);
    assert.equal(verified.user.email, testUserData.email);
});
