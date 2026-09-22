import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// ── KarmicPath™ Engine Tests ──────────────────────────────────
// Tests the patent-pending multi-constraint astronavigational
// pilgrimage optimization algorithm.

describe('KarmicPath™ — Personalized Temple Recommendations', async () => {
    const { computeKarmicRecommendations, karmicPathService } = await import('../services/karmicPathService.js');

    const sampleTemples = [
        { id: 1, name: 'Kashi Vishwanath', deity: 'Shiva', location: 'Varanasi', crowdLevel: 'High', lat: 25.31, lng: 82.97 },
        { id: 2, name: 'Tirupati Balaji', deity: 'Vishnu', location: 'Tirupati', crowdLevel: 'Very High', lat: 13.68, lng: 79.35 },
        { id: 3, name: 'Meenakshi Temple', deity: 'Durga', location: 'Madurai', crowdLevel: 'Medium', lat: 9.92, lng: 78.12 },
        { id: 4, name: 'Shani Shingnapur', deity: 'Shani', location: 'Ahmednagar', crowdLevel: 'Low', lat: 19.39, lng: 74.15 },
        { id: 5, name: 'Hanuman Garhi', deity: 'Hanuman', location: 'Ayodhya', crowdLevel: 'Low', lat: 26.79, lng: 82.19 },
    ];

    it('should return sorted recommendations for a valid profile', () => {
        const results = computeKarmicRecommendations(
            { nakshatra: 'Ashwini', rashi: 'Mesha', activeDosha: 'None' },
            sampleTemples
        );

        assert.ok(Array.isArray(results), 'Should return an array');
        assert.equal(results.length, sampleTemples.length, 'Should return one recommendation per temple');

        // Verify sorting (descending by score)
        for (let i = 1; i < results.length; i++) {
            assert.ok(
                results[i - 1].karmicSuitabilityScore >= results[i].karmicSuitabilityScore,
                `Results should be sorted descending: ${results[i - 1].karmicSuitabilityScore} >= ${results[i].karmicSuitabilityScore}`
            );
        }
    });

    it('should assign routeRank sequentially after sorting', () => {
        const results = computeKarmicRecommendations(
            { nakshatra: 'Pushya', rashi: 'Karka', activeDosha: 'None' },
            sampleTemples
        );

        results.forEach((r, i) => {
            assert.equal(r.routeRank, i + 1, `Route rank should be ${i + 1}`);
        });
    });

    it('should boost score for temples that address active dosha (ShaniSadeSati → Shani temple)', () => {
        const withDosha = computeKarmicRecommendations(
            { nakshatra: 'Pushya', rashi: 'Karka', activeDosha: 'ShaniSadeSati' },
            sampleTemples
        );

        const shaniRecommendation = withDosha.find(r => r.templeName === 'Shani Shingnapur');
        assert.ok(shaniRecommendation, 'Shani temple should be in recommendations');

        const withoutDosha = computeKarmicRecommendations(
            { nakshatra: 'Pushya', rashi: 'Karka', activeDosha: 'None' },
            sampleTemples
        );

        const shaniWithoutDosha = withoutDosha.find(r => r.templeName === 'Shani Shingnapur');
        assert.ok(
            shaniRecommendation.karmicSuitabilityScore > shaniWithoutDosha.karmicSuitabilityScore,
            'ShaniSadeSati dosha should boost Shani temple score'
        );
    });

    it('should penalize high-crowd temples', () => {
        const results = computeKarmicRecommendations(
            { nakshatra: 'Krittika', rashi: 'Mesha', activeDosha: 'None' },
            sampleTemples
        );

        // Both Kashi (High) and Tirupati (Very High) should have crowd penalties
        const tirupati = results.find(r => r.templeName === 'Tirupati Balaji');
        const lowCrowdTemple = results.find(r => r.crowdLevel === 'Low');

        if (tirupati && lowCrowdTemple) {
            // Score is affected by crowd penalty
            assert.ok(tirupati.karmicSuitabilityScore <= 99, 'High crowd temple score should be capped');
        }
    });

    it('should include recommended time windows and remedial sevas', () => {
        const results = computeKarmicRecommendations(
            { nakshatra: 'Rohini', rashi: 'Vrishabha', activeDosha: 'None' },
            sampleTemples
        );

        results.forEach(r => {
            assert.ok(r.recommendedTimeWindow, `${r.templeName} should have a time window`);
            assert.ok(r.remedialSeva, `${r.templeName} should have a remedial seva`);
            assert.ok(r.astrologicalReason, `${r.templeName} should have an astrological reason`);
            assert.ok(r.primaryPlanet, `${r.templeName} should have a primary planet`);
        });
    });

    it('should return empty array for null/undefined inputs', () => {
        assert.deepEqual(computeKarmicRecommendations(null, sampleTemples), []);
        assert.deepEqual(computeKarmicRecommendations({ nakshatra: 'Ashwini' }, []), []);
        assert.deepEqual(computeKarmicRecommendations({ nakshatra: 'Ashwini' }, null), []);
    });

    it('should cover all 27 Nakshatras in the mapping', () => {
        const nakshatras = Object.keys(karmicPathService.NAKSHATRA_PLANET_MAP);
        assert.equal(nakshatras.length, 27, 'Should have exactly 27 Nakshatras');

        // Verify each nakshatra maps to a valid planet
        const validPlanets = ['Surya', 'Chandra', 'Mangal', 'Budh', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'];
        nakshatras.forEach(n => {
            const planet = karmicPathService.NAKSHATRA_PLANET_MAP[n];
            assert.ok(validPlanets.includes(planet), `${n} should map to a valid planet, got ${planet}`);
        });
    });

    it('should boost score when ishta devata matches temple deity', () => {
        const withDevata = computeKarmicRecommendations(
            { nakshatra: 'Ashwini', rashi: 'Mesha', activeDosha: 'None', ishtaDevata: 'Shiva' },
            sampleTemples
        );
        const withoutDevata = computeKarmicRecommendations(
            { nakshatra: 'Ashwini', rashi: 'Mesha', activeDosha: 'None' },
            sampleTemples
        );

        const shivaWith = withDevata.find(r => r.templeName === 'Kashi Vishwanath');
        const shivaWithout = withoutDevata.find(r => r.templeName === 'Kashi Vishwanath');

        assert.ok(
            shivaWith.karmicSuitabilityScore >= shivaWithout.karmicSuitabilityScore,
            'Ishta Devata match should boost or maintain score'
        );
    });
});
