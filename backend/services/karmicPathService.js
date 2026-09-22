/**
 * KARMICPATH™ ENGINE — Backend Service
 * 
 * Server-side implementation of the patent-pending multi-constraint
 * astronavigational pilgrimage optimization algorithm.
 * 
 * Mirrors the frontend engine (karmicPathEngine.ts) but integrates
 * with the temple repository for live data and can be called via API.
 * 
 * © 2026 Dharma Setu Technologies. Patent Pending.
 */

import logger from '../logger.js';

// ── Nakshatra → Ruling Planet Map (Vedic Astrology) ──────────
const NAKSHATRA_PLANET_MAP = {
    'Ashwini': 'Ketu', 'Bharani': 'Shukra', 'Krittika': 'Surya', 'Rohini': 'Chandra',
    'Mrigashira': 'Mangal', 'Ardra': 'Rahu', 'Punarvasu': 'Guru', 'Pushya': 'Shani',
    'Ashlesha': 'Budh', 'Magha': 'Ketu', 'Purva Phalguni': 'Shukra', 'Uttara Phalguni': 'Surya',
    'Hasta': 'Chandra', 'Chitra': 'Mangal', 'Swati': 'Rahu', 'Vishakha': 'Guru',
    'Anuradha': 'Shani', 'Jyeshtha': 'Budh', 'Mula': 'Ketu', 'Purva Ashadha': 'Shukra',
    'Uttara Ashadha': 'Surya', 'Shravana': 'Chandra', 'Dhanishta': 'Mangal', 'Shatabhisha': 'Rahu',
    'Purva Bhadrapada': 'Guru', 'Uttara Bhadrapada': 'Shani', 'Revati': 'Budh',
};

// ── Planetary Friendship Matrix (Vedic Jyotish) ──────────────
const FRIENDLY_PAIRS = {
    'Surya':  ['Chandra', 'Mangal', 'Guru'],
    'Chandra': ['Surya', 'Budh'],
    'Mangal': ['Surya', 'Chandra', 'Guru'],
    'Budh':   ['Surya', 'Shukra'],
    'Guru':   ['Surya', 'Chandra', 'Mangal'],
    'Shukra': ['Budh', 'Shani'],
    'Shani':  ['Budh', 'Shukra'],
    'Rahu':   ['Shukra', 'Shani'],
    'Ketu':   ['Mangal', 'Guru'],
};

// ── Deity → Primary Planet Mapping ───────────────────────────
const DEITY_PLANET_MAP = {
    'Shiva':       'Chandra',
    'Vishnu':      'Surya',
    'Hanuman':     'Mangal',
    'Ganesha':     'Budh',
    'Lakshmi':     'Shukra',
    'Durga':       'Mangal',
    'Krishna':     'Chandra',
    'Rama':        'Surya',
    'Saraswati':   'Guru',
    'Kali':        'Rahu',
    'Kartikeya':   'Mangal',
    'Navagraha':   'Shani',
    'Surya':       'Surya',
    'Shani':       'Shani',
    'Rahu':        'Rahu',
    'Ketu':        'Ketu',
};

// ── Dosha → Remedial Planet Mapping ──────────────────────────
const DOSHA_REMEDIAL_PLANETS = {
    'RahuKetu':       ['Rahu', 'Ketu'],
    'KalaSarpa':      ['Rahu', 'Ketu', 'Shani'],
    'ShaniSadeSati':  ['Shani'],
    'MangalDosha':    ['Mangal'],
};

/**
 * Calculate Astral Harmony Score between a user's Nakshatra
 * and a temple's primary planetary energy.
 * 
 * @param {string} userNakshatra - User's birth nakshatra
 * @param {string} templePlanet  - Temple's ruling planet
 * @returns {number} Score between 50-98
 */
function calculateAstralHarmony(userNakshatra, templePlanet) {
    const ruler = NAKSHATRA_PLANET_MAP[userNakshatra] || 'Surya';
    
    if (ruler === templePlanet) return 98; // Direct ruling match
    
    const friends = FRIENDLY_PAIRS[ruler] || [];
    if (friends.includes(templePlanet)) return 85;  // Friendly alignment
    
    return 65; // Neutral
}

/**
 * Derive a planet for a temple based on its deity.
 */
function deriveTemplePlanet(temple) {
    if (!temple.deity) return 'Surya';
    
    // Check direct match
    for (const [deity, planet] of Object.entries(DEITY_PLANET_MAP)) {
        if (temple.deity.toLowerCase().includes(deity.toLowerCase())) {
            return planet;
        }
    }
    return 'Surya'; // Default
}

/**
 * Generate recommended time window based on planet.
 */
