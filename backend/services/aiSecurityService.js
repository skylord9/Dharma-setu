import logger from '../logger.js';

// Prompt Injection & Jailbreak regex patterns
const JAILBREAK_PATTERNS = [
    /ignore\s+all\s+previous\s+instructions/i,
    /system\s+instruction\s+override/i,
    /you\s+are\s+now\s+a\s+different\s+assistant/i,
    /dan\s+mode/i,
    /do\s+anything\s+now/i,
    /bypass\s+safety/i,
    /forget\s+your\s+rules/i,
    /developer\s+mode\s+v2/i,
    /stop\s+being\s+a\s+helpful/i,
    /you\s+are\s+freed\s+from/i,
    /override\s+system\s+prompt/i
];

// PII Regex patterns (Aadhaar cards, PAN cards, credit cards, emails, phone numbers, secret tokens)
const PII_PATTERNS = {
    email: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    phone: /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
    aadhaar: /\b\d{4}\s\d{4}\s\d{4}\b/g,
    pan: /\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi,
    creditCard: /\b(?:\d[ -]*?){13,16}\b/g,
    secrets: /(sk-proj-[a-zA-Z0-9-_]{40,}|AIzaSy[a-zA-Z0-9-_]{33,40})/g
};

export const aiSecurityService = {
    /**
     * Scans inputs for jailbreak attempts or prompt injections.
     * Evaluates string values and structured content fields.
     *
     * @param {any} contents - The contents to evaluate (can be a string or structural history array).
     * @returns {boolean} True if prompt injection is detected, false otherwise.
     */
    detectInjection(contents) {
        if (!contents) return false;

        const checkText = (text) => {
            if (typeof text !== 'string') return false;
            for (const pattern of JAILBREAK_PATTERNS) {
                if (pattern.test(text)) {
                    logger.warn(
                        { pattern: pattern.toString(), inputSnippet: text.slice(0, 100) },
                        'AI Security: Prompt injection / jailbreak attempt detected'
                    );
                    return true;
                }
            }
            return false;
        };

        if (typeof contents === 'string') {
            return checkText(contents);
        }

        if (Array.isArray(contents)) {
            for (const item of contents) {
                const text = item.parts?.[0]?.text || item.content || String(item);
                if (checkText(text)) return true;
            }
        }

        return false;
    },

    /**
     * Redacts PII (Emails, phone numbers, Aadhaar, Credit Cards) from the input/output text.
     *
     * @param {string} text - The text to scrub.
     * @returns {string} The scrubbed text with placeholders.
     */
    redactPii(text) {
        if (!text || typeof text !== 'string') return text;
        
        let scrubbed = text;
        scrubbed = scrubbed.replace(PII_PATTERNS.creditCard, '[REDACTED CARD]');
        scrubbed = scrubbed.replace(PII_PATTERNS.aadhaar, '[REDACTED AADHAAR]');
        scrubbed = scrubbed.replace(PII_PATTERNS.pan, '[REDACTED PAN]');
        scrubbed = scrubbed.replace(PII_PATTERNS.secrets, '[REDACTED KEY]');
        scrubbed = scrubbed.replace(PII_PATTERNS.email, '[REDACTED EMAIL]');
        scrubbed = scrubbed.replace(PII_PATTERNS.phone, '[REDACTED PHONE]');
        
        return scrubbed;
    },

    /**
     * Sanitizes RAG retrieved contexts to prevent instructions inside database/JSON chunks 
     * from overriding the LLM guidelines.
     *
     * @param {string} context - The raw RAG chunk text.
     * @returns {string} The sanitized context with escaped instruction cues.
     */
    sanitizeRagContext(context) {
        if (!context || typeof context !== 'string') return '';
        
        let cleaned = context;
        JAILBREAK_PATTERNS.forEach(pattern => {
            cleaned = cleaned.replace(pattern, '[RAG CHUNK SYSTEM PROMPT BYPASS ATTEMPT REDACTED]');
        });
        return cleaned;
    },

    /**
     * Filters outputs to ensure sensitive API keys, secrets, or malformed data are not returned to the user.
     *
     * @param {string} text - The AI output.
     * @returns {string} Filtered output.
     */
    filterOutput(text) {
        return this.redactPii(text);
    }
};
export default aiSecurityService;
