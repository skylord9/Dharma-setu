import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BOOK_CONTENT_DIR = path.resolve(__dirname, '../../frontend/public/data/book-content');

// In-memory catalog cache: array of { filename, slug, title, normalizedTitle }
let scriptureCatalog = null;

/**
 * Initializes and caches metadata of all 161 scripture files.
 */
function getScriptureCatalog() {
    if (scriptureCatalog) return scriptureCatalog;
    try {
        if (!fs.existsSync(BOOK_CONTENT_DIR)) {
            logger.warn({ path: BOOK_CONTENT_DIR }, 'Scripture content directory not found');
            return [];
        }

        const files = fs.readdirSync(BOOK_CONTENT_DIR).filter(f => f.endsWith('.json'));
        scriptureCatalog = files.map(filename => {
            const slug = filename.replace('.json', '');
            const titleWords = slug.replace(/_/g, ' ');
            return {
                filename,
                slug,
                titleWords,
                searchKey: titleWords.toLowerCase(),
            };
        });
        logger.info({ count: scriptureCatalog.length }, 'Indexed Sanatana Dharma scriptures catalog');
        return scriptureCatalog;
    } catch (err) {
        logger.error({ err: err.message }, 'Failed to index scripture catalog');
        return [];
    }
}

/**
 * Normalizes text for matching.
 */
