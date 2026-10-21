import sqlite3 from 'sqlite3';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const defaultDbPath = path.join(__dirname, '../data/dharmasetu.db');
const jsonDataDir = path.join(__dirname, '../data');

class SqliteDriver {
    constructor(dbPath = defaultDbPath) {
        this.dbPath = dbPath;
        this.db = null;
        this.initialized = false;
        this.initPromise = this._init();
    }

    async _init() {
        try {
            // Ensure data directory exists
            await fs.mkdir(path.dirname(this.dbPath), { recursive: true });

            this.db = new sqlite3.Database(this.dbPath);

            // Configure busy timeout at SQLite engine level (wait up to 10s on locked table)
            if (typeof this.db.configure === 'function') {
                this.db.configure('busyTimeout', 10000);
            }

            // Enable WAL mode and pragmas for high concurrency and performance
            await this._runQuery("PRAGMA busy_timeout = 10000;");
            await this._runQuery("PRAGMA journal_mode = WAL;");
            await this._runQuery("PRAGMA synchronous = NORMAL;");
            await this._runQuery("PRAGMA foreign_keys = ON;");
            await this._runQuery("PRAGMA cache_size = -64000;"); // 64MB memory page cache
            await this._runQuery("PRAGMA temp_store = MEMORY;"); // Store temp tables in RAM
            await this._runQuery("PRAGMA mmap_size = 268435456;"); // 256MB memory-mapped I/O

            this.initialized = true;
            logger.info({ dbPath: this.dbPath }, 'SQLite Database initialized successfully');
        } catch (error) {
            logger.error({ err: error.message }, 'Failed to initialize SQLite database');
            throw error;
        }
    }

