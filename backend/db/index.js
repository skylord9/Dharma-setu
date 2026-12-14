import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../logger.js';
import SqliteDriver from './sqliteDriver.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let driver;

const isTest = process.env.NODE_ENV === 'test' || process.argv.some(arg => arg.includes('test'));
const defaultSqlitePath = isTest
    ? (process.env.TEST_SQLITE_DB_PATH || path.join(__dirname, '../data/test_dharmasetu.db'))
    : (process.env.SQLITE_DB_PATH || path.join(__dirname, '../data/dharmasetu.db'));

if (process.env.DATABASE_URL && !isTest) {
    try {
        const { default: PgDriver } = await import('./pgDriver.js');
        driver = new PgDriver(process.env.DATABASE_URL);
        logger.info('Database driver: PostgreSQL');
    } catch (error) {
        logger.error({ err: error.message }, 'Failed to load PostgreSQL driver, falling back to SQLite');
        driver = new SqliteDriver(defaultSqlitePath);
    }
} else {
    driver = new SqliteDriver(defaultSqlitePath);
    logger.info(`Database driver: SQLite (${isTest ? 'test isolation' : 'local development'})`);
}

export default driver;
