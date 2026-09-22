import logger from '../logger.js';
import SqliteDriver from './sqliteDriver.js';

let driver;

if (process.env.DATABASE_URL) {
    try {
        const { default: PgDriver } = await import('./pgDriver.js');
        driver = new PgDriver(process.env.DATABASE_URL);
        logger.info('Database driver: PostgreSQL');
    } catch (error) {
        logger.error({ err: error.message }, 'Failed to load PostgreSQL driver, falling back to SQLite');
        driver = new SqliteDriver();
    }
} else {
    driver = new SqliteDriver();
    logger.info('Database driver: SQLite (local development)');
}

export default driver;
