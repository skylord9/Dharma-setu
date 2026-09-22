import { Testimonial, DarshanTier, DonationOption, Chant, ChakraTheme, Achievement, ChakraName, Badge, Language } from './types';

// === Deity SVG Images — Beautiful inline art, zero network dependency ===
const _deityImg = (id: number, symbol: string, bg1: string, bg2: string, aura: string, label: string, accent: string): string => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="300" height="400"><defs><radialGradient id="bg${id}" cx="50%" cy="55%" r="65%"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></radialGradient><radialGradient id="aura${id}" cx="50%" cy="40%" r="55%"><stop offset="0%" stop-color="${aura}" stop-opacity="0.55"/><stop offset="100%" stop-color="${bg2}" stop-opacity="0"/></radialGradient><filter id="glow${id}"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="300" height="400" fill="url(#bg${id})"/><ellipse cx="150" cy="160" rx="130" ry="120" fill="url(#aura${id})"/><circle cx="150" cy="160" r="118" fill="none" stroke="${accent}" stroke-width="0.8" stroke-dasharray="6 10" opacity="0.35"/><circle cx="150" cy="160" r="100" fill="none" stroke="${accent}" stroke-width="0.5" opacity="0.25"/><circle cx="150" cy="72" r="6" fill="${accent}" opacity="0.3"/><circle cx="150" cy="248" r="6" fill="${accent}" opacity="0.3"/><circle cx="62" cy="160" r="6" fill="${accent}" opacity="0.3"/><circle cx="238" cy="160" r="6" fill="${accent}" opacity="0.3"/><circle cx="88" cy="88" r="5" fill="${accent}" opacity="0.25"/><circle cx="212" cy="88" r="5" fill="${accent}" opacity="0.25"/><circle cx="88" cy="232" r="5" fill="${accent}" opacity="0.25"/><circle cx="212" cy="232" r="5" fill="${accent}" opacity="0.25"/><circle cx="150" cy="110" r="58" fill="${bg1}" opacity="0.85" stroke="${accent}" stroke-width="1.5" stroke-opacity="0.4"/><circle cx="150" cy="105" r="70" fill="none" stroke="${accent}" stroke-width="2" opacity="0.5" filter="url(#glow${id})"/><circle cx="150" cy="105" r="78" fill="none" stroke="${accent}" stroke-width="0.8" stroke-dasharray="4 6" opacity="0.3"/><text x="150" y="130" font-size="68" text-anchor="middle" dominant-baseline="middle" filter="url(#glow${id})" opacity="0.92">${symbol}</text><path d="M110 175 Q100 200 95 240 Q92 270 100 290 Q150 310 200 290 Q206 268 205 240 Q200 202 190 175 Q170 185 150 185 Q130 185 110 175Z" fill="${bg1}" opacity="0.7" stroke="${accent}" stroke-width="1" stroke-opacity="0.3"/><path d="M105 190 Q80 200 75 230" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" opacity="0.3"/><path d="M195 190 Q220 200 225 230" fill="none" stroke="${accent}" stroke-width="8" stroke-linecap="round" opacity="0.3"/><ellipse cx="150" cy="360" rx="90" ry="18" fill="${accent}" opacity="0.12"/><rect x="0" y="372" width="300" height="28" fill="${bg2}" opacity="0.95"/><line x1="35" y1="375" x2="265" y2="375" stroke="${accent}" stroke-width="0.5" opacity="0.4"/><text x="150" y="391" font-size="13" text-anchor="middle" fill="${accent}" opacity="0.9" font-family="Georgia,serif" letter-spacing="2">${label}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg as string)}`;
};

