import test from 'node:test';
import assert from 'node:assert/strict';
import {
    ROLE_HIERARCHY,
    EXPANDED_PERMISSIONS,
    hasMinimumRole,
    checkPermission,
    requirePermission,
    requireOwnerOrRole,
    abacPolicies,
} from '../services/authorizationService.js';

// ─── Role Hierarchy ──────────────────────────────────────────

test('Authorization - Role Hierarchy Levels', () => {
    assert.equal(ROLE_HIERARCHY.guest, 0);
    assert.equal(ROLE_HIERARCHY.user, 1);
    assert.equal(ROLE_HIERARCHY.pandit, 2);
    assert.equal(ROLE_HIERARCHY.admin, 3);
});

test('Authorization - hasMinimumRole checks', () => {
    // Admin can access everything
    assert.ok(hasMinimumRole('admin', 'admin'));
    assert.ok(hasMinimumRole('admin', 'pandit'));
    assert.ok(hasMinimumRole('admin', 'user'));
    assert.ok(hasMinimumRole('admin', 'guest'));

    // Pandit inherits user and guest but not admin
    assert.ok(hasMinimumRole('pandit', 'pandit'));
    assert.ok(hasMinimumRole('pandit', 'user'));
    assert.ok(hasMinimumRole('pandit', 'guest'));
    assert.ok(!hasMinimumRole('pandit', 'admin'));

    // User inherits guest but not pandit/admin
    assert.ok(hasMinimumRole('user', 'user'));
    assert.ok(hasMinimumRole('user', 'guest'));
    assert.ok(!hasMinimumRole('user', 'pandit'));
    assert.ok(!hasMinimumRole('user', 'admin'));

    // Guest is lowest
    assert.ok(hasMinimumRole('guest', 'guest'));
    assert.ok(!hasMinimumRole('guest', 'user'));
});

// ─── RBAC Permissions Matrix ─────────────────────────────────

test('Authorization - RBAC: Guest permissions (read-only public)', () => {
    assert.ok(checkPermission('guest', 'temples', 'read'));
    assert.ok(checkPermission('guest', 'poojas', 'read'));
    assert.ok(checkPermission('guest', 'posts', 'read'));

    // Guest CANNOT create or mutate
    assert.ok(!checkPermission('guest', 'bookings', 'create'));
    assert.ok(!checkPermission('guest', 'posts', 'create'));
    assert.ok(!checkPermission('guest', 'ai', 'generate'));
});

test('Authorization - RBAC: User permissions (authenticated devotee)', () => {
    assert.ok(checkPermission('user', 'bookings', 'create'));
    assert.ok(checkPermission('user', 'bookings', 'cancel'));
    assert.ok(checkPermission('user', 'posts', 'create'));
    assert.ok(checkPermission('user', 'ai', 'generate'));
    assert.ok(checkPermission('user', 'ai', 'stream'));
    assert.ok(checkPermission('user', 'sankalpas', 'create'));

    // User inherits guest reads
    assert.ok(checkPermission('user', 'temples', 'read'));

    // User CANNOT access admin/pandit-only
    assert.ok(!checkPermission('user', 'sankalpas', 'readAll'));
    assert.ok(!checkPermission('user', 'users', 'readAll'));
    assert.ok(!checkPermission('user', 'temples', 'verify'));
});

test('Authorization - RBAC: Pandit permissions (inherits user)', () => {
    assert.ok(checkPermission('pandit', 'sankalpas', 'readAll'));
    assert.ok(checkPermission('pandit', 'sankalpas', 'updateStatus'));

    // Pandit inherits user's bookings:create
    assert.ok(checkPermission('pandit', 'bookings', 'create'));

    // Pandit CANNOT access admin-only
    assert.ok(!checkPermission('pandit', 'temples', 'verify'));
    assert.ok(!checkPermission('pandit', 'users', 'deleteAny'));
    assert.ok(!checkPermission('pandit', 'admin', 'dashboard'));
});

test('Authorization - RBAC: Admin permissions (full access)', () => {
    assert.ok(checkPermission('admin', 'temples', 'verify'));
    assert.ok(checkPermission('admin', 'users', 'readAll'));
    assert.ok(checkPermission('admin', 'users', 'deleteAny'));
    assert.ok(checkPermission('admin', 'admin', 'dashboard'));
    assert.ok(checkPermission('admin', 'admin', 'featureFlags'));

    // Admin inherits everything below
    assert.ok(checkPermission('admin', 'bookings', 'create'));
    assert.ok(checkPermission('admin', 'temples', 'read'));
    assert.ok(checkPermission('admin', 'sankalpas', 'updateStatus'));
});

