#!/usr/bin/env node
/**
 * Apply schema.sql to the PostgreSQL database in DATABASE_URL.
 *
 * Usage:
 *   npm run db:migrate            # apply schema (idempotent)
 *   npm run db:reset              # drop public schema first, then apply
 *
 * The script is intentionally minimal — it executes schema.sql which uses
 * `CREATE TABLE IF NOT EXISTS` everywhere, so re-running is safe.
 */

import { readFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pg from 'pg';

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
    const url = process.env.DATABASE_URL;
    if (!url) {
        console.error('ERROR: DATABASE_URL is not set. Configure it in .env first.');
        process.exit(1);
    }

    const reset = process.argv.includes('--reset');
    const useSsl = process.env.PGSSL === 'require'
        || (process.env.NODE_ENV === 'production' && /sslmode=require/.test(url));

    const client = new Client({
        connectionString: url,
        ssl: useSsl ? true : false,
    });

    await client.connect();
    console.log(`Connected to database (driver=postgres, ssl=${!!useSsl}).`);

    if (reset) {
        console.log('--reset specified: dropping public schema and recreating.');
        await client.query('DROP SCHEMA IF EXISTS public CASCADE');
        await client.query('CREATE SCHEMA public');
        await client.query('GRANT ALL ON SCHEMA public TO PUBLIC');
    }

    const schemaPath = join(__dirname, 'schema.sql');
    const sql = await readFile(schemaPath, 'utf8');

    console.log(`Applying schema from ${schemaPath} ...`);
    await client.query(sql);
    console.log('Schema applied successfully.');

    const { rows } = await client.query(`
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        ORDER BY table_name
    `);
    console.log(`\nTables in database (${rows.length}):`);
    for (const r of rows) console.log(`  - ${r.table_name}`);

    await client.end();
    console.log('\nMigration complete.');
}

main().catch((err) => {
    console.error('Migration failed:', err);
    process.exit(1);
});
