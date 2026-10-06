#!/usr/bin/env node

/**
 * CLI Tool: Calculate Vedic Panchang for any given date
 * Usage:
 *   node calculate-panchang.js [YYYY-MM-DD]
 */

const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha',
    'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
    'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'
];

const TITHI_NAMES = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'
];

const DEITY_ATTRIBUTES = {
    0: { name: 'Surya Bhagavan', deity: 'Surya', mantra: 'Om Suryaya Namaha' },
    1: { name: 'Mahadeva Shiva', deity: 'Shiva', mantra: 'Om Namah Shivaya' },
    2: { name: 'Sri Hanuman & Mangala Devata', deity: 'Hanuman', mantra: 'Om Hanumate Namaha' },
    3: { name: 'Sri Ganesha & Budha Deva', deity: 'Ganesha', mantra: 'Om Gam Ganapataye Namaha' },
    4: { name: 'Guru Brihaspati & Maha Vishnu', deity: 'Vishnu', mantra: 'Om Namo Bhagavate Vasudevaya' },
    5: { name: 'Devi Mahalakshmi & Shukra', deity: 'Lakshmi', mantra: 'Om Shreem Mahalakshmiyei Namaha' },
    6: { name: 'Shani Devata', deity: 'Shani', mantra: 'Om Sham Shanaishcharaya Namaha' },
};

function calculatePanchang(targetDate) {
    const knownNewMoon = new Date('2024-01-11T11:57:00Z').getTime();
    const synodicMonth = 29.530588 * 24 * 60 * 60 * 1000;
    const diff = targetDate.getTime() - knownNewMoon;
    const lunarPhase = ((diff % synodicMonth) + synodicMonth) % synodicMonth;
    const moonAgeFraction = lunarPhase / synodicMonth;

    const rawTithi = Math.floor(moonAgeFraction * 30);
    const isShukla = rawTithi < 15;
    const paksha = isShukla ? 'Shukla Paksha (Waxing Moon)' : 'Krishna Paksha (Waning Moon)';
    const tithiIndex = rawTithi % 15;

    let tithiName = '';
    if (tithiIndex === 14) {
        tithiName = isShukla ? 'Purnima (Full Moon)' : 'Amavasya (New Moon)';
    } else {
        tithiName = TITHI_NAMES[tithiIndex] || 'Pratipada';
    }

    const siderealMonth = 27.321661 * 24 * 60 * 60 * 1000;
    const nakshatraPhase = ((diff % siderealMonth) + siderealMonth) % siderealMonth;
    const nakshatraIndex = Math.floor((nakshatraPhase / siderealMonth) * 27) % 27;
    const nakshatra = NAKSHATRAS[nakshatraIndex];

    const weekdayIndex = targetDate.getDay();
    const deityInfo = DEITY_ATTRIBUTES[weekdayIndex];

    return {
        date: targetDate.toDateString(),
        tithi: `${tithiName} (${paksha})`,
        nakshatra,
        rulingDeity: deityInfo.name,
        prescribedMantra: deityInfo.mantra,
        isEkadashi: tithiIndex === 10,
        isPurnima: isShukla && tithiIndex === 14,
        isAmavasya: !isShukla && tithiIndex === 14,
    };
}

const inputArg = process.argv[2];
const date = inputArg ? new Date(inputArg) : new Date();

if (isNaN(date.getTime())) {
    console.error(`❌ Invalid date input: ${inputArg}`);
    process.exit(1);
}

const panchang = calculatePanchang(date);

console.log('🕉️  Dharma Setu — Vedic Panchang Calculation');
console.log('============================================');
console.log(`📅 Date:             ${panchang.date}`);
console.log(`🌙 Tithi:            ${panchang.tithi}`);
console.log(`✨ Nakshatra:        ${panchang.nakshatra}`);
console.log(`🔱 Presiding Deity:  ${panchang.rulingDeity}`);
console.log(`📿 Daily Mantra:     ${panchang.prescribedMantra}`);

if (panchang.isEkadashi) console.log('🌟 Special:          Maha Ekadashi Vrata (Auspicious fasting day)');
if (panchang.isPurnima)  console.log('🌕 Special:          Purnima (Sacred Full Moon Day)');
if (panchang.isAmavasya) console.log('🌑 Special:          Amavasya (Sacred New Moon Day / Pitru Tarpanam)');
console.log('============================================\n');
