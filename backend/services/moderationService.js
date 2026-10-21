/**
 * Moderation Service — Spiritual Community Guardrails
 * 
 * Protects Satsang circles and discussion feeds by preventing:
 * - Hate speech, slurs, harassment, and profanity
 * - Malicious spam and trolling
 * - Disrespectful or hostile attacks on sacred traditions
 * 
 * Ensures devotees can ask questions, engage in discussion, and share media
 * in a peaceful, respectful environment.
 */

import { ValidationError } from '../middleware/responseHandler.js';

// Patterns targeting harassment, profanity, vulgarity, and trolling
const PROFANITY_PATTERNS = [
    /\b(fuck|shit|bullshit|bitch|bastard|asshole|dick|cunt|slut|whore|piss|crap|idiot)\b/i,
    /\b(chutiya|bhenchod|madarchod|harami|gandu|kameena|saala|randi|bhosadi)\b/i,
    /\b(kill\s+yourself|go\s+die|hate\s+you|scam|fraud|fake\s+religion)\b/i,
    /\b(nigger|faggot|retard)\b/i,
];

// Spam patterns (repeated links, crypto spam, telegram scam promo)
const SPAM_PATTERNS = [
    /\b(t\.me\/\S+|wa\.me\/\S+|bit\.ly\/\S+|crypto\s+doubler|free\s+money|casino|betting)\b/i,
    /(.)\1{12,}/i, // repeated identical characters over 12 times
];

export const moderationService = {
    /**
     * Inspect text for offensive, toxic, or spam content.
     * @param {string} text - Content to validate
     * @param {string} [context='discussion'] - Context ('post' | 'chat' | 'question' | 'comment')
     * @returns {{ isClean: boolean, reason?: string }}
     */
    checkContent(text, context = 'discussion') {
        if (!text || typeof text !== 'string') {
            return { isClean: true };
        }

        const normalized = text.toLowerCase();

        // 1. Check profanity & abuse
        for (const pattern of PROFANITY_PATTERNS) {
            if (pattern.test(normalized)) {
                return {
                    isClean: false,
                    reason: 'To preserve the spiritual sanctity of Satsang, messages must remain respectful and free of offensive, derogatory, or abusive language.',
                };
            }
        }

        // 2. Check spam / phishing
        for (const pattern of SPAM_PATTERNS) {
            if (pattern.test(normalized)) {
                return {
                    isClean: false,
                    reason: 'Promotional links, crypto/betting references, and repetitive text are restricted in spiritual circles.',
                };
            }
        }

        return { isClean: true };
    },

    /**
     * Enforces content safety — throws ValidationError if text fails guardrails.
     * @param {string} text
     * @param {string} [context='discussion']
     */
    assertClean(text, context = 'discussion') {
        const result = this.checkContent(text, context);
        if (!result.isClean) {
            throw new ValidationError(result.reason);
        }
    }
};