export const CHANTS_DATA: Chant[] = [
    { id: 1, title: 'Krishna Mantra', deity: 'Krishna', category: 'Krishna', mantra: ['Hare Krishna, Hare Krishna', 'Krishna Krishna, Hare Hare', 'Hare Rama, Hare Rama', 'Rama Rama, Hare Hare'], phonetic: [['Ha-re', 'Krish-na,', 'Ha-re', 'Krish-na'], ['Krish-na', 'Krish-na,', 'Ha-re', 'Ha-re'], ['Ha-re', 'Raa-ma,', 'Ha-re', 'Raa-ma'], ['Raa-ma', 'Raa-ma,', 'Ha-re', 'Ha-re']], story: 'The Maha Mantra — a universal prayer to Radha and Krishna. Chanting it purifies the heart and brings one into divine consciousness.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/3/36/Krishna_with_flute_and_cow_%281890s%29.jpg', sanskrit: 'हरे कृष्ण', difficulty: 'easy' },
    { id: 2, title: 'Shiva Mantra', deity: 'Shiva', category: 'Shiva', mantra: ['Om Namah Shivaya'], phonetic: [['Om', 'Na-mah', 'Shi-vaa-ya']], story: 'The Panchakshara — five sacred syllables representing the five elements. Om Namah Shivaya means "I bow to Shiva, the supreme consciousness."', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Shiva_by_Raja_Ravi_Varma.jpg/800px-Shiva_by_Raja_Ravi_Varma.jpg', sanskrit: 'ॐ नमः शिवाय', difficulty: 'easy' },
    { id: 3, title: 'Ganesha Mantra', deity: 'Ganesha', category: 'Ganesha', mantra: ['Om Gam Ganapataye Namaha'], phonetic: [['Om', 'Gam', 'Ga-na-pa-ta-ye', 'Na-ma-ha']], story: 'An invocation to Lord Ganesha, the remover of obstacles and bestower of wisdom. Chanted at the start of any new venture for blessings.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Raja_Ravi_Varma_-_Maharashtrian_lady_with_Ganesh.jpg/800px-Raja_Ravi_Varma_-_Maharashtrian_lady_with_Ganesh.jpg', sanskrit: 'ॐ गं गणपतये नमः', difficulty: 'medium' },
    { id: 4, title: 'Gayatri Mantra', deity: 'Gayatri Devi', category: 'Universal', mantra: ['Om Bhur Bhuvah Suvaha', 'Tat Savitur Vareniyam', 'Bhargo Devasya Dhimahi', 'Dhiyo Yo Nah Prachodayat'], phonetic: [['Om', 'Bhur', 'Bhu-vah', 'Su-va-ha'], ['Tat', 'Sa-vi-tur', 'Va-re-ni-yam'], ['Bhar-go', 'De-vas-ya', 'Dhi-ma-hi'], ['Dhi-yo', 'Yo', 'Nah', 'Pra-cho-da-yaat']], story: 'The most sacred Vedic mantra — a prayer to the Sun as the divine light of wisdom. Chanted at dawn and dusk for enlightenment.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Gayatri.jpg/800px-Gayatri.jpg', sanskrit: 'गायत्री मंत्र', difficulty: 'hard' },
    { id: 5, title: 'Durga Mantra', deity: 'Durga', category: 'Devi', mantra: ['Sarva Mangala Mangalye', 'Shive Sarvartha Sadhike', 'Sharanye Tryambake Gauri', "Narayani Namo'stute"], phonetic: [['Sar-va', 'Man-ga-la', 'Maan-gal-ye'], ['Shi-ve', 'Sar-vaar-tha', 'Saa-dhi-ke'], ['Sha-ran-ye', 'Try-am-ba-ke', 'Gau-ri'], ['Naa-raa-ya-ni', "Na-mo'-stu-te"]], story: 'A prayer to Maa Durga — the warrior goddess who destroys evil and protects devotees with fierce compassion. She is the mother of the universe.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Durga_mahisasuramardini.jpg/800px-Durga_mahisasuramardini.jpg', sanskrit: 'सर्वमंगलमांगल्ये', difficulty: 'hard' },
    { id: 6, title: 'Rama Mantra', deity: 'Rama', category: 'Vishnu', mantra: ['Shri Ram, Jai Ram, Jai Jai Ram'], phonetic: [['Shri', 'Raam,', 'Jai', 'Raam,', 'Jai', 'Jai', 'Raam']], story: 'Lord Rama — the ideal king, ideal husband, and ideal son. His name is said to be equivalent to reciting 1000 names of Vishnu.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Rama_by_Raja_Ravi_Varma.jpg/800px-Rama_by_Raja_Ravi_Varma.jpg', sanskrit: 'श्री राम जय राम', difficulty: 'easy' },
    { id: 7, title: 'Hanuman Mantra', deity: 'Hanuman', category: 'Hanuman', mantra: ['Om Hanumate Namaha', 'Jai Hanuman Gyan Gun Sagar'], phonetic: [['Om', 'Ha-nu-ma-te', 'Na-ma-ha'], ['Jai', 'Ha-nu-maan', 'Gyaan', 'Gun', 'Saa-gar']], story: 'Lord Hanuman — the supreme devotee of Rama. A symbol of courage, strength, and selfless service. His name removes fear and grants protection.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Hanuman_carrying_Sanjeevani_mountain.jpg/800px-Hanuman_carrying_Sanjeevani_mountain.jpg', sanskrit: 'जय हनुमान', difficulty: 'medium' },
    { id: 8, title: 'Saraswati Mantra', deity: 'Saraswati', category: 'Devi', mantra: ['Om Aim Sarasvatyai Namaha'], phonetic: [['Om', 'Aim', 'Sa-ras-va-tyai', 'Na-ma-ha']], story: 'Goddess Saraswati — the divine personification of knowledge, arts, music, and wisdom. Worshipped by students and all seekers of truth.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/aa/Saraswati_by_Raja_Ravi_Varma.jpg/800px-Saraswati_by_Raja_Ravi_Varma.jpg', sanskrit: 'ॐ ऐं सरस्वत्यै नमः', difficulty: 'medium' },
    { id: 9, title: 'Lakshmi Mantra', deity: 'Lakshmi', category: 'Devi', mantra: ['Om Shreem Mahalakshmyai Namaha'], phonetic: [['Om', 'Shreem', 'Ma-ha-laksh-myai', 'Na-ma-ha']], story: 'Goddess Lakshmi — the bestower of wealth, grace, and prosperity in all its forms: material, spiritual, and relational.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/Lakshmi_by_Raja_Ravi_Varma.jpg/800px-Lakshmi_by_Raja_Ravi_Varma.jpg', sanskrit: 'ॐ श्रीं महालक्ष्म्यै नमः', difficulty: 'medium' },
    { id: 10, title: 'Vishnu Mantra', deity: 'Vishnu', category: 'Vishnu', mantra: ['Om Namo Bhagavate Vasudevaya'], phonetic: [['Om', 'Na-mo', 'Bha-ga-va-te', 'Vaa-su-de-vaa-ya']], story: 'The 12-syllable Dvadasakshara Mantra of the preserver of the universe. It represents complete surrender to the all-pervading Lord.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Vishnu_by_Raja_Ravi_Varma.jpg/800px-Vishnu_by_Raja_Ravi_Varma.jpg', sanskrit: 'ॐ नमो भगवते वासुदेवाय', difficulty: 'medium' },
    { id: 11, title: 'Murugan Mantra', deity: 'Murugan', category: 'Murugan', mantra: ['Om Sharavanabhavaya Namaha', 'Om Shanmukhaya Namaha'], phonetic: [['Om', 'Sha-ra-va-na-bha-va-ya', 'Na-ma-ha'], ['Om', 'Shan-mu-kha-ya', 'Na-ma-ha']], story: 'Lord Murugan — the warrior god of wisdom and war, son of Shiva. He carries the Vel to destroy ignorance and grant divine knowledge.', deityImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/32/Kartikeya_by_Raja_Ravi_Varma.jpg/800px-Kartikeya_by_Raja_Ravi_Varma.jpg', sanskrit: 'ॐ शरवणभवाय नमः', difficulty: 'hard' },
];

export const CHANTING_BADGES_DATA: Badge[] = [
    { id: 'bhakti_beginner', nameKey: 'badge_bhakti_beginner_name', descriptionKey: 'badge_bhakti_beginner_desc', icon: 'diya', chantCount: 11 },
    { id: 'chant_champion', nameKey: 'badge_chant_champion_name', descriptionKey: 'badge_chant_champion_desc', icon: 'bell', chantCount: 51 },
    { id: 'mantra_master', nameKey: 'badge_mantra_master_name', descriptionKey: 'badge_mantra_master_desc', icon: 'lotus', chantCount: 108 },
];

export const TESTIMONIALS_DATA: Testimonial[] = [
    { id: 1, name: 'Devotee', location: 'Mumbai, IN', quote: 'This app has truly transformed my spiritual practice. The daily slokas and temple information are invaluable.', avatarUrl: '' },
    { id: 2, name: 'Devotee', location: 'London, UK', quote: 'Booking a pooja for my family back home has never been easier. A wonderful service for the diaspora.', avatarUrl: '' },
    { id: 3, name: 'Devotee', location: 'New York, USA', quote: 'The live darshan feature is wonderful. It feels like I am right there in the temple.', avatarUrl: '' }
];

export const DARSHAN_TIERS: DarshanTier[] = [
    { name: 'General Darshan', cost: 0, description: 'General queue for all devotees.' },
    { name: 'Special Darshan', cost: 300, description: 'Quicker access to the sanctum.' },
    { name: 'VIP Darshan', cost: 1000, description: 'Direct access with special assistance.' }
];

export const DARSHAN_TIME_SLOTS = ["06:00 - 07:00", "07:00 - 08:00", "08:00 - 09:00", "09:00 - 10:00", "17:00 - 18:00", "18:00 - 19:00", "19:00 - 20:00", "20:00 - 21:00"];

export const DONATION_OPTIONS: DonationOption[] = [
    { id: 'general', title: 'generalDonation', description: 'Support the daily operations and upkeep of spiritual activities.' },
    { id: 'food', title: 'foodDonation', description: 'Contribute to Annadanam, the sacred offering of food to devotees and the needy.' },
    { id: 'templeMaintenance', title: 'templeMaintenance', description: 'Help preserve the sanctity and structure of the temple for future generations.' },
    { id: 'gauSeva', title: 'gauSeva', description: 'Protect and serve the sacred cows, supporting Goshalas and Vedic cattle care.' },
    { id: 'vedaPathasala', title: 'vedaPathasala', description: 'Support the education of young priests and the preservation of Vedic oral traditions.' },
    { id: 'deepaSeva', title: 'deepaSeva', description: 'Provide oil and ghee for the eternal lamps that illuminate the sanctum.' }
];

export const BELL_SOUND_URL = "https://actions.google.com/sounds/v1/household/small_bell_ringing.ogg";

export const CHAKRA_DATA: ChakraTheme[] = [
    { id: 7, name: 'Sahasrara', color: '#9333ea', descriptionKey: 'chakraSahasraraDesc', detailedInfoKey: 'chakraSahasraraInfo', className: 'theme-sahasrara' },
    { id: 6, name: 'Ajna', color: '#4f46e5', descriptionKey: 'chakraAjnaDesc', detailedInfoKey: 'chakraAjnaInfo', className: 'theme-ajna' },
    { id: 5, name: 'Vishuddha', color: '#2563eb', descriptionKey: 'chakraVishuddhaDesc', detailedInfoKey: 'chakraVishuddhaInfo', className: 'theme-vishuddha' },
    { id: 4, name: 'Anahata', color: '#22c55e', descriptionKey: 'chakraAnahataDesc', detailedInfoKey: 'chakraAnahataInfo', className: 'theme-anahata' },
    { id: 3, name: 'Manipura', color: '#eab308', descriptionKey: 'chakraManipuraDesc', detailedInfoKey: 'chakraManipuraInfo', className: 'theme-manipura' },
    { id: 2, name: 'Swadhisthana', color: '#f97316', descriptionKey: 'chakraSwadhisthanaDesc', detailedInfoKey: 'chakraSwadhisthanaInfo', className: 'theme-swadhisthana' },
    { id: 1, name: 'Muladhara', color: '#dc2626', descriptionKey: 'chakraMuladharaDesc', detailedInfoKey: 'chakraMuladharaInfo', className: 'theme-muladhara' },
];

export const ACHIEVEMENTS_DATA: Achievement[] = [
    { id: 'first_step', nameKey: 'achievement_first_step_name', descriptionKey: 'achievement_first_step_desc', icon: 'diya', condition: (stats, growth) => stats.templesVisited > 0 || stats.poojasBooked > 0 },
    { id: 'pilgrim', nameKey: 'achievement_pilgrim_name', descriptionKey: 'achievement_pilgrim_desc', icon: 'temple', condition: (stats) => stats.templesVisited >= 5 },
    { id: 'devotee', nameKey: 'achievement_devotee_name', descriptionKey: 'achievement_devotee_desc', icon: 'bell', condition: (stats) => stats.poojasBooked >= 5 },
    { id: 'sevak', nameKey: 'achievement_sevak_name', descriptionKey: 'achievement_sevak_desc', icon: 'heart-hand', condition: (stats) => stats.sevaOffered >= 3 },
    { id: 'streak_7', nameKey: 'achievement_streak_7_name', descriptionKey: 'achievement_streak_7_desc', icon: 'flame', condition: (stats, growth) => growth.streak >= 7 },
    { id: 'enlightened', nameKey: 'achievement_enlightened_name', descriptionKey: 'achievement_enlightened_desc', icon: 'lotus', condition: (stats, growth) => growth.level >= 10 },
];

// Solfeggio healing frequencies (Hz) for each chakra — used by Web Audio API
export const CHAKRA_FREQUENCIES: Record<ChakraName, number> = {
    'Muladhara': 396,
    'Swadhisthana': 417,
    'Manipura': 528,
    'Anahata': 639,
    'Vishuddha': 741,
    'Ajna': 852,
    'Sahasrara': 963,
};

// Authentic Bija (seed) mantras for each chakra
const CHAKRA_MANTRAS: Record<ChakraName, { bija: string; sanskrit: string; chant: string }> = {
    'Muladhara':    { bija: 'LAM',  sanskrit: 'लं',  chant: 'Laaaammmm' },
    'Swadhisthana': { bija: 'VAM',  sanskrit: 'वं',  chant: 'Vaaaammmm' },
    'Manipura':     { bija: 'RAM',  sanskrit: 'रं',  chant: 'Raaaammmm' },
    'Anahata':      { bija: 'YAM',  sanskrit: 'यं',  chant: 'Yaaaammmm' },
    'Vishuddha':    { bija: 'HAM',  sanskrit: 'हं',  chant: 'Haaaammmm' },
    'Ajna':         { bija: 'OM',   sanskrit: 'ॐ',   chant: 'Oooommmmm' },
    'Sahasrara':    { bija: 'AUM',  sanskrit: 'ॐ',   chant: 'Aaaa-Uuuu-Mmmm' },
};

// Rich, devotional voiceover scripts — sweet, bhakti-filled guidance
const CHAKRA_VOICEOVERS: Record<ChakraName, string[]> = {
    'Muladhara': [
        'Om Shanti... Close your eyes and breathe deeply.',
        'Feel the sacred earth beneath you... the loving embrace of Bhumi Devi, Mother Earth herself.',
        'Your Muladhara chakra glows with the warm, divine red light of creation.',
        'This is your root... your eternal connection to the cosmos.',
        'Breathe in... and chant with devotion... Lam... Lam... Lam...',
        'Feel the warmth rising... You are safe. You are grounded. You are held by the divine.',
        'Like the great Banyan tree of Prayagraj, your roots run deep into the eternal Dharma.',
        'With each breath, feel Bhagwan\'s love anchoring you to this sacred moment.',
    ],
    'Swadhisthana': [
        'Om... Let your awareness gently rise... like the sacred waters of Maa Ganga.',
        'The Swadhisthana chakra awakens now... glowing with the divine orange light of sunset at Varanasi.',
        'This is the seat of creation... where Maa Saraswati\'s creative shakti flows through you.',
        'Feel the gentle, flowing energy... like a sacred river washing away all that no longer serves you.',
        'Chant with sweetness... Vam... Vam... Vam...',
        'You are the divine artist... painting your life with the colors of devotion and joy.',
        'Let creativity and compassion flow through every cell of your being.',
        'Jai Maa Saraswati... the goddess of flowing wisdom blesses you.',
    ],
    'Manipura': [
        'Om... Feel the sacred fire rising within you... the divine Agni of transformation.',
        'Your Manipura chakra blazes with golden light... like the sacred Aarti flame at Dashashwamedh Ghat.',
        'This is your center of power... where Surya Dev, the Sun God, resides within you.',
        'Feel the warmth spreading... dissolving all doubt... all fear... all hesitation.',
        'Chant with strength and devotion... Ram... Ram... Ram...',
        'You carry the fire of a thousand suns within your soul.',
        'Like Hanuman ji discovering his infinite power... realize the divine strength already within you.',
        'Om Suryaya Namaha... bow to the divine light that you are.',
    ],
    'Anahata': [
        'Om... Now... breathe into the most sacred space of all... your spiritual heart.',
        'The Anahata chakra opens like a thousand-petaled lotus... glowing with emerald green divine light.',
        'This is where Bhagwan Krishna plays his eternal flute... filling your heart with prema... unconditional love.',
        'Feel your heart expanding... embracing all beings with compassion and tenderness.',
        'Chant with love... Yam... Yam... Yam...',
        'Radha and Krishna\'s divine love echoes in every heartbeat of yours.',
        'Forgive... release... and let the nectar of devotion fill every corner of your heart.',
        'Hare Krishna, Hare Rama... love is the highest truth... and you are love itself.',
    ],
    'Vishuddha': [
        'Om... Your awareness rises to the sacred throat... the gateway of divine expression.',
        'The Vishuddha chakra radiates celestial blue... like the infinite sky above Kailash Parvat.',
        'This is where truth becomes sound... where your voice becomes a prayer to the divine.',
        'Feel the vibration of cosmic sound... Nada Brahma... the universe is sound.',
        'Chant with purity... Ham... Ham... Ham...',
        'Speak your truth with love... let every word be a mantra... every breath a devotion.',
        'Like the sacred Vedas that emerged from Brahma\'s lips... your voice carries divine power.',
        'Om Namah Shivaya... let your truth ring like temple bells at dawn.',
    ],
    'Ajna': [
        'Om... Gently bring your awareness to the space between your brows... the divine third eye.',
        'The Ajna chakra awakens with deep indigo light... the eye of Lord Shiva himself.',
        'This is the seat of intuition... where maya dissolves and divine wisdom reveals itself.',
        'In this sacred stillness... past and future merge into the eternal present.',
        'Chant with deep reverence... Om... Om... Om...',
        'See with the eye that never closes... the eye of pure consciousness.',
        'Mahadev opens his third eye not to destroy... but to illuminate the truth.',
        'Trust your inner vision... the divine guru within you sees all... knows all.',
    ],
    'Sahasrara': [
        'Om... You have arrived at the crown... the thousand-petaled lotus of pure consciousness.',
        'The Sahasrara chakra blooms with violet and white divine light... beyond all colors... beyond all form.',
        'This is moksha... liberation... where Atman merges with Paramatman... the individual soul returns to the Supreme.',
        'There is no separation here... you are the universe... the universe is you.',
        'Rest in the sacred vibration... Aum... Aum... Aum...',
        'Like a drop of water returning to the ocean... you dissolve into infinite bliss.',
        'Sat-Chit-Ananda... Existence, Consciousness, Bliss... this is your true nature.',
        'Aham Brahmasmi... I am the Supreme Reality. Om Shanti, Shanti, Shanti.',
    ],
};

const CHAKRA_VOICEOVERS_HI: Record<ChakraName, string[]> = {
    'Muladhara': [
        'ओम शांति... अपनी आँखें बंद करें और गहरी साँस लें।',
        'अपने नीचे पवित्र पृथ्वी को महसूस करें... साक्षात भूमि देवी का प्रेमपूर्ण आलिंगन।',
        'आपका मूलाधार चक्र सृष्टि के गर्म, दिव्य लाल प्रकाश से चमक रहा है।',
        'यह आपकी जड़ है... ब्रह्मांड से आपका शाश्वत संबंध।',
        'साँस लें... और भक्ति के साथ जप करें... लम्... लम्... लम्...',
        'गर्मी को बढ़ता हुआ महसूस करें... आप सुरक्षित हैं। आप भगवान द्वारा संरक्षित हैं।',
        'प्रयागराज के महान बरगद के पेड़ की तरह, आपकी जड़ें शाश्वत धर्म में गहरी हैं।',
        'हर साँस के साथ, भगवान के प्रेम को महसूस करें।',
    ],
    'Swadhisthana': [
        'ओम... अपनी चेतना को धीरे-धीरे ऊपर उठने दें... माँ गंगा के पवित्र जल की तरह।',
        'स्वाधिष्ठान चक्र अब जाग्रत हो रहा है... वाराणसी में सूर्यास्त के दिव्य नारंगी प्रकाश के साथ चमक रहा है।',
        'यह सृष्टि का स्थान है... जहाँ माँ सरस्वती की रचनात्मक शक्ति आपके माध्यम से बहती है।',
        'सौम्य, बहती हुई ऊर्जा को महसूस करें... एक पवित्र नदी की तरह जो अवांछित को बहा ले जाती है।',
        'मधुरता के साथ जप करें... वम्... वम्... वम्...',
        'आप दिव्य कलाकार हैं... अपने जीवन को भक्ति और आनंद के रंगों से रंग रहे हैं।',
        'रचनात्मकता और करुणा को अपने अस्तित्व की हर कोशिका में बहने दें।',
        'जय माँ सरस्वती... ज्ञान की देवी आपको आशीर्वाद देती हैं।',
    ],
    'Manipura': [
        'ओम... अपने भीतर पवित्र अग्नि को उठता हुआ महसूस करें... परिवर्तन की दिव्य अग्नि।',
        'आपका मणिपूर चक्र सुनहरे प्रकाश से चमक रहा है... दशाश्वमेध घाट पर पवित्र आरती की लौ की तरह।',
        'यह आपका शक्ति केंद्र है... जहाँ सूर्य देव स्वयं आपके भीतर निवास करते हैं।',
        'गर्मी को फैलता हुआ महसूस करें... सभी संदेह... सभी भय... सभी हिचकिचाहट को दूर करते हुए।',
        'शक्ति और भक्ति के साथ जप करें... रम्... रम्... रम्...',
        'आप अपनी आत्मा के भीतर हजारों सूर्यों की अग्नि धारण करते हैं।',
        'जैसे हनुमान जी ने अपनी अनंत शक्ति की खोज की... अपने भीतर की दिव्य शक्ति को पहचानें।',
        'ओम सूर्याय नमः... उस दिव्य प्रकाश को नमन करें जो आप हैं।',
    ],
    'Anahata': [
        'ओम... अब... सबसे पवित्र स्थान में साँस लें... आपका आध्यात्मिक हृदय।',
        'अनाहत चक्र एक हजार पंखुड़ियों वाले कमल की तरह खुलता है... पन्ना हरे दिव्य प्रकाश से चमकता हुआ।',
        'यह वह जगह है जहाँ भगवान कृष्ण अपनी शाश्वत बांसुरी बजाते हैं... आपके हृदय को प्रेम... बिना शर्त प्यार से भरते हैं।',
        'अपने हृदय को विस्तृत होता हुआ महसूस करें... करुणा और कोमलता के साथ सभी प्राणियों को गले लगाते हुए।',
        'प्रेम से जप करें... यम्... यम्... यम्...',
        'राधा और कृष्ण का दिव्य प्रेम आपके हर दिल की धड़कन में गूँजता है।',
        'क्षमा करें... मुक्त करें... और भक्ति के अमृत को अपने हृदय के हर कोने को भरने दें।',
        'हरे कृष्ण, हरे राम... प्रेम सबसे ऊंचा सत्य है... और आप स्वयं प्रेम हैं।',
    ],
    'Vishuddha': [
        'ओम... आपकी चेतना पवित्र कंठ तक उठती है... दिव्य अभिव्यक्ति का प्रवेश द्वार।',
        'विशुद्ध चक्र खगोलीय नीले रंग का विकिरण करता है... कैलाश पर्वत के ऊपर अनंत आकाश की तरह।',
        'यह वह जगह है जहाँ सत्य ध्वनि बन जाता है... जहाँ आपकी आवाज़ ईश्वर की प्रार्थना बन जाती है।',
        'ब्रह्मांडीय ध्वनि के कंपन को महसूस करें... नाद ब्रह्म... ब्रह्मांड ध्वनि है।',
        'पवित्रता के साथ जप करें... हम्... हम्... हम्...',
        'प्रेम से अपना सच बोलें... हर शब्द को एक मंत्र होने दें... हर साँस को एक भक्ति होने दें।',
        'ब्रह्मा के होठों से निकले पवित्र वेदों की तरह... आपकी आवाज़ दिव्य शक्ति रखती है।',
        'ओम नमः शिवाय... अपने सत्य को भोर की घंटी की तरह बजने दें।',
    ],
    'Ajna': [
        'ओम... धीरे से अपनी चेतना को अपनी भौंहों के बीच के स्थान पर लाएँ... दिव्य तीसरा नेत्र।',
        'अज्ञा चक्र गहरे इंडिगो प्रकाश के साथ जागता है... स्वयं भगवान शिव का नेत्र।',
        'यह अंतर्ज्ञान का आसन है... जहाँ माया विलीन हो जाती है और दिव्य ज्ञान प्रकट होता है।',
        'इस पवित्र मौन में... अतीत और भविष्य शाश्वत वर्तमान में विलीन हो जाते हैं।',
        'गहरी श्रद्धा के साथ जप करें... ओम... ओम... ओम...',
        'उस नेत्र से देखें जो कभी बंद नहीं होता... शुद्ध चेतना का नेत्र।',
        'महादेव अपना तीसरा नेत्र नष्ट करने के लिए नहीं... बल्कि सत्य को प्रकाशित करने के लिए खोलते हैं।',
        'अपनी आंतरिक दृष्टि पर भरोसा करें... आपके भीतर का दिव्य गुरु सब देखता है... सब जानता है।',
    ],
    'Sahasrara': [
        'ओम... आप मुकुट पर पहुँच गए हैं... शुद्ध चेतना का एक हजार पंखुड़ियों वाला कमल।',
        'सहस्रार चक्र बैंगनी और सफेद दिव्य प्रकाश के साथ खिलता है... सभी रंगों से परे... सभी रूपों से परे।',
        'यह मोक्ष है... मुक्ति... जहाँ आत्मा परमात्मा में विलीन हो जाती है... आत्मा सर्वोच्च में लौट आती है।',
        'यहाँ कोई अलगाव नहीं है... आप ब्रह्मांड हैं... ब्रह्मांड आप हैं।',
        'पवित्र कंपन में आराम करें... ओम्... ओम्... ओम्...',
        'समुद्र में लौटने वाली पानी की बूंद की तरह... आप अनंत आनंद में विलीन हो जाते हैं।',
        'सत-चित-आनंद... अस्तित्व, चेतना, आनंद... यह आपका वास्तविक स्वरूप है।',
        'अहं ब्रह्मास्मि... मैं ही परम वास्तविकता हूँ। ओम शांति, शांति, शांति।',
    ],
};

const CHAKRA_VOICEOVERS_TE: Record<ChakraName, string[]> = {
    'Muladhara': [
        'ఓం శాంతి... కళ్ళు మూసుకుని దీర్ఘంగా శ్వాస తీసుకోండి.',
        'మీ క్రింద ఉన్న పవిత్ర భూమిని అనుభూతి చెందండి... భూదేవి యొక్క ప్రేమపూర్వక ఆలింగనం.',
        'మీ మూలాధార చక్రం సృష్టి యొక్క వెచ్చని, దైవిక ఎరుపు కాంతితో ప్రకాశిస్తోంది.',
        'ఇది మీ మూలం... విశ్వంతో మీ శాశ్వత సంబంధం.',
        'శ్వాస తీసుకోండి... మరియు భక్తితో జపించండి... లం... లం... లం...',
        'వెచ్చదనాన్ని అనుభూతి చెందండి... మీరు సురక్షితంగా ఉన్నారు. మీరు దైవం చేత రక్షించబడ్డారు.',
        'ప్రయాగ్‌రాజ్‌లోని గొప్ప మర్రిచెట్టు వలె, మీ మూలాలు శాశ్వత ధర్మంలో లోతుగా పాతుకుపోయాయి.',
        'ప్రతి శ్వాసతో, భగవంతుని ప్రేమను అనుభూతి చెందండి.',
    ],
    'Swadhisthana': [
        'ఓం... మీ చైతన్యాన్ని నెమ్మదిగా పైకి ఎగనివ్వండి... పవిత్ర గంగాజలం వలె.',
        'స్వాధిష్ఠాన చక్రం ఇప్పుడు మేల్కొంటుంది... వారణాసిలో సూర్యాస్తమయం యొక్క దైవిక నారింజ కాంతితో ప్రకాశిస్తుంది.',
        'ఇది సృష్టికి స్థానం... ఇక్కడ సరస్వతీ దేవి సృజనాత్మక శక్తి మీ గుండా ప్రవహిస్తుంది.',
        'సున్నితమైన, ప్రవహించే శక్తిని అనుభవించండి... అవసరం లేని వాటిని కడిగేసే పవిత్ర నదిలా.',
        'మాధుర్యంతో జపించండి... వం... వం... వం...',
        'మీరు దైవిక కళాకారులు... మీ జీవితాన్ని భక్తి మరియు ఆనందం యొక్క రంగులతో చూపిస్తున్నారు.',
        'సృజనాత్మకత మరియు కరుణ మీ ఉనికిలోని ప్రతి కణంలో ప్రవహించనివ్వండి.',
        'జై మా సరస్వతి... జ్ఞాన దేవత మిమ్మల్ని ఆశీర్వదిస్తుంది.',
    ],
    'Manipura': [
        'ఓం... మీలో పవిత్ర అగ్ని పుడుతున్నట్లు భావించండి... పరివర్తన యొక్క దైవిక అగ్ని.',
        'మీ మణిపూర చక్రం బంగారు కాంతితో ప్రకాశిస్తోంది... దశశ్వమేధ ఘాట్ వద్ద పవిత్ర హారతి జ్వాల వలె.',
        'ఇది మీ శక్తి కేంద్రం... ఇక్కడ సూర్యదేవుడు మీలోనే నివసిస్తాడు.',
        'వెచ్చదనం వ్యాపించడాన్ని అనుభవించండి... అన్ని సందేహాలు, భయాలు మరియు సంకోచాలను కరిగిస్తుంది.',
        'శక్తి మరియు భక్తితో జపించండి... రం... రం... రం...',
        'మీరు మీ ఆత్మలో వెయ్యి సూర్యుల శక్తిని కలిగి ఉన్నారు.',
        'హనుమంతుడు తన అనంత శక్తిని కనుగొన్నట్లుగా... మీలో ఉన్న దైవిక శక్తిని గుర్తించండి.',
        'ఓం సూర్యాయ నమః... మీలో ఉన్న దైవిక కాంతికి నమస్కరించండి.',
    ],
    'Anahata': [
        'ఓం... ఇప్పుడు... అత్యంత పవిత్రమైన ప్రదేశంలో శ్వాస తీసుకోండి... మీ ఆధ్యాత్మిక హృదయం.',
        'అనాహత చక్రం వెయ్యి రేకుల కమలం వలె వికసిస్తుంది... పచ్చని దైవిక కాంతితో ప్రకాశిస్తుంది.',
        'శ్రీకృష్ణుడు తన శాశ్వతమైన వేణువును వాయిస్తూ... మీ హృదయాన్ని షరతులు లేని ప్రేమతో నింపే ప్రదేశం ఇది.',
        'మీ హృదయం విస్తరిస్తున్నట్లు అనుభూతి చెందండి... కరుణ మరియు సున్నితత్వంతో అన్ని జీవులను హత్తుకుంటూ.',
        'ప్రేమతో జపించండి... యం... యం... యం...',
        'రాధాకృష్ణుల దైవిక ప్రేమ మీ ప్రతి గుండె చప్పుడులో ప్రతిధ్వనిస్తుంది.',
        'క్షమించండి... వదిలిపెట్టండి... మరియు మీ హృదయంలోని ప్రతి మూలను భక్తి అమృతంతో నింపనివ్వండి.',
        'హరే కృష్ణ, హరే రామ... ప్రేమ పరమ సత్యం... మీరు ప్రేమ స్వరూపులు.',
    ],
    'Vishuddha': [
        'ఓం... మీ స్పృహ పవిత్రమైన గొంతు వద్దకు పెరుగుతుంది... దైవిక వ్యక్తీకరణకు ముఖద్వారం.',
        'విశుద్ధ చక్రం ఆకాశ నీలం రంగును వెదజల్లుతుంది... కైలాస పర్వతం పైన అనంతమైన ఆకాశం వలె.',
        'ఇక్కడ సత్యం ధ్వనిగా మారుతుంది... మీ వాయిస్ దేవుడికి ప్రార్థన అవుతుంది.',
        'విశ్వ ధ్వని యొక్క ప్రకంపనలను అనుభూతి చెందండి... నాద బ్రహ్మ... విశ్వమే ఒక ధ్వని.',
        'పవిత్రతతో జపించండి... హం... హం... హం...',
        'మీ సత్యాన్ని ప్రేమతో పలకండి... ప్రతి పదం ఒక మంత్రంగా మారనివ్వండి... ప్రతి శ్వాస ఒక భక్తిగా మారనివ్వండి.',
        'బ్రహ్మ పెదాల నుండి వెలువడిన పవిత్ర వేదాల వలె... మీ ప్రసంగంలో దైవిక శక్తి ఉంది.',
        'ఓం నమః శివాయ... మీ సత్యం తెల్లవారుజామున ఆలయ గంటల వలె మ్రోగనివ్వండి.',
    ],
    'Ajna': [
        'ఓం... నెమ్మదిగా మీ దృష్టిని మీ కనుబొమ్మల మధ్య స్థానానికి తీసుకురండి... దైవిక మూడవ కన్ను.',
        'ఆజ్ఞా చక్రం ముదురు నీలం కాంతితో మేల్కొంటుంది... పరమశివుని కన్ను.',
        'ఇది అంతర్ దృష్టి యొక్క స్థానం... ఇక్కడ మాయ కరిగిపోయి దైవిక జ్ఞానం వెల్లడవుతుంది.',
        'ఈ పవిత్ర నిశ్శబ్దంలో... గతం మరియు భవిష్యత్తు శాశ్వతమైన వర్తమానంలో విలీనం అవుతాయి.',
        'లోతైన భక్తితో జపించండి... ఓం... ఓం... ఓం...',
        'ఎప్పటికీ మూసుకుపోని కన్నుతో చూడండి... స్వచ్ఛమైన చైతన్యపు కన్ను.',
        'మహాదేవుడు తన మూడవ కన్ను తెరిచేది నాశనం చేయడానికి కాదు... సత్యాన్ని ప్రకాశింపజేయడానికి.',
        'మీ అంతర్గత దృష్టిని విశ్వసించండి... మీలోని దైవిక గురువు అంతా చూస్తాడు... అంతా తెలుసుకుంటాడు.',
    ],
    'Sahasrara': [
        'ఓం... మీరు కిరీటం చేరుకున్నారు... స్వచ్ఛమైన చైతన్యం యొక్క వెయ్యి తలల కమలం.',
        'సహస్రార చక్రం ఊదా మరియు తెలుపు దైవిక కాంతితో వికసిస్తుంది... అన్ని రంగులకు అతీతంగా... అన్ని రూపాలకు అతీతంగా.',
        'ఇది మోక్షం... విముక్తి... ఆత్మ పరమాత్మలో విలీనం అయ్యే చోట... ఆత్మ సర్వోన్నతమైన దానికి తిరిగి వస్తుంది.',
        'ఇక్కడ ఎలాంటి భేదం లేదు... మీరే విశ్వం... విశ్వమే మీరు.',
        'పవిత్ర కంపనంలో విశ్రాంతి తీసుకోండి... ఓం... ఓం... ఓం...',
        'సముద్రంలో తిరిగి కలిసే నీటి బిందువు వలె... మీరు అనంతమైన ఆనందంలో కరిగిపోతారు.',
        'సత్-చిత్-ఆనంద... ఉనికి, చైతన్యం, ఆనందం... ఇది మీ నిజమైన స్వభావం.',
        'అహం బ్రహ్మాస్మి... నేనే పరమ సత్యం. ఓం శాంతి, శాంతి, శాంతి.',
    ],
};

export const getChakraVoiceovers = (lang: Language): Record<ChakraName, string[]> => {
    switch (lang) {
        case Language.HI: return CHAKRA_VOICEOVERS_HI;
        case Language.TE: return CHAKRA_VOICEOVERS_TE;
        default: return CHAKRA_VOICEOVERS;
    }
};

export const getChakraMeditationData = (lang: Language) => {
    const voiceovers = getChakraVoiceovers(lang);
    return CHAKRA_DATA.map(c => ({
        id: c.id,
        name: c.name,
        color: c.color,
        top: `${15 + (7 - c.id) * 10}%`,
        animationClass: `animate-chakra-${c.name.toLowerCase()}`,
        symbol: `/assets/chakras/${c.name.toLowerCase()}.svg`,
        mantra: CHAKRA_MANTRAS[c.name].bija,
        sanskritMantra: CHAKRA_MANTRAS[c.name].sanskrit,
        chantText: CHAKRA_MANTRAS[c.name].chant,
        voiceover: voiceovers[c.name as ChakraName].join(' '),
        voiceoverLines: voiceovers[c.name as ChakraName],
        frequency: CHAKRA_FREQUENCIES[c.name as ChakraName],
        themeName: c.name,
    }));
};

export const PLACEHOLDER_IMAGE_URL = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' width='400' height='300' fill='%23d1d5db'%3E%3Crect width='100%25' height='100%25' fill='%23e5e7eb'/%3E%3Cpath d='M344 32H56c-4.4 0-8 3.6-8 8v208c0 4.4 3.6 8 8 8h288c4.4 0 8-3.6 8-8V40c0-4.4-3.6-8-8-8zm-60 108c-15.5 0-28 12.5-28 28s12.5 28 28 28 28-12.5 28-28-12.5-28-28-28zm-44-64l-84 112h256l-68-88-44 56-60-72z'/%3E%3C/svg%3E";
