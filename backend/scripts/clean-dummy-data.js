import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sqlite3 from 'sqlite3';

const apply = process.argv.includes('--apply');
const defaultDb = fileURLToPath(new URL('../data/dharmasetu.db', import.meta.url));
const dbPath = process.env.SQLITE_DB_PATH || defaultDb;
const fingerprints = JSON.parse(await readFile(new URL('./demo-satsang-fingerprints.json', import.meta.url), 'utf8'));
const tables = ['satsang_messages', 'posts', 'chat_rooms'];
const db = await new Promise((resolve, reject) => {
    const connection = new sqlite3.Database(dbPath, apply ? sqlite3.OPEN_READWRITE : sqlite3.OPEN_READONLY,
        error => error ? reject(error) : resolve(connection));
});
const all = (sql, params = []) => new Promise((resolve, reject) =>
    db.all(sql, params, (error, rows) => error ? reject(error) : resolve(rows)));
const run = (sql, params = []) => new Promise((resolve, reject) =>
    db.run(sql, params, error => error ? reject(error) : resolve()));

try {
    if (apply) await run('BEGIN IMMEDIATE');
    const available = new Set((await all("SELECT name FROM sqlite_master WHERE type = 'table'")).map(row => row.name));
    const matches = new Map();
    for (const table of tables) {
        if (!available.has(table)) continue;
        const hashes = new Set(fingerprints[table]);
        const rows = await all(`SELECT id, data FROM "${table}"`);
        matches.set(table, rows.filter(row => hashes.has(createHash('sha256').update(row.data).digest('hex'))));
    }

    // Preserve rooms containing any message that is not an exact demo match.
    if (matches.has('chat_rooms') && available.has('satsang_messages')) {
        const demoIds = new Set(matches.get('satsang_messages')?.map(row => row.id));
        const occupied = new Set((await all('SELECT id, data FROM satsang_messages'))
            .filter(row => !demoIds.has(row.id))
            .map(row => String(JSON.parse(row.data).roomId)));
        matches.set('chat_rooms', matches.get('chat_rooms').filter(row => !occupied.has(String(row.id))));
    }

    for (const [table, rows] of matches) {
        if (apply) for (const row of rows) await run(`DELETE FROM "${table}" WHERE id = ? AND data = ?`, [row.id, row.data]);
        console.log(`${table}: ${rows.length} ${apply ? 'demo rows removed' : 'exact demo matches'}`);
    }
    if (apply) await run('COMMIT');
} catch (error) {
    if (apply) await run('ROLLBACK').catch(() => {});
    throw error;
} finally {
    await new Promise((resolve, reject) => db.close(error => error ? reject(error) : resolve()));
}
