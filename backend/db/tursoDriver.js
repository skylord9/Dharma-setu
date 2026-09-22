/**
 * Turso (LibSQL) Driver — free cloud SQLite, always-available
 *
 * Turso: https://turso.tech  — 9 GB free, no credit card, globally replicated
 *
 * Exposes the exact same API surface as SqliteDriver and JsonDriver so the
 * rest of the codebase is unchanged:
 *   read / write / findOne / find / insert / update / delete / count /
 *   transaction / healthCheck / close / query
 *
 * env vars:
 *   TURSO_DATABASE_URL  — libsql://your-db.turso.io
 *   TURSO_AUTH_TOKEN    — eyJ...  (from `turso db tokens create <name>`)
 */

import { createClient } from '@libsql/client';
import logger from '../logger.js';

class TursoDriver {
  constructor() {
    const url   = process.env.TURSO_DATABASE_URL;
    const token = process.env.TURSO_AUTH_TOKEN;

    if (!url) throw new Error('TURSO_DATABASE_URL is not set');

    this.client = createClient({ url, authToken: token });
    this._initPromise = this._bootstrap();
  }

  // ── Bootstrap: enable WAL + foreign keys ──────────────────────────────────
  async _bootstrap() {
    try {
      await this.client.execute('PRAGMA journal_mode = WAL');
      await this.client.execute('PRAGMA foreign_keys = ON');
      logger.info('Turso (LibSQL) connected and bootstrapped');
    } catch (err) {
      logger.error({ err: err.message }, 'Turso bootstrap failed');
      throw err;
    }
  }

