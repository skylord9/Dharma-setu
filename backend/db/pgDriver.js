import pg from 'pg';
import logger from '../logger.js';
import {
    COLLECTION_MAP,
    normaliseCollection,
    getCollectionMeta,
    recordToRow,
    rowToRecord,
} from './schema-map.js';

const { Pool } = pg;

/**
 * PostgreSQL driver that exposes the same legacy collection API as the JSON
 * driver. Predicate-style helpers (`findOne(collection, fn)`) load all rows
 * and run the predicate in JS — this preserves backwards compatibility while
 * SQL-native helpers (`query`, `selectWhere`) are used in new code.
 *
 * The driver maps camelCase records <-> snake_case columns using
 * COLLECTION_MAP, with a JSONB `extra` column capturing any unmapped fields.
 */
class PgDriver {
    constructor(connectionString) {
        const useSsl = process.env.PGSSL === 'require'
            || (process.env.NODE_ENV === 'production' && /sslmode=require/.test(connectionString || ''));
        this.pool = new Pool({
            connectionString,
            ssl: useSsl ? true : false,
            max: parseInt(process.env.PG_POOL_MAX, 10) || 10,
            idleTimeoutMillis: 30_000,
            connectionTimeoutMillis: 5_000,
        });

        this.pool.on('error', (err) => {
            logger.error({ err: err.message }, 'Unexpected pg pool error');
        });
    }

    _meta(collection) {
        const meta = getCollectionMeta(collection);
        if (!meta) {
            throw new Error(`Unknown collection: ${collection}`);
        }
        return meta;
    }