    async _runQuery(sql, params = [], retries = 5) {
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                return await new Promise((resolve, reject) => {
                    this.db.run(sql, params, function (err) {
                        if (err) reject(err);
                        else resolve(this);
                    });
                });
            } catch (err) {
                const isBusy = err.code === 'SQLITE_BUSY' || (err.message && (err.message.includes('locked') || err.message.includes('busy')));
                if (isBusy && attempt < retries) {
                    await new Promise(r => setTimeout(r, 25 * (attempt + 1)));
                    continue;
                }
                throw err;
            }
        }
    }

    async _allQuery(sql, params = [], retries = 5) {
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                return await new Promise((resolve, reject) => {
                    this.db.all(sql, params, (err, rows) => {
                        if (err) reject(err);
                        else resolve(rows);
                    });
                });
            } catch (err) {
                const isBusy = err.code === 'SQLITE_BUSY' || (err.message && (err.message.includes('locked') || err.message.includes('busy')));
                if (isBusy && attempt < retries) {
                    await new Promise(r => setTimeout(r, 25 * (attempt + 1)));
                    continue;
                }
                throw err;
            }
        }
    }

    async _getQuery(sql, params = [], retries = 5) {
        for (let attempt = 0; attempt <= retries; attempt++) {
            try {
                return await new Promise((resolve, reject) => {
                    this.db.get(sql, params, (err, row) => {
                        if (err) reject(err);
                        else resolve(row);
                    });
                });
            } catch (err) {
                const isBusy = err.code === 'SQLITE_BUSY' || (err.message && (err.message.includes('locked') || err.message.includes('busy')));
                if (isBusy && attempt < retries) {
                    await new Promise(r => setTimeout(r, 25 * (attempt + 1)));
                    continue;
                }
                throw err;
            }
        }
    }

    _tableName(collection) {
        // Strip out file extension if present to get clean table name
        const cleanName = String(collection).replace('.json', '');
        // Validate name to prevent SQL Injection in dynamic table names
        if (!/^[a-zA-Z0-9_]+$/.test(cleanName)) {
            throw new Error(`Invalid collection/table name: ${collection}`);
        }
        return cleanName;
    }

    async _ensureTable(table) {
        await this.initPromise;
        const sql = `CREATE TABLE IF NOT EXISTS "${table}" (
            id TEXT PRIMARY KEY,
            data TEXT NOT NULL
        );`;
        await this._runQuery(sql);

        // Auto-seed if the table is empty
        const countRow = await this._getQuery(`SELECT COUNT(*) as count FROM "${table}"`);
        if (countRow && countRow.count === 0) {
            await this._seedTable(table);
        }
    }

    async _seedTable(table) {
        try {
            const candidatePaths = [
                path.join(jsonDataDir, `${table}.json`),
                path.join(__dirname, '../database', `${table}.json`),
                path.join(__dirname, '../../frontend/public/data', `${table}.json`),
            ];

            let rawData;
            for (const jsonPath of candidatePaths) {
                try {
                    const content = await fs.readFile(jsonPath, 'utf8');
                    if (content && content.trim()) {
                        rawData = content.charCodeAt(0) === 0xFEFF ? content.slice(1) : content;
                        break;
                    }
                } catch (err) {
                    if (err.code !== 'ENOENT') throw err;
                }
            }

            if (!rawData) return;

            const data = JSON.parse(rawData || '[]');
            if (Array.isArray(data)) {
                logger.info({ table, count: data.length }, 'Seeding SQLite table from local JSON file');
                for (const item of data) {
                    if (item && item.id !== undefined && item.id !== null) {
                        const idVal = String(item.id);
                        const serialData = JSON.stringify(item);
                        await this._runQuery(
                            `INSERT OR REPLACE INTO "${table}" (id, data) VALUES (?, ?)`,
                            [idVal, serialData]
                        );
                    }
                }
            }
        } catch (error) {
            logger.warn({ table, err: error.message }, 'Failed to seed table from JSON file');
        }
    }

    // --- Public Database API Interface ---

    async read(collection) {
        const table = this._tableName(collection);
        await this._ensureTable(table);
        const rows = await this._allQuery(`SELECT id, data FROM "${table}"`);
        return rows.map(row => {
            try {
                const parsed = JSON.parse(row.data);
                const strId = String(row.id);
                parsed.id = (!isNaN(Number(strId)) && !strId.startsWith('0')) ? Number(strId) : strId;
                return parsed;
            } catch {
                return { id: row.id };
            }
        });
    }

    async write(collection, data) {
        const table = this._tableName(collection);
        await this._ensureTable(table);

        await this._runQuery(`DELETE FROM "${table}"`);
        if (Array.isArray(data)) {
            for (const item of data) {
                if (item && item.id !== undefined && item.id !== null) {
                    const idVal = String(item.id);
                    const serialData = JSON.stringify(item);
                    await this._runQuery(
                        `INSERT OR REPLACE INTO "${table}" (id, data) VALUES (?, ?)`,
                        [idVal, serialData]
                    );
                }
            }
        }
        return true;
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
        const table = this._tableName(collection);
        await this._ensureTable(table);

        if (item.id === undefined || item.id === null) {
            const rows = await this._allQuery(`SELECT id FROM "${table}"`);
            const numericIds = rows.map(r => Number(r.id)).filter(n => Number.isInteger(n) && n > 0);
            const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 0;
            item.id = maxId + 1;
        }

        const idVal = String(item.id);
        const serialData = JSON.stringify(item);
        await this._runQuery(
            `INSERT OR REPLACE INTO "${table}" (id, data) VALUES (?, ?)`,
            [idVal, serialData]
        );
        return item;
    }

    async update(collection, id, updates) {
        const table = this._tableName(collection);
        await this._ensureTable(table);

        const idVal = String(id);
        const row = await this._getQuery(`SELECT data FROM "${table}" WHERE id = ?`, [idVal]);
        if (!row) return null;

        let merged;
        try {
            const current = JSON.parse(row.data);
            const strId = String(id);
            const numOrStrId = (!isNaN(Number(strId)) && !strId.startsWith('0')) ? Number(strId) : strId;
            merged = { ...current, ...updates, id: numOrStrId };
        } catch {
            const strId = String(id);
            const numOrStrId = (!isNaN(Number(strId)) && !strId.startsWith('0')) ? Number(strId) : strId;
            merged = { ...updates, id: numOrStrId };
        }

        const serialData = JSON.stringify(merged);
        await this._runQuery(
            `UPDATE "${table}" SET data = ? WHERE id = ?`,
            [serialData, idVal]
        );
        return merged;
    }

    async delete(collection, id) {
        const table = this._tableName(collection);
        await this._ensureTable(table);

        const idVal = String(id);
        const result = await this._runQuery(`DELETE FROM "${table}" WHERE id = ?`, [idVal]);
        return result.changes > 0;
    }

    async count(collection, predicate) {
        const data = await this.read(collection);
        return predicate ? data.filter(predicate).length : data.length;
    }

    async transaction(callback) {
        await this.initPromise;
        await this._runQuery("BEGIN TRANSACTION;");
        try {
            const result = await callback(this);
            await this._runQuery("COMMIT;");
            return result;
        } catch (error) {
            await this._runQuery("ROLLBACK;");
            throw error;
        }
    }

    async healthCheck() {
        try {
            await this.initPromise;
            await this._getQuery("SELECT 1");
            return { healthy: true, driver: 'sqlite', dbPath: this.dbPath };
        } catch (error) {
            return { healthy: false, driver: 'sqlite', error: error.message };
        }
    }

    async close() {
        if (this.db) {
            return new Promise((resolve) => {
                this.db.close((err) => {
                    if (err) {
                        logger.error({ err: err.message }, 'Error closing SQLite database');
                    } else {
                        logger.info('SQLite Database closed successfully');
                    }
                    this.db = null;
                    resolve(true);
                });
            });
        }
        return true;
    }
}

export default SqliteDriver;
