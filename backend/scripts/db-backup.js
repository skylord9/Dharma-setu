import fs from 'fs';
import path from 'path';
import { exec, execFile } from 'child_process';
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
            execFile('pg_dump', [dbUrl, '-f', sqlPath], (error) => {
                if (error) {
                    logger.error({ error: error.message }, '[Maintenance] PostgreSQL backup failed');
                    return reject(error);
                }
                logger.info({ sqlPath }, '[Maintenance] PostgreSQL backup completed successfully');
                pruneBackups(10);
                resolve({ success: true, type: 'postgres', path: sqlPath, timestamp });
            });
        });
    } else {
        // SQLite + JSON Backup
        const backupResult = { success: true, type: 'json', path: backupPath, timestamp, artifacts: [] };

        // 1. SQLite database file backup (if exists)
        const sqliteDbPath = path.join(__dirname, '..', 'data', 'dharmasetu.db');
        if (fs.existsSync(sqliteDbPath)) {
            const sqliteBackupPath = path.join(BACKUP_DIR, `dharmasetu_${timestamp}.db`);
            fs.copyFileSync(sqliteDbPath, sqliteBackupPath);
            backupResult.artifacts.push({ type: 'sqlite', path: sqliteBackupPath });
            logger.info({ sqliteBackupPath }, '[Maintenance] SQLite database backup completed');
        }

        // 2. JSON collections dump
        const candidateDirs = [
            path.join(__dirname, '..', 'data'),
            path.join(__dirname, '..', 'database')
        ];
        const activeDir = candidateDirs.find(d => fs.existsSync(d)) || candidateDirs[0];

        const collections = fs.existsSync(activeDir)
            ? fs.readdirSync(activeDir).filter(f => f.endsWith('.json'))
            : [];

        const fullDump = {};
        for (const file of collections) {
            const collectionName = file.replace('.json', '');
            const filePath = path.join(activeDir, file);
            try {
                fullDump[collectionName] = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            } catch (e) {
                logger.warn({ file }, 'Failed to parse JSON collection for backup');
            }
        }

        fs.writeFileSync(backupPath, JSON.stringify(fullDump, null, 2), 'utf8');
        backupResult.artifacts.push({ type: 'json', path: backupPath });
        logger.info({ backupPath, collectionsCount: collections.length }, '[Maintenance] JSON Database backup completed successfully');

        // Prune old backups (keep latest 10)
        pruneBackups(10);

        return backupResult;
    }
};

/**
 * Prunes backups keeping only the N most recent files.
 */
export const pruneBackups = (keepCount = 10) => {
    if (!fs.existsSync(BACKUP_DIR)) return;
    try {
        const files = fs.readdirSync(BACKUP_DIR)
            .map(file => {
                const filePath = path.join(BACKUP_DIR, file);
                return { file, filePath, mtime: fs.statSync(filePath).mtime.getTime() };
            })
            .sort((a, b) => b.mtime - a.mtime);

        if (files.length > keepCount) {
            const toDelete = files.slice(keepCount);
            for (const item of toDelete) {
                fs.unlinkSync(item.filePath);
                logger.info({ file: item.file }, '[Maintenance] Pruned old backup file');
            }
        }
    } catch (err) {
        logger.warn({ err: err.message }, '[Maintenance] Failed to prune old backups');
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
