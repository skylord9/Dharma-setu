import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import db from '../db.js';
import { listBackups } from './db-backup.js';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const runDisasterRecoveryAudit = async () => {
    const report = {
        timestamp: new Date().toISOString(),
        status: 'PASSED',
        checks: []
    };

    // Check 1: Database Health Probe
    try {
        const dbHealth = await db.healthCheck();
        const healthy = !!dbHealth?.healthy;
        report.checks.push({
            name: 'Database Health Check',
            status: healthy ? 'PASSED' : 'FAILED',
            details: dbHealth
        });
        if (!healthy) report.status = 'FAILED';
    } catch (e) {
        report.checks.push({
            name: 'Database Health Check',
            status: 'FAILED',
            error: e.message
        });
        report.status = 'FAILED';
    }

    // Check 2: Backup Availability & Integrity
    const backups = listBackups();
    if (backups.length === 0) {
        report.checks.push({
            name: 'Backup Availability Check',
            status: 'WARNING',
            details: 'No existing backups found in backups/ directory'
        });
    } else {
        const latest = backups[backups.length - 1];
        const isNonEmpty = latest.sizeBytes > 0;
        report.checks.push({
            name: 'Backup Integrity Check',
            status: isNonEmpty ? 'PASSED' : 'FAILED',
            latestBackup: latest.filename,
            sizeBytes: latest.sizeBytes
        });
        if (!isNonEmpty) report.status = 'FAILED';
    }

    // Check 3: Essential Tables Readability
    try {
        const temples = await db.read('temples');
        const poojas = await db.read('poojas');
        const isDataIntact = Array.isArray(temples) && temples.length > 0 && Array.isArray(poojas);
        report.checks.push({
            name: 'Data Integrity & Schema Check',
            status: isDataIntact ? 'PASSED' : 'FAILED',
            templeCount: temples.length,
            poojaCount: poojas.length
        });
        if (!isDataIntact) report.status = 'FAILED';
    } catch (e) {
        report.checks.push({
            name: 'Data Integrity & Schema Check',
            status: 'FAILED',
            error: e.message
        });
        report.status = 'FAILED';
    }

    // Check 4: Environmental Secrets Verification
    const hasJwtSecret = !!process.env.JWT_SECRET;
    report.checks.push({
        name: 'Critical Security Environment Check',
        status: hasJwtSecret ? 'PASSED' : 'FAILED',
        jwtConfigured: hasJwtSecret
    });
    if (!hasJwtSecret) report.status = 'FAILED';

    logger.info({ report }, '[Maintenance] Disaster Recovery Audit Completed');
    return report;
};

// Run if executed directly from CLI
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    runDisasterRecoveryAudit()
        .then(report => {
            console.log('🩺 Disaster Recovery Audit Report:', JSON.stringify(report, null, 2));
            process.exit(report.status === 'FAILED' ? 1 : 0);
        })
        .catch(err => {
            console.error('❌ Disaster Recovery Audit Failed:', err);
            process.exit(1);
        });
}
