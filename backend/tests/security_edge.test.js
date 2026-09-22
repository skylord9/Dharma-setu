import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { authenticate, authorize } from '../routes/middleware/auth.js';
import { authService } from '../services/authService.js';
import { usersRepo } from '../repositories/index.js';

test('Security Edge Cases - Token Tampering & Verification', async () => {
    // 1. Invalid token verification
    await assert.rejects(
        async () => {
            await authService.verifyToken('invalid.tampered.token');
        },
        (err) => err.name === 'JsonWebTokenError' || err.name === 'AuthenticationError' || err.statusCode === 401
    );

    // 2. Expired token verification
    const secret = process.env.JWT_SECRET || 'your_jwt_secret_here';
    const expiredToken = jwt.sign({ id: 1, email: 'test@example.com', role: 'user' }, secret, { expiresIn: '-1s' });

    await assert.rejects(
        async () => {
            await authService.verifyToken(expiredToken);
        },
        (err) => err.name === 'TokenExpiredError' || err.name === 'AuthenticationError' || err.statusCode === 401
    );
});

test('Security Edge Cases - Middleware Auth Enforcement', () => {
    const mockRes = () => {
        const res = {
            statusCode: 200,
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };
        return res;
    };

    // Missing auth header
    const reqNoHeader = { headers: {} };
    const resNoHeader = mockRes();
    authenticate(reqNoHeader, resNoHeader, () => {});
    assert.equal(resNoHeader.statusCode, 401);

    // Invalid bearer token format
    const reqBadToken = { headers: { authorization: 'Bearer bad_token_string' } };
    const resBadToken = mockRes();
    authenticate(reqBadToken, resBadToken, () => {});
    assert.equal(resBadToken.statusCode, 401);
});

test('Security Edge Cases - Role-Based Access Control (RBAC) Escalation Prevention', () => {
    const mockRes = () => {
        const res = {
            statusCode: 200,
            status(code) { this.statusCode = code; return this; },
            json(data) { this.body = data; return this; }
        };
        return res;
    };

    const adminOnlyMiddleware = authorize(['admin']);
    const panditOrAdminMiddleware = authorize(['pandit', 'admin']);

    // Regular user attempting admin route -> 403
    const userReq = { user: { id: 100, role: 'user' } };
    const userRes = mockRes();
    adminOnlyMiddleware(userReq, userRes, () => {});
    assert.equal(userRes.statusCode, 403);

    // Regular user attempting pandit/admin route -> 403
    const userRes2 = mockRes();
    panditOrAdminMiddleware(userReq, userRes2, () => {});
    assert.equal(userRes2.statusCode, 403);

    // Pandit user attempting pandit/admin route -> Granted (next called)
    const panditReq = { user: { id: 200, role: 'pandit' } };
    let panditNextCalled = false;
    panditOrAdminMiddleware(panditReq, {}, () => { panditNextCalled = true; });
    assert.ok(panditNextCalled);

    // Admin user attempting admin route -> Granted (next called)
    const adminReq = { user: { id: 300, role: 'admin' } };
    let adminNextCalled = false;
    adminOnlyMiddleware(adminReq, {}, () => { adminNextCalled = true; });
    assert.ok(adminNextCalled);
});

test('Security Edge Cases - Password Hash Leakage Prevention', async () => {
    const timestamp = Date.now();
    const email = `security_check_${timestamp}@dharmasetu.org`;
    const password = 'StrictPassword123!';

    // Register
    const regResult = await authService.registerUser({ name: 'Security Check', email, password });
    assert.ok(regResult.user);
    assert.equal(regResult.user.password, undefined);
    assert.equal(regResult.user.passwordHash, undefined);

    // Login
    const loginResult = await authService.loginUser({ email, password });
    assert.ok(loginResult.user);
    assert.equal(loginResult.user.password, undefined);
    assert.equal(loginResult.user.passwordHash, undefined);

    // Verify token
    const verifyResult = await authService.verifyToken(loginResult.token);
    assert.ok(verifyResult.user);
    assert.equal(verifyResult.user.password, undefined);
    assert.equal(verifyResult.user.passwordHash, undefined);
});
