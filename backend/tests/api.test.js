import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../index.js';

let server;
let baseUrl;

test.before(async () => {
    await new Promise((resolve) => {
        // Spin up on an ephemeral port for isolated HTTP test execution
        server = http.createServer(app).listen(0, '127.0.0.1', () => {
            const addr = server.address();
            baseUrl = `http://127.0.0.1:${addr.port}`;
            resolve();
        });
    });
});

test.after(async () => {
    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

test('HTTP API - /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'healthy');
    assert.ok(data.version);
});

test('HTTP API - /api/ready', async () => {
    const res = await fetch(`${baseUrl}/api/ready`);
    assert.ok(res.status === 200 || res.status === 503);
    const data = await res.json();
    assert.ok(data.status);
});

test('HTTP API - /api/temples', async () => {
    const res = await fetch(`${baseUrl}/api/temples`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/poojas', async () => {
    const res = await fetch(`${baseUrl}/api/poojas`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/yatras', async () => {
    const res = await fetch(`${baseUrl}/api/yatras`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/books', async () => {
    const res = await fetch(`${baseUrl}/api/books`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/chats/satsang/rooms', async () => {
    const res = await fetch(`${baseUrl}/api/chats/satsang/rooms`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/posts', async () => {
    const res = await fetch(`${baseUrl}/api/posts`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
});

test('HTTP API - /api/docs (Documentation Catalog & Spec Fetch)', async () => {
    const res = await fetch(`${baseUrl}/api/docs`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data));
    assert.ok(json.data.length >= 20);

    // Fetch individual spec
    const specRes = await fetch(`${baseUrl}/api/docs/01_VISION_DOCUMENT`);
    assert.equal(specRes.status, 200);
    const specJson = await specRes.json();
    assert.equal(specJson.success, true);
    assert.ok(specJson.data.content.includes('Dharma Setu'));
});

test('HTTP API - Unauthenticated Access Protection (401)', async () => {
    // Protected GET endpoint rejects missing token with 401
    const verifyRes = await fetch(`${baseUrl}/api/auth/verify`);
    assert.equal(verifyRes.status, 401);

    // Protected POST endpoint with invalid token rejects with 401
    const bookingRes = await fetch(`${baseUrl}/api/bookings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer invalid_mock_token'
        },
        body: JSON.stringify({ type: 'darshan', itemId: 1, itemName: 'Test', cost: 100 })
    });
    assert.equal(bookingRes.status, 401);

    // Protected Admin endpoint rejects missing token with 401
    const adminRes = await fetch(`${baseUrl}/api/admin/stats`);
    assert.equal(adminRes.status, 401);
});

test('HTTP API - Non-existent Endpoint (404)', async () => {
    const res = await fetch(`${baseUrl}/api/unknown_route_xyz`);
    assert.equal(res.status, 404);
    const json = await res.json();
    assert.equal(json.success, false);
});
