import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeFields } from '../middleware/sanitize.js';

test('Security Assertions - Input Sanitization & XSS Filtering', () => {
    // Test XSS payload stripping using sanitizeFields middleware
    const unsafeInput = {
        name: '<script>alert("XSS")</script> Devotee',
        bio: 'Devoted to <img src="x" onerror="alert(1)"> Shiva',
        address: '123 Sanctum St, <iframe src="javascript:alert(1)"></iframe> Varanasi'
    };

    const mockReq = {
        body: { ...unsafeInput },
        query: {},
        params: {}
    };

    let nextCalled = false;
    const middleware = sanitizeFields(['name', 'bio', 'address']);
    middleware(mockReq, {}, () => { nextCalled = true; });

    assert.ok(nextCalled, 'Sanitize middleware should call next()');
    assert.ok(!mockReq.body.name.includes('<script>'), 'Script tag should be stripped');
    assert.ok(!mockReq.body.bio.includes('onerror='), 'Onerror handler should be stripped');
    assert.ok(!mockReq.body.address.includes('<iframe'), 'Iframe should be stripped');
});

test('Security Assertions - Role-Based Access Control Middleware', async () => {
    const { authorize } = await import('../middleware/auth.js');
    const adminAuthorize = authorize('admin');

    // Case 1: User with 'user' role attempting admin access
    const userReq = { user: { id: 1, role: 'user' } };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; }
    };

    adminAuthorize(userReq, mockRes, () => {});
    assert.equal(mockRes.statusCode, 403, 'Regular user should receive 403 status on admin route');

    // Case 2: User with 'admin' role attempting admin access
    const adminReq = { user: { id: 2, role: 'admin' } };
    let adminNextCalled = false;
    adminAuthorize(adminReq, {}, () => { adminNextCalled = true; });

    assert.ok(adminNextCalled, 'Admin user should be granted access');
});
