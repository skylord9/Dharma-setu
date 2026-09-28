const fs = require('fs');
const path = require('path');

const src = fs.readFileSync('frontend/src/constants.ts', 'utf8');
const lines = src.split('\n');

fs.mkdirSync('frontend/src/data', { recursive: true });

// --- data/i18n.ts: lines 4-813 (I18N_EN, I18N_HI, I18N_TE, I18N_DATA) ---
const i18nHeader = `import { Language, I18nContent } from '../types';\n\n`;
const i18nBody = lines.slice(3, 814).join('\n') + '\n';
fs.writeFileSync('frontend/src/data/i18n.ts', i18nHeader + i18nBody);
console.log('data/i18n.ts created');

// --- data/slokas.ts: lines 815-832 (SLOKA_DATA) ---
const slokaHeader = `import { Sloka, Language } from '../types';\n\n`;
const slokaBody = lines.slice(815, 832).join('\n') + '\n';
fs.writeFileSync('frontend/src/data/slokas.ts', slokaHeader + slokaBody);
console.log('data/slokas.ts created');

// --- config.ts: lines 833-end (CHANTS, TESTIMONIALS, DARSHAN, CHAKRA, etc) ---
const configHeader = `import { Testimonial, DarshanTier, DonationOption, Chant, ChakraTheme, Achievement, ChakraName, Badge, Language } from './types';\n\n`;
const configBody = lines.slice(833).join('\n') + '\n';
fs.writeFileSync('frontend/src/config.ts', configHeader + configBody);
console.log('config.ts created');

// --- Reduce constants.ts to a barrel re-export file ---
const barrel = `// Barrel re-export file. Original content has been split into:
//   - data/i18n.ts (I18N_DATA)
//   - data/slokas.ts (SLOKA_DATA)
//   - config.ts (app config constants)
// All existing imports from './constants' continue to work.

export { I18N_DATA } from './data/i18n';
export { SLOKA_DATA } from './data/slokas';
export {
    CHANTS_DATA,
    CHANTING_BADGES_DATA,
    TESTIMONIALS_DATA,
    DARSHAN_TIERS,
    DARSHAN_TIME_SLOTS,
    DONATION_OPTIONS,
    BELL_SOUND_URL,
    CHAKRA_DATA,
    ACHIEVEMENTS_DATA,
    CHAKRA_FREQUENCIES,
    getChakraVoiceovers,
    getChakraMeditationData,
    PLACEHOLDER_IMAGE_URL,
} from './config';
`;
fs.writeFileSync('frontend/src/constants.ts', barrel);
console.log('constants.ts reduced to barrel re-exports');
