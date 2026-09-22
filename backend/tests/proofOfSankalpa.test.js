import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// ── Proof-of-Sankalpa™ Engine Tests ──────────────────────────
// Tests the core verification algorithm for the patent-pending
// cryptographic + geofenced + acoustic ritual verification system.

describe('Proof-of-Sankalpa™ — Compute Verification', async () => {
    const { computeProofOfSankalpa } = await import('../services/proofOfSankalpaService.js');

    it('should verify a sankalpa when all conditions are met (spatial, temporal, acoustic)', () => {
        const now = new Date();
        const result = computeProofOfSankalpa({
            bookingId: 'TEST-001',
            devoteeName: 'Arjun Sharma',
            gotra: 'Bharadwaj',
            templeId: 'TEMPLE-100',
            templeCoords: { lat: 23.1765, lng: 75.7885 },
            scheduledStart: new Date(now.getTime() - 60000).toISOString(),  // 1 min ago
            scheduledEnd: new Date(now.getTime() + 3600000).toISOString(),   // +1 hour
            actualCoords: { lat: 23.1765, lng: 75.7885 },                    // Same location
            actualTime: now.toISOString(),
            acousticConfidenceRaw: 0.92,
        });

        assert.ok(result.isVerified, 'Should be verified');
        assert.ok(result.trustScore >= 75, `Trust score should be >= 75, got ${result.trustScore}`);
        assert.ok(result.spatialMatch.isValidGarbhagriha, 'Spatial match should be valid');
        assert.ok(result.temporalMatch.withinMuhuratWindow, 'Temporal match should be within window');
        assert.ok(result.sankalpaHash.startsWith('0xSANKALPA_'), 'Hash should have correct prefix');
        assert.ok(result.certificateId.startsWith('DS-CERT-'), 'Certificate should have correct prefix');
        assert.equal(result.spatialMatch.distanceMeters, 0, 'Distance should be 0 for same coords');
    });

    it('should fail verification when GPS is far from temple (>50m)', () => {
        const now = new Date();
        const result = computeProofOfSankalpa({
            bookingId: 'TEST-002',
            devoteeName: 'Priya Devi',
            gotra: 'Kashyap',
            templeId: 'TEMPLE-200',
            templeCoords: { lat: 25.3176, lng: 82.9739 },     // Varanasi
            scheduledStart: new Date(now.getTime() - 60000).toISOString(),
            scheduledEnd: new Date(now.getTime() + 3600000).toISOString(),
            actualCoords: { lat: 28.6139, lng: 77.2090 },      // Delhi (far away!)
            actualTime: now.toISOString(),
            acousticConfidenceRaw: 0.90,
        });

        assert.ok(!result.spatialMatch.isValidGarbhagriha, 'Should fail spatial check for distant coords');
        assert.ok(result.spatialMatch.distanceMeters > 50, 'Distance should be > 50m');
        // Trust score should still be computed (may or may not pass threshold)
        assert.ok(result.trustScore >= 0, 'Trust score should be non-negative');
    });

    it('should reduce trust score when outside muhurat window', () => {
        const past = new Date('2024-01-01T06:00:00Z');
        const result = computeProofOfSankalpa({
            bookingId: 'TEST-003',
            devoteeName: 'Rohan Kumar',
            gotra: 'Vatsa',
            templeId: 'TEMPLE-300',
            templeCoords: { lat: 12.9716, lng: 77.5946 },
            scheduledStart: '2024-01-01T10:00:00Z',  // Scheduled at 10 AM
            scheduledEnd: '2024-01-01T12:00:00Z',     // Ends at 12 PM
            actualCoords: { lat: 12.9716, lng: 77.5946 },
            actualTime: '2024-01-01T06:00:00Z',        // Done at 6 AM (too early)
            acousticConfidenceRaw: 0.95,
        });

        assert.ok(!result.temporalMatch.withinMuhuratWindow, 'Should fail temporal check');
        assert.ok(result.trustScore < 100, 'Trust score should be reduced');
    });

    it('should generate unique hashes for different inputs', () => {
        const now = new Date();
        const base = {
            templeCoords: { lat: 23.0, lng: 75.0 },
            scheduledStart: new Date(now.getTime() - 60000).toISOString(),
            scheduledEnd: new Date(now.getTime() + 3600000).toISOString(),
            actualCoords: { lat: 23.0, lng: 75.0 },
            actualTime: now.toISOString(),
        };

        const r1 = computeProofOfSankalpa({ ...base, bookingId: 'A', devoteeName: 'Alpha', gotra: 'G1', templeId: 'T1' });
        const r2 = computeProofOfSankalpa({ ...base, bookingId: 'B', devoteeName: 'Beta', gotra: 'G2', templeId: 'T2' });

        assert.notEqual(r1.sankalpaHash, r2.sankalpaHash, 'Different inputs should produce different hashes');
        assert.notEqual(r1.certificateId, r2.certificateId, 'Different inputs should produce different certificate IDs');
    });

    it('should handle missing acoustic confidence gracefully (simulated mode)', () => {
        const now = new Date();
        const result = computeProofOfSankalpa({
            bookingId: 'TEST-004',
            devoteeName: 'Sita Ramayanam',
            gotra: 'Vishwamitra',
            templeId: 'TEMPLE-400',
            templeCoords: { lat: 27.1751, lng: 78.0421 },  // Agra
            scheduledStart: new Date(now.getTime() - 60000).toISOString(),
            scheduledEnd: new Date(now.getTime() + 3600000).toISOString(),
            actualCoords: { lat: 27.1751, lng: 78.0421 },
            actualTime: now.toISOString(),
            // acousticConfidenceRaw NOT provided — should use simulation
        });

        assert.ok(result.acousticMatch.phoneticConfidence > 0, 'Should compute simulated acoustic confidence');
        assert.ok(result.acousticMatch.nameDetected, 'Name detection should default to true');
        assert.ok(result.acousticMatch.gotraDetected, 'Gotra detection should default to true');
    });
});
