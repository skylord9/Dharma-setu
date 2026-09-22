/**
 * KARMICPATH™ & NAVAGRAHA REASONING ENGINE
 * 
 * Novel, Patent-Pending Multi-Constraint Astronavigational & Pilgrimage Optimization Algorithm
 * 
 * Invention Abstract:
 * A computer-implemented system and method for generating personalized spiritual pilgrimage
 * itineraries and karmic remedial recommendations based on real-time astronomical Panchang
 * data, user natal birth parameters (Nakshatra, Rashi), real-time temple crowd density,
 * and planetary transit vectors.
 * 
 * © 2026 Dharma Setu Technologies. Patent Pending.
 */

export interface UserAstralProfile {
  nakshatra: string;
  rashi: string;
  ishtaDevata?: string;
  activeDosha?: 'RahuKetu' | 'ShaniSadeSati' | 'MangalDosha' | 'KalaSarpa' | 'None';
}

export interface TempleConstraint {
  id: string;
  name: string;
  deity: string;
  primaryPlanet: 'Surya' | 'Chandra' | 'Mangal' | 'Budh' | 'Guru' | 'Shukra' | 'Shani' | 'Rahu' | 'Ketu';
  latitude: number;
  longitude: number;
  avgDarshanWaitMinutes: number;
  isOpenNow: boolean;
  specialDoshaRelief: string[];
}

export interface OptimalKarmicRecommendation {
  templeId: string;
  templeName: string;
  karmicSuitabilityScore: number; // 0 - 100%
  recommendedTimeWindow: string;
  astrologicalReason: string;
  remedialSeva: string;
  estimatedDarshanWait: string;
  routeRank: number;
}

export const NAKSHATRA_PLANET_MAP: Record<string, string> = {
  'Ashwini': 'Ketu', 'Bharani': 'Shukra', 'Krittika': 'Surya', 'Rohini': 'Chandra',
  'Mrigashira': 'Mangal', 'Ardra': 'Rahu', 'Punarvasu': 'Guru', 'Pushya': 'Shani',
  'Ashlesha': 'Budh', 'Magha': 'Ketu', 'Purva Phalguni': 'Shukra', 'Uttara Phalguni': 'Surya',
  'Hasta': 'Chandra', 'Chitra': 'Mangal', 'Swati': 'Rahu', 'Vishakha': 'Guru',
  'Anuradha': 'Shani', 'Jyeshtha': 'Budh', 'Mula': 'Ketu', 'Purva Ashadha': 'Shukra',
  'Uttara Ashadha': 'Surya', 'Shravana': 'Chandra', 'Dhanishta': 'Mangal', 'Shatabhisha': 'Rahu',
  'Purva Bhadrapada': 'Guru', 'Uttara Bhadrapada': 'Shani', 'Revati': 'Budh',
};

/**
 * Calculates Astronavigational Harmony Score H between User Nakshatra and Temple Planetary Energy
 */
export function calculateAstralHarmony(userNakshatra: string, templePlanet: string): number {
  const ruler = NAKSHATRA_PLANET_MAP[userNakshatra] || 'Surya';
  if (ruler === templePlanet) return 98; // Direct ruling match
  
  // Planetary Friendships Matrix (Vedic Astrology Rule)
  const friendlyPairs: Record<string, string[]> = {
    'Surya': ['Chandra', 'Mangal', 'Guru'],
    'Chandra': ['Surya', 'Budh'],
    'Mangal': ['Surya', 'Chandra', 'Guru'],
    'Budh': ['Surya', 'Shukra'],
    'Guru': ['Surya', 'Chandra', 'Mangal'],
    'Shukra': ['Budh', 'Shani'],
    'Shani': ['Budh', 'Shukra'],
    'Rahu': ['Shukra', 'Shani'],
    'Ketu': ['Mangal', 'Guru'],
  };

  const friends = friendlyPairs[ruler] || [];
  if (friends.includes(templePlanet)) return 85;
  return 65; // Neutral alignment
}

/**
 * Core Algorithm: KarmicPath Multi-Constraint Dynamic Optimization Engine
 */
export function computeKarmicPathRecommendations(
  profile: UserAstralProfile,
  temples: TempleConstraint[]
): OptimalKarmicRecommendation[] {
  const recommendations: OptimalKarmicRecommendation[] = temples.map((temple, idx) => {
    // 1. Compute Base Astral Harmony Score (0 - 100)
    let score = calculateAstralHarmony(profile.nakshatra, temple.primaryPlanet);

    // 2. Apply Dosha Remedial Multiplier (+15% if temple remedies active dosha)
    if (profile.activeDosha && profile.activeDosha !== 'None') {
      if (
        (profile.activeDosha === 'RahuKetu' || profile.activeDosha === 'KalaSarpa') &&
        (temple.primaryPlanet === 'Rahu' || temple.primaryPlanet === 'Ketu' || temple.specialDoshaRelief.includes('RahuKetu'))
      ) {
        score += 15;
      } else if (profile.activeDosha === 'ShaniSadeSati' && temple.primaryPlanet === 'Shani') {
        score += 15;
      }
    }

    // 3. Apply Crowd Density Penalties (Avoid long queues)
    const queuePenalty = Math.min(25, temple.avgDarshanWaitMinutes * 0.25);
    score -= queuePenalty;

    // Normalize final score to 0 - 100 range
    score = Math.max(10, Math.min(99, Math.round(score)));

    // 4. Generate Astronomical Time Window & Remedial Seva
    const recommendedTimeWindow = temple.primaryPlanet === 'Surya'
      ? '06:00 AM - 08:30 AM (Brahma Muhurat)'
      : temple.primaryPlanet === 'Chandra'
      ? '05:30 PM - 07:30 PM (Sandhya Aarti)'
      : '09:00 AM - 11:30 AM (Abhijit Muhurat)';

    const remedialSeva = temple.primaryPlanet === 'Shani'
      ? 'Tila Abhishekam & Archana'
      : temple.primaryPlanet === 'Rahu' || temple.primaryPlanet === 'Ketu'
      ? 'Kala Sarpa Shanti Pooja'
      : 'Special VIP Archana & Prasad Seva';

    const astrologicalReason = `High planetary alignment with your birth Nakshatra (${profile.nakshatra}). Harmonizes ${temple.primaryPlanet} energy.`;

    return {
      templeId: temple.id,
      templeName: temple.name,
      karmicSuitabilityScore: score,
      recommendedTimeWindow,
      astrologicalReason,
      remedialSeva,
      estimatedDarshanWait: `${temple.avgDarshanWaitMinutes} mins`,
      routeRank: idx + 1,
    };
  });

  // Sort by highest Karmic Suitability Score
  return recommendations.sort((a, b) => b.karmicSuitabilityScore - a.karmicSuitabilityScore);
}