test('Authorization - RBAC: Unknown role defaults to no access', () => {
    assert.ok(!checkPermission('hacker', 'temples', 'read'));
    assert.ok(!checkPermission('', 'bookings', 'create'));
});

// ─── ABAC Policies ───────────────────────────────────────────

test('Authorization - ABAC: Ownership check', () => {
    const req = { user: { id: 42 } };
    assert.ok(abacPolicies.isOwner(req, 42));
    assert.ok(abacPolicies.isOwner(req, '42')); // string coercion
    assert.ok(!abacPolicies.isOwner(req, 99));
    assert.ok(!abacPolicies.isOwner({ user: {} }, 42));
    assert.ok(!abacPolicies.isOwner({}, 42));
});

test('Authorization - ABAC: Account active check', () => {
    assert.ok(abacPolicies.isAccountActive({ user: { status: 'active' } }));
    assert.ok(!abacPolicies.isAccountActive({ user: { status: 'suspended' } }));
    assert.ok(!abacPolicies.isAccountActive({ user: { status: 'banned' } }));
    // Default true when no status field
    assert.ok(abacPolicies.isAccountActive({ user: {} }));
});

// ─── Middleware: requirePermission ───────────────────────────

test('Authorization - requirePermission middleware grants on valid permission', () => {
    const middleware = requirePermission('bookings', 'create');
    const req = { user: { id: 1, role: 'user' } };
    let nextCalled = false;

    middleware(req, {}, () => { nextCalled = true; });
    assert.ok(nextCalled, 'next() should be called for authorized user');
});

test('Authorization - requirePermission middleware blocks on missing permission', () => {
    const middleware = requirePermission('admin', 'dashboard');
    const req = { user: { id: 1, role: 'user' } };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
    };

    middleware(req, mockRes, () => {});
    assert.equal(mockRes.statusCode, 403, 'Should return 403 for unauthorized user');
});

test('Authorization - requirePermission blocks suspended accounts', () => {
    const middleware = requirePermission('bookings', 'create');
    const req = { user: { id: 1, role: 'user', status: 'suspended' } };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
    };

    middleware(req, mockRes, () => {});
    assert.equal(mockRes.statusCode, 403, 'Suspended accounts should be blocked');
});

// ─── Middleware: requireOwnerOrRole ──────────────────────────

test('Authorization - requireOwnerOrRole grants owner access', () => {
    const middleware = requireOwnerOrRole('userId', 'admin');
    const req = { user: { id: 5, role: 'user' }, params: { userId: '5' } };
    let nextCalled = false;

    middleware(req, {}, () => { nextCalled = true; });
    assert.ok(nextCalled, 'Owner should be granted access');
});

test('Authorization - requireOwnerOrRole grants higher role access', () => {
    const middleware = requireOwnerOrRole('userId', 'admin');
    const req = { user: { id: 99, role: 'admin' }, params: { userId: '5' } };
    let nextCalled = false;

    middleware(req, {}, () => { nextCalled = true; });
    assert.ok(nextCalled, 'Admin should access any user resource');
});

test('Authorization - requireOwnerOrRole blocks non-owner without role', () => {
    const middleware = requireOwnerOrRole('userId', 'admin');
    const req = { user: { id: 10, role: 'user' }, params: { userId: '5' } };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
    };

    middleware(req, mockRes, () => {});
    assert.equal(mockRes.statusCode, 403, 'Non-owner user should be blocked');
});

// ─── Backward Compatibility: authorize() ────────────────────

test('Authorization - authorize() backward compatibility with hierarchy', async () => {
    const { authorize } = await import('../routes/middleware/auth.js');

    // Admin should pass authorize(['pandit'])
    const panditAuth = authorize(['pandit']);
    const adminReq = { user: { id: 1, role: 'admin' } };
    let nextCalled = false;
    panditAuth(adminReq, {}, () => { nextCalled = true; });
    assert.ok(nextCalled, 'Admin should pass pandit-level authorize() via hierarchy');

    // User should fail authorize(['pandit'])
    const userReq = { user: { id: 2, role: 'user' } };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; },
    };
    panditAuth(userReq, mockRes, () => {});
    assert.equal(mockRes.statusCode, 403, 'User should fail pandit-level authorize()');
});
