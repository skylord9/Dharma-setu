import test from 'node:test';
import assert from 'node:assert/strict';

import { createBackup, listBackups } from '../scripts/db-backup.js';
import { runDisasterRecoveryAudit } from '../scripts/disaster-recovery.js';
import { runSecurityPatchAudit } from '../scripts/security-audit.js';
import { featureFlags } from '../services/featureFlags.js';

test('Maintenance - Database Backup & List Operations', async () => {
    const backupResult = await createBackup();
    assert.ok(backupResult);
    assert.ok(backupResult.success);
    assert.ok(backupResult.path);

    const backupsList = listBackups();
    assert.ok(Array.isArray(backupsList));
    assert.ok(backupsList.length > 0);
});

test('Maintenance - Disaster Recovery Audit', async () => {
    const auditReport = await runDisasterRecoveryAudit();
    assert.ok(auditReport);
    assert.ok(auditReport.timestamp);
    assert.ok(Array.isArray(auditReport.checks));
    assert.ok(auditReport.checks.length >= 3);
});

test('Maintenance - Security Patch Audit', async () => {
    const securityReport = await runSecurityPatchAudit();
    assert.ok(securityReport);
    assert.ok(securityReport.totalDependencies > 0);
    assert.ok(Array.isArray(securityReport.criticalDependenciesChecked));
});

test('Maintenance - Feature Flags & Maintenance Mode Middleware', () => {
    // 1. Initial State
    assert.equal(featureFlags.isEnabled('MAINTENANCE_MODE'), false);

    // 2. Toggle Feature Flag
    featureFlags.setFlag('MAINTENANCE_MODE', true);
    assert.equal(featureFlags.isEnabled('MAINTENANCE_MODE'), true);

    // 3. Test Maintenance Middleware
    const middleware = featureFlags.maintenanceMiddleware();
    const mockReq = { path: '/api/temples' };
    const mockRes = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; return this; }
    };

    let nextCalled = false;
    middleware(mockReq, mockRes, () => { nextCalled = true; });

    assert.equal(nextCalled, false, 'Non-admin request should be blocked during maintenance mode');
    assert.equal(mockRes.statusCode, 530);

    // Reset Maintenance Mode
    featureFlags.setFlag('MAINTENANCE_MODE', false);
});