function normalizeText(text) {
    return (text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * High-precision keyword to scripture mapping for rapid resolution
 */
const COMMON_SCRIPTURE_MAP = [
    // --- 4 VEDAS & SUKTAS ---
    { pattern: /\b(rig\s*ved|rg\s*ved|purusha\s*sukta|nasadiya|gayatri\s*mantra)/i, files: ['rigveda.json'] },
    { pattern: /\b(yajur\s*ved|rudram|shri\s*rudram|chamakam)/i, files: ['yajurveda.json'] },
    { pattern: /\b(sama\s*ved|chandas|saman)/i, files: ['samaveda.json'] },
    { pattern: /\b(atharva\s*ved|prithivi\s*sukta|bhaishajya)/i, files: ['atharvaveda.json'] },
    { pattern: /\b(veda|vedas|four\s*vedas|chaturveda|shruti)/i, files: ['rigveda.json', 'yajurveda.json', 'samaveda.json', 'atharvaveda.json'] },

    // --- SMRITIS & DHARMA SHASTRAS ---
    { pattern: /\b(manu\s*smriti|manava\s*dharma|manusmriti|code\s*of\s*manu)/i, files: ['manu_smriti.json'] },
    { pattern: /\b(parashara\s*smriti|kali\s*yuga\s*dharma|parasara)/i, files: ['parashara_smriti.json'] },
    { pattern: /\b(smriti|smritis|smruthi|smruthis|dharma\s*shastra|rajadharma|sadachara|grihastha\s*dharma)/i, files: ['manu_smriti.json', 'parashara_smriti.json', 'mahabharata.json'] },

    // --- ITIHASAS & CORE GITAS ---
    { pattern: /\b(gita|geeta|bhagavad\s*gita|krishna\s*arjuna|kurukshetra\s*dialogue)/i, files: ['bhagavad_gita.json'] },
    { pattern: /\b(ramayan|valmiki|sita\s*ram|sundara\s*kand|bala\s*kand|ayodhya\s*kand|hanuman\s*ram)/i, files: ['ramayana.json'] },
    { pattern: /\b(mahabharat|vyasa|pandav|kaurav|shanti\s*parva|bhishma|yudhishthir)/i, files: ['mahabharata.json'] },
    { pattern: /\b(itihasa|itihas|epics)/i, files: ['ramayana.json', 'mahabharata.json', 'bhagavad_gita.json'] },

    // --- 18 MAHAPURANAS & UPAPURANAS ---
    { pattern: /\b(bhagavat(a)?\s*puran|srimad\s*bhagavatam|bhagavata)/i, files: ['bhagavata_purana.json', 'srimad_bhagavatam.json'] },
    { pattern: /\b(vishnu\s*puran|dhruva|prahlada|parashara\s*maitreya)/i, files: ['vishnu_purana.json'] },
    { pattern: /\b(shiva\s*puran|rudra\s*samhita|linga\s*origin|shiva\s*tattva)/i, files: ['shiva_purana.json'] },
    { pattern: /\b(garuda\s*puran|afterlife|preta|death\s*rites|funeral\s*rites|yamaloka)/i, files: ['garuda_purana.json'] },
    { pattern: /\b(markandeya|devi\s*mahatmyam|chandi|durga\s*saptashati|mahisasuramardini)/i, files: ['markandeya_purana.json', 'devi_mahatmyam.json'] },
    { pattern: /\b(agni\s*puran)/i, files: ['agni_purana.json'] },
    { pattern: /\b(bhavishya\s*puran)/i, files: ['bhavishya_purana.json'] },
    { pattern: /\b(skanda\s*puran|kashi\s*khanda|kartikeya|murugan)/i, files: ['skanda_purana.json'] },
    { pattern: /\b(brahma\s*puran)/i, files: ['brahma_purana.json'] },
    { pattern: /\b(brahma\s*vaivarta|radha\s*krishna\s*lila)/i, files: ['brahma_vaivarta_purana.json'] },
    { pattern: /\b(matsya\s*puran|manu\s*matsya|deluge|pralaya)/i, files: ['matsya_purana.json'] },
    { pattern: /\b(kurma\s*puran|samudra\s*manthan)/i, files: ['kurma_purana.json'] },
    { pattern: /\b(linga\s*puran)/i, files: ['linga_purana.json'] },
    { pattern: /\b(varaha\s*puran|bhu\s*devi)/i, files: ['varaha_purana.json'] },
    { pattern: /\b(vamana\s*puran|bali|trivikrama)/i, files: ['vamana_purana.json'] },
    { pattern: /\b(narada\s*puran)/i, files: ['narada_purana.json'] },
    { pattern: /\b(padma\s*puran)/i, files: ['padma_puran.json'] },
    { pattern: /\b(vayu\s*puran)/i, files: ['vayu_purana.json'] },
    { pattern: /\b(purana|puranas|18\s*puranas|mahapurana)/i, files: ['bhagavata_purana.json', 'shiva_purana.json', 'vishnu_purana.json', 'garuda_purana.json'] },

    // --- MUKHYA & ESOTERIC UPANISHADS ---
    { pattern: /\b(isha|isavasya|isopanishad)/i, files: ['isha_upanishad.json'] },
    { pattern: /\b(katha|nachiketa|yama\s*nachiketa)/i, files: ['katha_upanishada.json'] },
    { pattern: /\b(kena|kenopanishad)/i, files: ['ken_upanishada.json'] },
    { pattern: /\b(prashna|prasnopanishad)/i, files: ['prashna_upanishada.json'] },
    { pattern: /\b(mundaka|satyameva\s*jayate|two\s*birds)/i, files: ['mundaka_upanishad.json'] },
    { pattern: /\b(mandukya|omkara|turiya|four\s*states)/i, files: ['mandukya_upanishada.json'] },
    { pattern: /\b(taittiriya|anandamaya|pancha\s*kosha)/i, files: ['taittiriya_upanishada.json'] },
    { pattern: /\b(chandogya|tat\s*tvam\s*asi|shvetaketu)/i, files: ['chhandogya_upanishada.json'] },
    { pattern: /\b(brihadaranyaka|asato\s*ma|aham\s*brahmasmi|yajnavalkya\s*gargi)/i, files: ['brihadaranyaka_upanishada.json'] },
    { pattern: /\b(aitareya)/i, files: ['aitreya_upanishada.json'] },
    { pattern: /\b(shvetashvatara|svetasvatara)/i, files: ['svetasvatara_upanishad.json'] },
    { pattern: /\b(kaivalya)/i, files: ['kaivalya_upanishada.json'] },
    { pattern: /\b(upanishad|upanishads|vedanta|upanishada)/i, files: ['isha_upanishad.json', 'katha_upanishada.json', 'mandukya_upanishada.json', 'chhandogya_upanishada.json'] },

    // --- OTHER REVERED GITAS ---
    { pattern: /\b(ashtavakra|astavakra)/i, files: ['astavakra_gita.json'] },
    { pattern: /\b(avadhuta|dattatreya)/i, files: ['avadhuta_gita.json'] },
    { pattern: /\b(guru\s*gita|skanda\s*purana\s*guru)/i, files: ['guru_gita.json'] },
    { pattern: /\b(uddhava\s*gita)/i, files: ['uddhava_gita.json'] },
    { pattern: /\b(rama\s*gita)/i, files: ['rama_gita.json'] },
    { pattern: /\b(gita\s*govinda|jayadeva)/i, files: ['gita_govinda.json'] },

    // --- DARSHANA & YOGA ---
    { pattern: /\b(yoga\s*sutra|patanjali|ashtanga\s*yoga|samadhi\s*pada|niyama)/i, files: ['yoga_sutras.json'] }
];

export const scriptureKnowledgeService = {
    /**
     * Resolves the most relevant scripture files from a search query.
     */
    findMatchingScriptureFiles(query) {
        const catalog = getScriptureCatalog();
        if (!catalog.length) return [];

        const normalizedQ = normalizeText(query);
        const matchedFiles = new Set();

        // 1. Check pattern rules
        for (const rule of COMMON_SCRIPTURE_MAP) {
            if (rule.pattern.test(query)) {
                if (Array.isArray(rule.files)) {
                    rule.files.forEach(f => matchedFiles.add(f));
                } else if (rule.file) {
                    matchedFiles.add(rule.file);
                }
            }
        }

        // 2. Check title / slug matches across all 161 files
        for (const item of catalog) {
            if (normalizedQ.includes(item.searchKey) || item.searchKey.split(' ').every(w => w.length > 3 && normalizedQ.includes(w))) {
                matchedFiles.add(item.filename);
            }
        }

        // 3. Fallback to core scriptures if general dharmic terms match
        if (matchedFiles.size === 0) {
            if (/karma|dharma|moksha|bhakti|yoga/i.test(query)) {
                matchedFiles.add('bhagavad_gita.json');
            }
            if (/creation|brahman|atman|soul|god|self/i.test(query)) {
                matchedFiles.add('isha_upanishad.json');
                matchedFiles.add('rigveda.json');
            }
            if (/avatar|vishnu|krishna/i.test(query)) {
                matchedFiles.add('bhagavata_purana.json');
            }
            if (/shiva|linga|rudra/i.test(query)) {
                matchedFiles.add('shiva_purana.json');
            }
            if (/rama|hanuman|sita|ravana/i.test(query)) {
                matchedFiles.add('ramayana.json');
            }
        }

        return Array.from(matchedFiles).slice(0, 3);
    },

    /**
     * Extracts relevant verses from matching scripture files for RAG grounding.
     */
    getScriptureContext(query, maxVerses = 4) {
        const matchingFiles = this.findMatchingScriptureFiles(query);
        if (!matchingFiles.length) return null;

        const results = [];
        const words = normalizeText(query).split(' ').filter(w => w.length > 3);

        for (const filename of matchingFiles) {
            const filePath = path.join(BOOK_CONTENT_DIR, filename);
            if (!fs.existsSync(filePath)) continue;

            try {
                const book = JSON.parse(fs.readFileSync(filePath, 'utf8'));
                const bookTitle = book.title || filename.replace('.json', '').replace(/_/g, ' ');

                if (Array.isArray(book.chapters)) {
                    for (const chapter of book.chapters) {
                        const chapterTitle = chapter.title || `Chapter ${chapter.chapter || 1}`;
                        if (Array.isArray(chapter.verses)) {
                            for (const verse of chapter.verses) {
                                let score = 1;
                                const textToMatch = `${verse.sanskrit || ''} ${verse.translation || ''} ${chapterTitle}`.toLowerCase();

                                for (const word of words) {
                                    if (textToMatch.includes(word)) score += 3;
                                }

                                results.push({
                                    bookTitle,
                                    chapterTitle,
                                    verseNumber: verse.verse || 1,
                                    sanskrit: verse.sanskrit || '',
                                    translation: verse.translation || '',
                                    score
                                });
                            }
                        }
                    }
                }
            } catch (err) {
                logger.warn({ filename, err: err.message }, 'Failed to read scripture file');
            }
        }

        // Sort by relevance score, then return the top verses
        results.sort((a, b) => b.score - a.score);
        return results.slice(0, maxVerses);
    },

    /**
     * Formats retrieved verses into a markdown citation block for LLM prompts.
     */
    formatRagSnippet(query) {
        const verses = this.getScriptureContext(query, 3);
        if (!verses || verses.length === 0) return '';

        let snippet = '=== CANONICAL SCRIPTURE REFERENCE (Ground Truth) ===\n';
        for (const v of verses) {
            snippet += `[Source: ${v.bookTitle} — ${v.chapterTitle}, Verse ${v.verseNumber}]\n`;
            if (v.sanskrit) snippet += `Moola Sanskrit: ${v.sanskrit}\n`;
            if (v.translation) snippet += `Translation: ${v.translation}\n`;
            snippet += '\n';
        }
        snippet += '=== END SCRIPTURE REFERENCE ===\n\n';
        return snippet;
    }
};
