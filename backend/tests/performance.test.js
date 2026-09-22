import test from 'node:test';
import assert from 'node:assert/strict';

import { apiCache } from '../services/cacheService.js';
import { cdnCacheHeaders, noCacheHeaders } from '../middleware/cdnHeaders.js';
import { templeService } from '../services/templeService.js';

test('Performance - In-Memory API Cache & Hit Ratio Tracking', async () => {
    apiCache.clear();

    let fetchCount = 0;
    const fetcher = async () => {
        fetchCount++;
        return [{ id: 101, name: 'Varanasi Sanctum' }];
    };

    // First Call — Cache Miss
    const res1 = await apiCache.getOrFetch('test-key', fetcher, 60);
    assert.equal(fetchCount, 1);
    assert.equal(res1[0].name, 'Varanasi Sanctum');

    // Second Call — Cache Hit
    const res2 = await apiCache.getOrFetch('test-key', fetcher, 60);
    assert.equal(fetchCount, 1, 'Fetcher should not be called again on cache hit');
    assert.equal(res2[0].name, 'Varanasi Sanctum');

    const stats = apiCache.getStats();
    assert.equal(stats.hits, 1);
    assert.equal(stats.misses, 1);
    assert.equal(stats.hitRatio, '0.50');
});

test('Performance - CDN Caching Headers Middleware', () => {
    const middleware = cdnCacheHeaders(86400, true);
    const mockRes = {
        headers: {},
        setHeader(k, v) { this.headers[k] = v; }
    };

    let nextCalled = false;
    middleware({}, mockRes, () => { nextCalled = true; });

    assert.ok(nextCalled);
    assert.ok(mockRes.headers['Cache-Control'].includes('public, max-age=86400, immutable'));
    assert.ok(mockRes.headers['Vary'].includes('Accept-Encoding'));
});

test('Performance - Temple Service Query Caching Integration', async () => {
    apiCache.clear();
    const temples1 = await templeService.getTemples({ limit: 5 });
    assert.ok(Array.isArray(temples1));

    const temples2 = await templeService.getTemples({ limit: 5 });
    assert.ok(Array.isArray(temples2));
});