    _ident(name) {
        if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
            throw new Error(`Invalid SQL identifier: ${name}`);
        }
        return `"${name}"`;
    }

    async query(text, params) {
        return this.pool.query(text, params);
    }

    async healthCheck() {
        try {
            const r = await this.pool.query('SELECT 1 AS ok');
            return { healthy: r.rows[0]?.ok === 1, driver: 'postgres' };
        } catch (error) {
            return { healthy: false, driver: 'postgres', error: error.message };
        }
    }

    async close() {
        await this.pool.end();
    }

    async read(collection) {
        const meta = this._meta(collection);
        const cols = meta.columns.map(c => this._ident(c.sql)).join(', ');
        const extraCol = meta.extra ? ', "extra"' : '';
        const { rows } = await this.pool.query(
            `SELECT ${cols}${extraCol} FROM ${this._ident(meta.table)}`
        );
        return rows.map(r => rowToRecord(meta, r));
    }

    async findOne(collection, predicate) {
        const all = await this.read(collection);
        return all.find(predicate) || null;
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
        const meta = this._meta(collection);
        const { columns, extra } = recordToRow(meta, item);
        const colNames = Object.keys(columns);
        const colValues = colNames.map(c => columns[c]);

        if (meta.extra) {
            colNames.push('extra');
            colValues.push(extra || {});
        }

        const placeholders = colValues.map((_, i) => `$${i + 1}`).join(', ');
        const colClause = colNames.map(c => this._ident(c)).join(', ');
        const returning = meta.columns.map(c => this._ident(c.sql)).join(', ')
            + (meta.extra ? ', "extra"' : '');

        const sql = `INSERT INTO ${this._ident(meta.table)} (${colClause})
                     VALUES (${placeholders})
                     RETURNING ${returning}`;

        try {
            const { rows } = await this.pool.query(sql, this._coerceParams(meta, colNames, colValues));
            return rowToRecord(meta, rows[0]);
        } catch (error) {
            logger.error({ collection, err: error.message }, 'pg insert failed');
            throw error;
        }
    }

    async update(collection, id, updates) {
        const meta = this._meta(collection);
        const { columns, extra } = recordToRow(meta, updates);
        const colNames = Object.keys(columns);

        const setClauses = [];
        const params = [];
        let i = 1;

        for (const c of colNames) {
            setClauses.push(`${this._ident(c)} = $${i++}`);
            params.push(columns[c]);
        }

        if (meta.extra && extra && Object.keys(extra).length > 0) {
            setClauses.push(`"extra" = COALESCE("extra", '{}'::jsonb) || $${i++}::jsonb`);
            params.push(JSON.stringify(extra));
        }

        if (setClauses.length === 0) {
            // Nothing to update — return existing row
            return this.findById(collection, id);
        }

        const returning = meta.columns.map(c => this._ident(c.sql)).join(', ')
            + (meta.extra ? ', "extra"' : '');

        params.push(id);
        const sql = `UPDATE ${this._ident(meta.table)}
                     SET ${setClauses.join(', ')}
                     WHERE id = $${i}
                     RETURNING ${returning}`;

        try {
            const coerced = this._coerceParams(meta, colNames, params.slice(0, colNames.length))
                .concat(params.slice(colNames.length));
            const { rows } = await this.pool.query(sql, coerced);
            if (rows.length === 0) return null;
            return rowToRecord(meta, rows[0]);
        } catch (error) {
            logger.error({ collection, err: error.message }, 'pg update failed');
            throw error;
        }
    }

    async delete(collection, id) {
        const meta = this._meta(collection);
        const sql = `DELETE FROM ${this._ident(meta.table)} WHERE id = $1`;
        const result = await this.pool.query(sql, [id]);
        return result.rowCount > 0;
    }

    async findById(collection, id) {
        const meta = this._meta(collection);
        const cols = meta.columns.map(c => this._ident(c.sql)).join(', ');
        const extraCol = meta.extra ? ', "extra"' : '';
        const { rows } = await this.pool.query(
            `SELECT ${cols}${extraCol} FROM ${this._ident(meta.table)} WHERE id = $1 LIMIT 1`,
            [id]
        );
        return rows.length ? rowToRecord(meta, rows[0]) : null;
    }

    async count(collection, predicate) {
        if (predicate) {
            const data = await this.read(collection);
            return data.filter(predicate).length;
        }
        const meta = this._meta(collection);
        const { rows } = await this.pool.query(
            `SELECT COUNT(*)::int AS c FROM ${this._ident(meta.table)}`
        );
        return rows[0].c;
    }

    /**
     * Bulk-replace contents of a collection. Used by legacy callers that
     * read the whole collection, mutate, then write back. Wrapped in a
     * transaction (TRUNCATE + INSERT). For high-throughput paths consider
     * targeted update/insert calls instead.
     */
    async write(collection, data) {
        const meta = this._meta(collection);
        if (!Array.isArray(data)) {
            throw new Error(`db.write expects an array for ${collection}`);
        }

        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            await client.query(`TRUNCATE TABLE ${this._ident(meta.table)} RESTART IDENTITY CASCADE`);

            for (const item of data) {
                const { columns, extra } = recordToRow(meta, item, { includeId: true });
                const colNames = Object.keys(columns);
                const colValues = colNames.map(c => columns[c]);
                if (meta.extra) {
                    colNames.push('extra');
                    colValues.push(extra || {});
                }
                if (colNames.length === 0) continue;

                const placeholders = colValues.map((_, i) => `$${i + 1}`).join(', ');
                const colClause = colNames.map(c => this._ident(c)).join(', ');
                const sql = `INSERT INTO ${this._ident(meta.table)} (${colClause}) VALUES (${placeholders})`;
                await client.query(sql, this._coerceParams(meta, colNames, colValues));
            }

            await client.query('COMMIT');
            return true;
        } catch (error) {
            await client.query('ROLLBACK');
            logger.error({ collection, err: error.message }, 'pg write (bulk) failed');
            throw error;
        } finally {
            client.release();
        }
    }

    async transaction(callback) {
        const client = await this.pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback({
                query: (text, params) => client.query(text, params),
                readMeta: (c) => getCollectionMeta(c),
            });
            await client.query('COMMIT');
            return result;
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    /**
     * Coerce JS values to the right param type for pg. Most importantly,
     * stringify objects/arrays for JSONB columns.
     */
    _coerceParams(meta, columnNames, values) {
        const sqlToType = new Map(meta.columns.map(c => [c.sql, c.type]));
        return values.map((v, idx) => {
            const colName = columnNames[idx];
            const type = sqlToType.get(colName);
            if (colName === 'extra' && v !== null && typeof v === 'object') {
                return JSON.stringify(v);
            }
            if (type === 'jsonb' && v !== null && v !== undefined && typeof v !== 'string') {
                return JSON.stringify(v);
            }
            return v;
        });
    }
}

export default PgDriver;
export { COLLECTION_MAP };
