import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dataDir = path.join(__dirname, '../../frontend/public/data');

/**
 * JSON-file driver. Preserves the legacy collection API used across the
 * existing route layer, with in-memory caching and atomic writes.
 *
 * Collection names may be passed with or without `.json` (it is appended if
 * missing). Path traversal is prevented via strict directory containment.
 */
class JsonDriver {
    constructor() {
        this.dataDir = dataDir;
        this.memoryCache = new Map();
        this.writeQueue = new Map();
        this.cacheTimestamps = new Map();
        this.maxCacheSize = 50;
        this.cacheTTL = 5 * 60 * 1000;
    }

    _evictCache() {
        const now = Date.now();
        for (const [key, timestamp] of this.cacheTimestamps) {
            if (now - timestamp > this.cacheTTL) {
                this.memoryCache.delete(key);
                this.writeQueue.delete(key);
                this.cacheTimestamps.delete(key);
            }
        }
        while (this.memoryCache.size > this.maxCacheSize) {
            const oldestKey = this.cacheTimestamps.keys().next().value;
            if (oldestKey) {
                this.memoryCache.delete(oldestKey);
                this.writeQueue.delete(oldestKey);
                this.cacheTimestamps.delete(oldestKey);
            } else break;
        }
    }

    _resolveCollectionPath(collection) {
        const fileName = String(collection).endsWith('.json')
            ? String(collection)
            : `${collection}.json`;
        const filePath = path.join(this.dataDir, fileName);
        const resolved = path.resolve(filePath);
        if (!resolved.startsWith(path.resolve(this.dataDir))) {
            throw new Error(`Invalid collection path: ${collection}`);
        }
        return resolved;
    }

    _cacheKey(collection) {
        const fileName = String(collection).endsWith('.json')
            ? String(collection)
            : `${collection}.json`;
        return fileName;
    }

    async read(collection) {
        const key = this._cacheKey(collection);
        this._evictCache();
        if (this.memoryCache.has(key)) {
            const cached = this.memoryCache.get(key);
            return Array.isArray(cached) ? [...cached] : cached;
        }

        try {
            const filePath = this._resolveCollectionPath(collection);
            const raw = await fs.readFile(filePath, 'utf8');
            const data = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
            const parsedData = JSON.parse(data || '[]');
            this.memoryCache.set(key, parsedData);
            this.cacheTimestamps.set(key, Date.now());
            return Array.isArray(parsedData) ? [...parsedData] : parsedData;
        } catch (error) {
            if (error.code === 'ENOENT') {
                this.memoryCache.set(key, []);
                this.cacheTimestamps.set(key, Date.now());
                return [];
            }
            logger.error({ collection, err: error.message }, 'JSON DB read error');
            return [];
        }
    }

    async write(collection, data) {
        const key = this._cacheKey(collection);

        const filePath = this._resolveCollectionPath(collection);
        const tempPath = filePath + '.tmp';
        const dataString = JSON.stringify(data, null, 2);

        let promise = this.writeQueue.get(key) || Promise.resolve();

        promise = promise.then(async () => {
            try {
                await fs.writeFile(tempPath, dataString, 'utf8');
                await fs.rename(tempPath, filePath);
                this.memoryCache.set(key, data);
                this.cacheTimestamps.set(key, Date.now());
                return true;
            } catch (error) {
                logger.error({ collection, err: error.message }, 'JSON DB write error');
                try { await fs.unlink(tempPath); } catch { /* ignore */ }
                return false;
            }
        });

        this.writeQueue.set(key, promise);
        return promise;
    }

    async findOne(collection, predicate) {
        const data = await this.read(collection);
        return data.find(predicate) || null;
    }

    async find(collection, query = {}) {
        let data = await this.read(collection);
        if (query.filter) data = data.filter(query.filter);
        if (query.sort) data = [...data].sort(query.sort);
        if (query.offset !== undefined || query.limit !== undefined) {
            const offset = query.offset || 0;
            const limit = query.limit || data.length;
            data = data.slice(offset, offset + limit);
        }
        return data;
    }

    async insert(collection, item) {
        const data = await this.read(collection);
        if (item.id === undefined || item.id === null) {
            item.id = data.length > 0 ? Math.max(...data.map(d => d.id || 0)) + 1 : 1;
        }
        data.push(item);
        await this.write(collection, data);
        return item;
    }

    async update(collection, id, updates) {
        const data = await this.read(collection);
        const index = data.findIndex(item => String(item.id) === String(id));
        if (index === -1) return null;
        data[index] = { ...data[index], ...updates };
        await this.write(collection, data);
        return data[index];
    }

    async delete(collection, id) {
        const data = await this.read(collection);
        const filteredData = data.filter(item => String(item.id) !== String(id));
        if (filteredData.length === data.length) return false;
        await this.write(collection, filteredData);
        return true;
    }

    async count(collection, predicate) {
        const data = await this.read(collection);
        return predicate ? data.filter(predicate).length : data.length;
    }

    async transaction(callback) {
        return callback(this);
    }

    async healthCheck() {
        try {
            await fs.access(this.dataDir);
            return { healthy: true, driver: 'json' };
        } catch (error) {
            return { healthy: false, driver: 'json', error: error.message };
        }
    }

    async close() {
        // No persistent connections in the JSON driver
        return true;
    }
}

export default JsonDriver;
