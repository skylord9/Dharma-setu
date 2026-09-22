import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BACKUP_DIR = path.join(__dirname, '..', 'backups');

// Ensure backups directory exists
if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
}

export const createBackup = async () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = `backup_${timestamp}.json`;
    const backupPath = path.join(BACKUP_DIR, backupFileName);

    logger.info({ backupPath }, '[Maintenance] Starting database backup...');

    const dbUrl = process.env.DATABASE_URL;

    if (dbUrl && dbUrl.startsWith('postgres')) {
        // PostgreSQL Backup via pg_dump
        const sqlPath = path.join(BACKUP_DIR, `postgres_backup_${timestamp}.sql`);
        return new Promise((resolve, reject) => {
            exec(`pg_dump "${dbUrl}" > "${sqlPath}"`, (error) => {
                if (error) {
                    logger.error({ error: error.message }, '[Maintenance] PostgreSQL backup failed');
                    return reject(error);
                }
                logger.info({ sqlPath }, '[Maintenance] PostgreSQL backup completed successfully');
                resolve({ success: true, type: 'postgres', path: sqlPath, timestamp });
            });
        });
    } else {
        // JSON / SQLite Baseline Backup
        const dbDir = path.join(__dirname, '..', 'database');
        const collections = fs.readdirSync(dbDir).filter(f => f.endsWith('.json'));

        const fullDump = {};
        for (const file of collections) {
            const collectionName = file.replace('.json', '');
            const filePath = path.join(dbDir, file);
            try {
                fullDump[collectionName] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            } catch (e) {
                logger.warn({ file }, 'Failed to parse JSON collection for backup');
            }
        }

        fs.writeFileSync(backupPath, JSON.stringify(fullDump, null, 2), 'utf8');
        logger.info({ backupPath, collectionsCount: collections.length }, '[Maintenance] JSON Database backup completed successfully');
        return { success: true, type: 'json', path: backupPath, timestamp };
    }
};

export const listBackups = () => {
    if (!fs.existsSync(BACKUP_DIR)) return [];
    return fs.readdirSync(BACKUP_DIR).map(file => {
        const filePath = path.join(BACKUP_DIR, file);
        const stats = fs.statSync(filePath);
        return {
            filename: file,
            sizeBytes: stats.size,
            created: stats.birthtime,
            path: filePath
        };
    });
};

// Run if executed directly from CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    createBackup()
        .then(result => {
            console.log('✅ Backup operation completed:', result);
            process.exit(0);
        })
        .catch(err => {
            console.error('❌ Backup operation failed:', err);
            process.exit(1);
        });
}