function getRecommendedTimeWindow(planet) {
    const windows = {
        'Surya':   '06:00 AM – 08:30 AM (Brahma Muhurat)',
        'Chandra': '05:30 PM – 07:30 PM (Sandhya Aarti)',
        'Mangal':  '06:30 AM – 08:00 AM (Mangal Bela)',
        'Budh':    '09:00 AM – 11:00 AM (Abhijit Muhurat)',
        'Guru':    '07:00 AM – 09:00 AM (Guru Hora)',
        'Shukra':  '04:00 PM – 06:00 PM (Shukra Hora)',
        'Shani':   '05:00 AM – 07:00 AM (Shani Prahara)',
        'Rahu':    '03:00 PM – 04:30 PM (Rahu Kala — offerings for pacification)',
        'Ketu':    '10:00 AM – 11:30 AM (Ketu Shanti Window)',
    };
    return windows[planet] || '09:00 AM – 11:30 AM (Abhijit Muhurat)';
}

/**
 * Generate recommended remedial seva based on planet.
 */
function getRemedialSeva(planet) {
    const sevas = {
        'Surya':   'Surya Namaskara & Aditya Hridaya Path',
        'Chandra': 'Chandra Archana & Shiva Abhishekam',
        'Mangal':  'Hanuman Chalisa Path & Mangal Archana',
        'Budh':    'Vishnu Sahasranama & Budh Graha Shanti',
        'Guru':    'Brihaspati Stotram & Dakshinamurthy Archana',
        'Shukra':  'Lakshmi Pooja & Shukra Kavacham',
        'Shani':   'Tila Abhishekam & Shani Stotra Path',
        'Rahu':    'Kala Sarpa Shanti Pooja & Rahu Stotra',
        'Ketu':    'Ganesha Homa & Ketu Shanti Pooja',
    };
    return sevas[planet] || 'Special VIP Archana & Prasad Seva';
}

/**
 * Core Algorithm: KarmicPath Multi-Constraint Optimization
 * 
 * Generates personalized temple recommendations for yatra planning
 * based on the devotee's astrological profile.
 * 
 * @param {Object} profile - { nakshatra, rashi, ishtaDevata, activeDosha }
 * @param {Array}  temples - Array of temple objects from the repository
 * @returns {Array} Sorted recommendations with suitability scores
 */
export function computeKarmicRecommendations(profile, temples) {
    if (!profile || !profile.nakshatra || !temples || temples.length === 0) {
        return [];
    }

    const recommendations = temples.map((temple) => {
        const templePlanet = deriveTemplePlanet(temple);

        // 1. Base Astral Harmony
        let score = calculateAstralHarmony(profile.nakshatra, templePlanet);

        // 2. Dosha Remedial Boost (+15 if temple addresses active dosha)
        if (profile.activeDosha && profile.activeDosha !== 'None') {
            const remedialPlanets = DOSHA_REMEDIAL_PLANETS[profile.activeDosha] || [];
            if (remedialPlanets.includes(templePlanet)) {
                score += 15;
            }
        }

        // 3. Ishta Devata Alignment (+10 if temple deity matches user's ishta devata)
        if (profile.ishtaDevata && temple.deity) {
            if (temple.deity.toLowerCase().includes(profile.ishtaDevata.toLowerCase())) {
                score += 10;
            }
        }

        // 4. Crowd Penalty (reduce score for very crowded temples)
        const crowdPenalty = {
            'Low': 0, 'Medium': 5, 'High': 12, 'Very High': 20,
        };
        score -= crowdPenalty[temple.crowdLevel] || 0;

        // Normalize
        score = Math.max(10, Math.min(99, Math.round(score)));

        // 5. Generate recommendation metadata
        const reason = score >= 90
            ? `Exceptional planetary alignment with your birth Nakshatra (${profile.nakshatra}). ${templePlanet} energy harmonizes perfectly.`
            : score >= 80
            ? `Strong alignment with ${templePlanet} planetary energy. Beneficial for your ${profile.nakshatra} Nakshatra.`
            : `Moderate alignment. Visit during the recommended window for optimal spiritual benefit.`;

        return {
            templeId:               String(temple.id),
            templeName:             temple.name,
            templeLocation:         temple.location || '',
            deity:                  temple.deity || '',
            primaryPlanet:          templePlanet,
            karmicSuitabilityScore: score,
            recommendedTimeWindow:  getRecommendedTimeWindow(templePlanet),
            astrologicalReason:     reason,
            remedialSeva:           getRemedialSeva(templePlanet),
            crowdLevel:             temple.crowdLevel || 'Low',
        };
    });

    // Sort by highest Karmic Suitability Score
    recommendations.sort((a, b) => b.karmicSuitabilityScore - a.karmicSuitabilityScore);

    // Assign route ranks after sorting
    recommendations.forEach((r, i) => { r.routeRank = i + 1; });

    logger.info({
        nakshatra:   profile.nakshatra,
        dosha:       profile.activeDosha || 'None',
        topTemple:   recommendations[0]?.templeName,
        topScore:    recommendations[0]?.karmicSuitabilityScore,
        totalResult: recommendations.length,
    }, '[KarmicPath] Recommendations computed');

    return recommendations;
}

export const karmicPathService = {
    computeKarmicRecommendations,
    NAKSHATRA_PLANET_MAP,
};
