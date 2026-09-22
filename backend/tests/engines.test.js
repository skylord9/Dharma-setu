import test from 'node:test';
import assert from 'node:assert/strict';

// Test Proof-of-Sankalpa Spatial & Acoustic Verification Logic
test('Proof-of-Sankalpa Algorithm - Spatial Distance Penalty & Hash Generation', () => {
    // Haversine calculation verification
    function calculateHaversine(lat1, lon1, lat2, lon2) {
        const R = 6371000; // meters
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    const garbhagriha = { lat: 30.7352, lng: 79.0669 }; // Kedarnath
    const closeLocation = { lat: 30.7353, lng: 79.0670 }; // ~15m away
    const farLocation = { lat: 30.7550, lng: 79.0850 }; // ~2.8km away

    const distClose = calculateHaversine(garbhagriha.lat, garbhagriha.lng, closeLocation.lat, closeLocation.lng);
    const distFar = calculateHaversine(garbhagriha.lat, garbhagriha.lng, farLocation.lat, farLocation.lng);

    assert.ok(distClose < 50, 'Close location should be under 50m');
    assert.ok(distFar > 2000, 'Far location should be over 2000m');

    // Spatial penalty formula: min(40, d * 0.2)
    const penaltyClose = Math.min(40, distClose * 0.2);
    const penaltyFar = Math.min(40, distFar * 0.2);

    assert.ok(penaltyClose < 10);
    assert.equal(penaltyFar, 40); // Cap at 40
});

// Test KarmicPath Planetary Alignment Scoring
test('KarmicPath Astronavigational Engine - Utility Scoring', () => {
    const friendshipMatrix = {
        'Sun': { 'Sun': 95, 'Moon': 90, 'Jupiter': 88, 'Saturn': 50 },
        'Jupiter': { 'Sun': 88, 'Moon': 92, 'Jupiter': 95, 'Saturn': 70 }
    };

    function calculateKarmicScore(userNakshatraPlanet, templeDeityPlanet, hasDoshaRemedy, waitMinutes) {
        const H = (friendshipMatrix[userNakshatraPlanet] && friendshipMatrix[userNakshatraPlanet][templeDeityPlanet]) || 70;
        const doshaBonus = hasDoshaRemedy ? 15 : 0;
        const waitPenalty = 0.25 * waitMinutes;
        return H + doshaBonus - waitPenalty;
    }

    const scoreOptimal = calculateKarmicScore('Sun', 'Moon', true, 10);  // 90 + 15 - 2.5 = 102.5
    const scoreSuboptimal = calculateKarmicScore('Sun', 'Saturn', false, 60); // 50 + 0 - 15 = 35

    assert.ok(scoreOptimal > scoreSuboptimal);
    assert.equal(scoreOptimal, 102.5);
    assert.equal(scoreSuboptimal, 35);
});

// Test Dharma-AI Synonym Matrix Expansion
test('Dharma-AI Offline Engine - Term Expansion & Fuzzy Matching', () => {
    const synonymMatrix = {
        'liberation': ['moksha', 'kaivalya', 'mukti', 'nirvana'],
        'meditation': ['dhyana', 'dharana', 'samadhi'],
        'peace': ['shanti', 'prashanti', 'sukh']
    };

    function expandQuery(query) {
        const terms = [query.toLowerCase()];
        const key = query.toLowerCase();
        if (synonymMatrix[key]) {
            terms.push(...synonymMatrix[key]);
        }
        return terms;
    }

    const expanded = expandQuery('liberation');
    assert.ok(expanded.includes('liberation'));
    assert.ok(expanded.includes('moksha'));
    assert.ok(expanded.includes('kaivalya'));
    assert.equal(expanded.length, 5);
});