  // ── Identifier safety ─────────────────────────────────────────────────────
  _tbl(collection) {
    const name = String(collection).replace(/\.json$/i, '');
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name))
      throw new Error(`Invalid collection name: ${collection}`);
    return name;
  }

  // ── Auto-create table (schema-less JSON store, same as SQLite driver) ─────
  async _ensure(table) {
    await this._initPromise;
    await this.client.execute(
      `CREATE TABLE IF NOT EXISTS "${table}" (id INTEGER PRIMARY KEY, data TEXT NOT NULL)`
    );
    const { rows } = await this.client.execute(
      `SELECT COUNT(*) AS c FROM "${table}"`
    );
    if (Number(rows[0].c) === 0) await this._seed(table);
  }

  // ── Seed from bundled JSON files (first boot) ─────────────────────────────
  async _seed(table) {
    try {
      const { readFile } = await import('fs/promises');
      const { fileURLToPath } = await import('url');
      const { dirname, join } = await import('path');
      const __dir = dirname(fileURLToPath(import.meta.url));
      const file  = join(__dir, '../data', `${table}.json`);

      const raw  = await readFile(file, 'utf8').catch(() => null);
      if (!raw) return;

      const rows = JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
      if (!Array.isArray(rows) || rows.length === 0) return;

      // Batch insert via transaction
      const stmts = rows
        .filter(r => r?.id != null)
        .map(r => ({
          sql: `INSERT OR IGNORE INTO "${table}" (id, data) VALUES (?, ?)`,
          args: [Number(r.id), JSON.stringify(r)],
        }));

      if (stmts.length) {
        await this.client.batch(stmts, 'write');
        logger.info({ table, count: stmts.length }, 'Turso: seeded table from JSON');
      }
    } catch (err) {
      logger.warn({ table, err: err.message }, 'Turso: seed failed (non-fatal)');
    }
  }

  // ── Parse rows back to JS objects ─────────────────────────────────────────
  _parse(rows) {
    return rows.map(row => {
      try {
        const obj = JSON.parse(row.data);
        obj.id = Number(row.id);
        return obj;
      } catch {
        return { id: Number(row.id) };
      }
    });
  }

  // ── Public API (matches SqliteDriver) ─────────────────────────────────────

  async read(collection) {
    const tbl = this._tbl(collection);
    await this._ensure(tbl);
    const { rows } = await this.client.execute(`SELECT id, data FROM "${tbl}"`);
    return this._parse(rows);
  }

  async write(collection, data) {
    const tbl = this._tbl(collection);
    await this._ensure(tbl);

    const stmts = [
      { sql: `DELETE FROM "${tbl}"`, args: [] },
      ...(Array.isArray(data) ? data : [])
        .filter(r => r?.id != null)
        .map(r => ({
          sql: `INSERT OR REPLACE INTO "${tbl}" (id, data) VALUES (?, ?)`,
          args: [Number(r.id), JSON.stringify(r)],
        })),
    ];
    await this.client.batch(stmts, 'write');
    return true;
  }

  async findOne(collection, predicate) {
    const all = await this.read(collection);
    return all.find(predicate) ?? null;
  }

  async find(collection, query = {}) {
    let data = await this.read(collection);
    if (query.filter)  data = data.filter(query.filter);
    if (query.sort)    data = [...data].sort(query.sort);
    const offset = query.offset ?? 0;
    const limit  = query.limit  ?? data.length;
    return data.slice(offset, offset + limit);
  }

  async insert(collection, item) {
    const tbl = this._tbl(collection);
    await this._ensure(tbl);

    if (item.id == null) {
      const { rows } = await this.client.execute(`SELECT MAX(id) AS m FROM "${tbl}"`);
      item.id = (rows[0]?.m != null ? Number(rows[0].m) : 0) + 1;
    }

    await this.client.execute({
      sql:  `INSERT OR REPLACE INTO "${tbl}" (id, data) VALUES (?, ?)`,
      args: [Number(item.id), JSON.stringify(item)],
    });
    return item;
  }

  async update(collection, id, updates) {
    const tbl  = this._tbl(collection);
    await this._ensure(tbl);
    const { rows } = await this.client.execute({
      sql:  `SELECT data FROM "${tbl}" WHERE id = ?`,
      args: [Number(id)],
    });
    if (!rows.length) return null;

    const current = JSON.parse(rows[0].data);
    const merged  = { ...current, ...updates, id: Number(id) };
    await this.client.execute({
      sql:  `UPDATE "${tbl}" SET data = ? WHERE id = ?`,
      args: [JSON.stringify(merged), Number(id)],
    });
    return merged;
  }

  async delete(collection, id) {
    const tbl = this._tbl(collection);
    await this._ensure(tbl);
    const rs = await this.client.execute({
      sql:  `DELETE FROM "${tbl}" WHERE id = ?`,
      args: [Number(id)],
    });
    return (rs.rowsAffected ?? 0) > 0;
  }

  async count(collection, predicate) {
    if (predicate) {
      const data = await this.read(collection);
      return data.filter(predicate).length;
    }
    const tbl = this._tbl(collection);
    await this._ensure(tbl);
    const { rows } = await this.client.execute(`SELECT COUNT(*) AS c FROM "${tbl}"`);
    return Number(rows[0].c);
  }

  /** Raw SQL — used by the RAG / AI layer */
  async query(sql, params = []) {
    await this._initPromise;
    const rs = await this.client.execute({ sql, args: params });
    return { rows: rs.rows, rowsAffected: rs.rowsAffected ?? 0 };
  }

  async transaction(callback) {
    await this._initPromise;
    // LibSQL supports interactive transactions
    const tx = await this.client.transaction('write');
    try {
      const result = await callback({
        query: (sql, args) => tx.execute({ sql, args }),
        execute: (sql, args) => tx.execute({ sql, args }),
      });
      await tx.commit();
      return result;
    } catch (err) {
      await tx.rollback();
      throw err;
    }
  }

  async healthCheck() {
    try {
      await this._initPromise;
      await this.client.execute('SELECT 1');
      return { healthy: true, driver: 'turso' };
    } catch (err) {
      return { healthy: false, driver: 'turso', error: err.message };
    }
  }

  async close() {
    this.client.close();
    logger.info('Turso connection closed');
    return true;
  }
}

export default TursoDriver;
