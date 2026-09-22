import logger from '../logger.js';

/**
 * Backend API Cache Service — High-Performance In-Memory & TTL Caching
 * Caches heavy DB queries and API response projections.
 */
class CacheService {
    constructor() {
        this.cache = new Map();
        this.hits = 0;
        this.misses = 0;
    }

    /**
     * Get or fetch cache entry with TTL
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

        this.misses++;
        const freshData = await fetcher();
        this.cache.set(key, { data: freshData, timestamp: now });
        return freshData;
    }

    /**
     * Invalidate specific key or pattern
     */
    invalidate(keyOrPattern) {
        if (typeof keyOrPattern === 'string') {
            this.cache.delete(keyOrPattern);
        } else if (keyOrPattern instanceof RegExp) {
            for (const key of this.cache.keys()) {
                if (keyOrPattern.test(key)) {
                    this.cache.delete(key);
                }
            }
        }
    }

    /**
     * Purge all cache entries
     */
    clear() {
        this.cache.clear();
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
