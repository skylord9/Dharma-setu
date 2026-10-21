import logger from '../logger.js';

/**
 * Backend API Cache Service — High-Performance In-Memory & TTL Caching
 * Caches heavy DB queries and API response projections.
 */
class CacheService {
    constructor() {
        this.cache = new Map();
        this.inFlight = new Map();
        this.hits = 0;
        this.misses = 0;
    }

    /**
     * Get or fetch cache entry with TTL and thundering herd / stampede protection.
     * Concurrent requests for the same key await the single in-flight promise.
     * @param {string} key - Cache key
     * @param {Function} fetcher - Async data provider if cache miss
     * @param {number} ttlSeconds - Time-to-live in seconds (default: 300s / 5min)
     */
    async getOrFetch(key, fetcher, ttlSeconds = 300) {
        const now = Date.now();
        const entry = this.cache.get(key);

        if (entry && now - entry.timestamp < ttlSeconds * 1000) {
            this.hits++;
            return entry.data;
        }

        // Stampede protection: piggyback on existing in-flight promise
        if (this.inFlight.has(key)) {
            return this.inFlight.get(key);
        }

        this.misses++;
        const fetchPromise = (async () => {
            try {
                const freshData = await fetcher();
                this.cache.set(key, { data: freshData, timestamp: Date.now() });
                return freshData;
            } finally {
                this.inFlight.delete(key);
            }
        })();

        this.inFlight.set(key, fetchPromise);
        return fetchPromise;
    }

    /**
     * Invalidate specific key or pattern
     */
    invalidate(keyOrPattern) {
        if (typeof keyOrPattern === 'string') {
            this.cache.delete(keyOrPattern);
            this.inFlight.delete(keyOrPattern);
        } else if (keyOrPattern instanceof RegExp) {
            for (const key of this.cache.keys()) {
                if (keyOrPattern.test(key)) {
                    this.cache.delete(key);
                    this.inFlight.delete(key);
                }
            }
            for (const key of this.inFlight.keys()) {
                if (keyOrPattern.test(key)) {
                    this.inFlight.delete(key);
                }
            }
        }
    }

    /**
     * Purge all cache entries
     */
    clear() {
        this.cache.clear();
        this.inFlight.clear();
        logger.info('[CacheService] Cache cleared');
    }

    getStats() {
        return {
            size: this.cache.size,
            hits: this.hits,
            misses: this.misses,
            hitRatio: this.hits + this.misses > 0 ? (this.hits / (this.hits + this.misses)).toFixed(2) : 0
        };
    }
}

export const apiCache = new CacheService();
