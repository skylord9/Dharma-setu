#!/usr/bin/env node
/**
 * One-time importer: copy contents of backend/database/*.json into PostgreSQL.
 *
 * Safe to re-run. Existing rows with the same id are upserted. Static content
 * tables (temples/poojas/yatras/...) prefer the public/data JSON if present
 * because that is the authoritative seed source for static data.
 *
 * Usage:
 *   npm run db:seed
 */

import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import pg from 'pg';
import { COLLECTION_MAP, recordToRow } from '../db/schema-map.js';

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const backendDir = path.join(__dirname, '..');
const dbDataDir = path.join(backendDir, 'database');
const publicDataDir = path.join(backendDir, '..', 'frontend', 'public', 'data');

const STATIC_FROM_PUBLIC = new Set([
    'temples', 'poojas', 'yatras', 'events', 'festivals', 'books',
    'pandits', 'remote_sevas', 'chat_rooms', 'posts',
]);

async function readJsonIfExists(filePath) {
    try {
        const raw = await fs.readFile(filePath, 'utf8');
        const data = raw.charCodeAt(0) === 0xFEFF ? raw.slice(1) : raw;
        return JSON.parse(data || '[]');
    } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
    }
}

function ident(name) {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
        throw new Error(`Invalid identifier: ${name}`);
    }
    return `"${name}"`;
}

async function loadCollection(name) {
    if (STATIC_FROM_PUBLIC.has(name)) {
        const fromPublic = await readJsonIfExists(path.join(publicDataDir, `${name}.json`));
        if (Array.isArray(fromPublic) && fromPublic.length > 0) return fromPublic;
    }
    return await readJsonIfExists(path.join(dbDataDir, `${name}.json`)) || [];
}

function coerceParam(value, type, isExtra = false) {
    if (isExtra && value !== null && typeof value === 'object') {
        return JSON.stringify(value);
    }
    if (type === 'jsonb' && value !== null && value !== undefined && typeof value !== 'string') {
        return JSON.stringify(value);
    }
    return value;
}

async function upsertRecord(client, collection, record) {
    const meta = COLLECTION_MAP[collection];
    if (!meta) return;

    const { columns, extra } = recordToRow(meta, record, { includeId: true });
    const colNames = Object.keys(columns);
    if (colNames.length === 0) return;

    const sqlToType = new Map(meta.columns.map(c => [c.sql, c.type]));
    const values = colNames.map(c => coerceParam(columns[c], sqlToType.get(c)));

    if (meta.extra) {
        colNames.push('extra');
        values.push(coerceParam(extra || {}, 'jsonb', true));
    }

    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const colClause = colNames.map(c => ident(c)).join(', ');
    const updateClause = colNames
        .filter(c => c !== 'id')
        .map(c => `${ident(c)} = EXCLUDED.${ident(c)}`)
        .join(', ');

    const sql = `INSERT INTO ${ident(meta.table)} (${colClause})
                 VALUES (${placeholders})
                 ${columns.id !== undefined ? `ON CONFLICT (id) DO UPDATE SET ${updateClause || `${ident('id')} = EXCLUDED.${ident('id')}`}` : ''}`;

    await client.query(sql, values);
}

async function fixSequence(client, table) {
    try {
        const seqResult = await client.query(
            `SELECT pg_get_serial_sequence($1, 'id') AS seq`,
            [table]
        );
        const seq = seqResult.rows[0]?.seq;
        if (!seq) return;
        await client.query(
            `SELECT setval($1, COALESCE((SELECT MAX(id) FROM ${ident(table)}), 0) + 1, false)`,
            [seq]
        );
    } catch (err) {
        console.warn(`  (could not reset sequence for ${table}: ${err.message})`);
    }
}

async function main() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        console.error('ERROR: DATABASE_URL is not set. Configure it in .env first.');
        process.exit(1);
    }

    const useSsl = process.env.PGSSL === 'require'
        || (process.env.NODE_ENV === 'production' && /sslmode=require/.test(url));

    const client = new Client({
        connectionString: url,
        ssl: useSsl ? true : false,
    });
    await client.connect();
    console.log('Connected. Beginning import...\n');

    const order = [
        'users',
        'temples', 'poojas', 'yatras', 'events', 'festivals', 'books', 'pandits', 'remote_sevas',
        'chat_rooms',
        'pending_temples', 'pending_pandits',
        'bookings', 'posts', 'activity_log', 'sankalpas', 'yatra_quotes',
        'user_preferences', 'spiritual_growth',
        'satsang_messages', 'chat_history', 'bookmarks', 'ai_activity_log',
    ];

    for (const collection of order) {
        const records = await loadCollection(collection);
        if (records.length === 0) {
            console.log(`  ${collection.padEnd(24)} -> 0 records (skipped)`);
            continue;
        }

        await client.query('BEGIN');
        try {
            for (const record of records) {
                await upsertRecord(client, collection, record);
            }
            await fixSequence(client, COLLECTION_MAP[collection].table);
            await client.query('COMMIT');
            console.log(`  ${collection.padEnd(24)} -> ${records.length} records imported`);
        } catch (err) {
            await client.query('ROLLBACK');
            console.error(`  ${collection.padEnd(24)} -> FAILED: ${err.message}`);
        }
    }

    await client.end();
    console.log('\nSeed complete.');
}

main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
