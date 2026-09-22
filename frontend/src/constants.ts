// Barrel re-export file. Original content has been split into:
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
