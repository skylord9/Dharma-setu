/**
 * Database entrypoint. Backwards-compatible re-export of the dual-driver
 * database (JSON files for dev, PostgreSQL for production).
 *
 * Set DATABASE_URL in .env to switch to the PostgreSQL driver. The full schema
 * lives in `backend/scripts/schema.sql`. A one-time importer is provided at
 * `backend/scripts/seed-from-json.js` to copy existing JSON content into PG.
 */
export { default } from './db/index.js';
