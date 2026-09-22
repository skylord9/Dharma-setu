/**
 * Generates rich, unique inline SVG art for each item.
 * Completely offline - no external URLs, no CORS issues.
 */

export type ItemImageType = 'temple' | 'pooja' | 'yatra' | 'event' | 'book' | 'product' | 'general';

interface SvgImageOptions {
    name: string;
    type?: ItemImageType;
}

// --- Color palettes per category ---
const PALETTES = {
    temple: [
        ['#0a0400', '#2d1005', '#6b2a0a', '#c4600f', '#e8890d'],
        ['#020510', '#0a1430', '#1a3a80', '#2d5fc4', '#4a90e8'],
        ['#08010a', '#220530', '#550d80', '#9030c4', '#c060e8'],
        ['#010805', '#052a10', '#0d6030', '#20a050', '#3adc78'],
        ['#0a0202', '#2d0505', '#6b0d0d', '#c42020', '#e84040'],
        ['#080700', '#251f00', '#5c4a00', '#b08a00', '#f0c000'],
    ],
    pooja: [
        ['#0f0500', '#3a1200', '#8a3200', '#d96000', '#f0a020'],
        ['#020a14', '#062540', '#0e508a', '#1a88c4', '#30c0f0'],
        ['#0a0208', '#280520', '#5f0d4a', '#b01880', '#e030b0'],
        ['#050f02', '#102808', '#245e18', '#3ca030', '#60e050'],
        ['#100005', '#300015', '#700030', '#c00060', '#f000a0'],
        ['#04000a', '#100020', '#280050', '#5000a0', '#9000e0'],
    ],
    yatra: [
        ['#020810', '#062030', '#0e4a70', '#1880b0', '#30c0f0'],
        ['#080505', '#201010', '#4a2020', '#8a3838', '#c45050'],
        ['#050020', '#100058', '#2000c0', '#5020e0', '#8040ff'],
        ['#021008', '#063020', '#0e7040', '#1ab870', '#30f098'],
    ],
    event: [
        ['#060005', '#180015', '#3c0038', '#800080', '#d000d0'],
        ['#000510', '#001530', '#004080', '#0080d0', '#00c0ff'],
        ['#050800', '#141f00', '#2e4800', '#5a9000', '#90e000'],
        ['#100500', '#301500', '#703500', '#c06000', '#f09000'],
    ],
    book: [
        ['#080510', '#201030', '#4a2870', '#8a4ac0', '#c080f0'],
        ['#0a0802', '#281e04', '#5e480e', '#a87820', '#f0b030'],
    ],
    product: [
        ['#080400', '#201000', '#4a2800', '#905000', '#d08000'],
        ['#020800', '#062000', '#0e5000', '#1a9000', '#30d000'],
        ['#000c10', '#002030', '#005060', '#009090', '#00c0d0'],
    ],
    general: [
        ['#0a0600', '#261600', '#5e3600', '#b06000', '#e09000'],
        ['#050810', '#121f28', '#234858', '#3878a0', '#50b0e0'],
    ],
};

// Sacred SVG symbols — inline paths so they render correctly in all browsers
// regardless of font availability. Each returns a <g> fragment used inside the SVG.
const SYMBOL_SVG: Record<string, string[]> = {
    // Temple: Gopuram silhouette, Om, Shankh outline, Trishul, Lotus, Swastika, Kalash
    temple: [
        // Om (ॐ) as path — works everywhere
        `<text x="200" y="155" font-size="72" text-anchor="middle" dominant-baseline="middle" font-family="serif" fill="currentColor" opacity="0.85">\u0950</text>`,
        // Gopuram (temple tower) paths
        `<g transform="translate(200,130) scale(1.8)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.8"><rect x="-18" y="10" width="36" height="20" rx="1"/><rect x="-14" y="-2" width="28" height="12" rx="1"/><rect x="-10" y="-12" width="20" height="10" rx="1"/><rect x="-6" y="-20" width="12" height="8" rx="1"/><path d="M-3 -20 L0 -26 L3 -20"/><circle cx="0" cy="-27" r="2" fill="currentColor"/><path d="M-8 30 L-8 18 Q0 14 8 18 L8 30"/></g>`,
        // Trishul
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.8" opacity="0.82" stroke-linecap="round"><line x1="0" y1="-28" x2="0" y2="28"/><path d="M0 -10 Q-10 -18 -11 -26"/><path d="M0 -10 Q10 -18 11 -26"/><circle cx="-11" cy="-27" r="1.5" fill="currentColor"/><circle cx="0" cy="-29" r="1.5" fill="currentColor"/><circle cx="11" cy="-27" r="1.5" fill="currentColor"/><path d="M-8 -6 Q0 -4 8 -6"/></g>`,
        // Lotus
        `<g transform="translate(200,130) scale(1.5)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82"><ellipse cx="0" cy="-8" rx="8" ry="16" transform="rotate(0)"/><ellipse cx="0" cy="-8" rx="8" ry="16" transform="rotate(45)"/><ellipse cx="0" cy="-8" rx="8" ry="16" transform="rotate(90)"/><ellipse cx="0" cy="-8" rx="8" ry="16" transform="rotate(135)"/><circle cx="0" cy="0" r="5"/></g>`,
        // Shankh (conch)
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><path d="M4 -18 Q16 -14 14 2 Q12 12 6 16 Q0 18 -4 14 Q-10 8 -8 -2 Q-6 -10 0 -12 Q6 -14 4 -18Z"/><path d="M4 -8 Q10 -6 9 2 Q8 8 4 10 Q0 11 -2 8 Q-4 4 -2 0 Q0 -2 4 -8"/><path d="M-4 14 L-6 22 Q-4 25 0 24 L4 14"/></g>`,
        // Kalash
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><circle cx="0" cy="-20" r="6"/><path d="M-6 -16 Q-10 -20 -12 -15"/><path d="M6 -16 Q10 -20 12 -15"/><ellipse cx="0" cy="-10" rx="7" ry="2"/><path d="M-7 -10 Q-10 -2 -8 6 Q-6 12 0 14 Q6 12 8 6 Q10 -2 7 -10"/><line x1="-5" y1="-3" x2="5" y2="-3"/><ellipse cx="0" cy="14" rx="6" ry="2"/><path d="M-5 14 L-5 20 Q-5 22 0 22 Q5 22 5 20 L5 14"/><ellipse cx="0" cy="22" rx="7" ry="1.5" fill="currentColor" opacity="0.3"/></g>`,
        // Swastika (auspicious symbol, right-facing)
        `<g transform="translate(200,130) scale(1.5)" fill="none" stroke="currentColor" stroke-width="3" opacity="0.82" stroke-linecap="square"><line x1="-18" y1="0" x2="18" y2="0"/><line x1="0" y1="-18" x2="0" y2="18"/><polyline points="-18,-8 -8,-8 -8,-18"/><polyline points="8,-18 8,-8 18,-8"/><polyline points="18,8 8,8 8,18"/><polyline points="-8,18 -8,8 -18,8"/></g>`,
    ],
    // Pooja: Deepam, Incense, Bell, Flowers, Agni, Kumkum pot
    pooja: [
        // Deepam (oil lamp) — detailed
        `<g transform="translate(200,130) scale(1.7)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.85" stroke-linecap="round"><path d="M-2 -20 Q1 -14 0.5 -10 Q1 -12 2.5 -11 Q2 -7 0 -6 Q-2 -7 -2.5 -11 Q-1 -12 -0.5 -10 Q-1 -14 -2 -20Z" fill="currentColor" opacity="0.9" stroke="none"/><path d="M-10 4 Q-10 -6 0 -6 Q10 -6 10 4"/><ellipse cx="0" cy="4" rx="11" ry="3"/><path d="M-7 7 L-7 14 Q-7 17 0 17 Q7 17 7 14 L7 7"/><ellipse cx="0" cy="17" rx="9" ry="2.5" fill="currentColor" opacity="0.25"/></g>`,
        // Bell
        `<g transform="translate(200,130) scale(1.7)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><path d="M-14 10 Q-14 -12 0 -14 Q14 -12 14 10Z"/><path d="M-16 10 L16 10"/><ellipse cx="0" cy="12" rx="5" ry="2.5"/><circle cx="0" cy="15" r="2.5" fill="currentColor" opacity="0.6"/><line x1="0" y1="-14" x2="0" y2="-20"/><circle cx="0" cy="-21" r="2"/></g>`,
        // Agni / fire
        `<g transform="translate(200,130) scale(1.6)" opacity="0.85"><path d="M0 -24 C6 -14 4 -6 5 -2 C7 -8 10 -10 11 -4 C10 6 4 12 0 14 C-4 12 -10 6 -11 -4 C-10 -10 -7 -8 -5 -2 C-4 -6 -6 -14 0 -24Z" fill="currentColor" opacity="0.8" stroke="none"/><path d="M0 -14 C3 -8 2 -2 3 0 C4 -4 6 -5 6 -1 C5 5 2 8 0 9 C-2 8 -5 5 -6 -1 C-6 -5 -4 -4 -3 0 C-2 -2 -3 -8 0 -14Z" fill="white" opacity="0.5" stroke="none"/></g>`,
        // Lotus
        `<g transform="translate(200,130) scale(1.5)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82"><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(0)"/><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(60)"/><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(120)"/><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(180)"/><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(240)"/><ellipse cx="0" cy="-8" rx="7" ry="14" transform="rotate(300)"/><circle cx="0" cy="0" r="6"/></g>`,
        // Incense sticks
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><line x1="-8" y1="20" x2="-4" y2="-20"/><line x1="0" y1="20" x2="2" y2="-22"/><line x1="8" y1="20" x2="6" y2="-20"/><path d="M-5 -20 Q-3 -26 -4 -22"/><path d="M1 -22 Q3 -28 2 -24"/><path d="M5 -20 Q7 -26 6 -22"/><ellipse cx="0" cy="22" rx="12" ry="4"/></g>`,
        // Kumkum pot / Sindoor
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><ellipse cx="0" cy="-14" rx="6" ry="2"/><path d="M-6 -14 Q-10 0 -8 10 Q-6 18 0 18 Q6 18 8 10 Q10 0 6 -14"/><ellipse cx="0" cy="18" rx="8" ry="2.5"/><ellipse cx="0" cy="-14" rx="3" ry="1" fill="currentColor" opacity="0.4"/></g>`,
    ],
    // Yatra: Mountains, Footsteps, Flag, Path, Om, Compass
    yatra: [
        // Om
        `<text x="200" y="155" font-size="72" text-anchor="middle" dominant-baseline="middle" font-family="serif" fill="currentColor" opacity="0.8">\u0950</text>`,
        // Mountain with sun
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><path d="M-22 18 L-10 -8 L0 4 L10 -18 L22 18Z"/><path d="M7 -18 L2 -10 L12 -10Z" fill="currentColor" opacity="0.3"/><circle cx="16" cy="-22" r="5"/><line x1="16" y1="-30" x2="16" y2="-27"/><line x1="16" y1="-17" x2="16" y2="-14"/><line x1="8" y1="-22" x2="11" y2="-22"/><line x1="21" y1="-22" x2="24" y2="-22"/></g>`,
        // Compass rose
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.82"><circle cx="0" cy="0" r="22"/><circle cx="0" cy="0" r="14"/><line x1="0" y1="-22" x2="0" y2="22"/><line x1="-22" y1="0" x2="22" y2="0"/><line x1="-15" y1="-15" x2="15" y2="15"/><line x1="15" y1="-15" x2="-15" y2="15"/><polygon points="0,-22 -4,-12 0,-8 4,-12" fill="currentColor" opacity="0.7"/><circle cx="0" cy="0" r="3" fill="currentColor"/></g>`,
        // Footsteps / Padukas
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><ellipse cx="-8" cy="-8" rx="6" ry="10" transform="rotate(-10,-8,-8)"/><ellipse cx="8" cy="8" rx="6" ry="10" transform="rotate(10,8,8)"/><circle cx="-10" cy="-16" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="-7" cy="-17" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="-4" cy="-17" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="6" cy="15" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="9" cy="16" r="1.5" fill="currentColor" opacity="0.5"/><circle cx="12" cy="15" r="1.5" fill="currentColor" opacity="0.5"/></g>`,
        // Temple flag / Dhvaja
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><line x1="0" y1="22" x2="0" y2="-26"/><path d="M0 -26 Q16 -20 12 -10 Q8 0 0 -4"/><circle cx="0" cy="-27" r="2.5" fill="currentColor" opacity="0.6"/></g>`,
        // Pilgrimage path
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round" stroke-dasharray="4 3"><path d="M-20 20 Q-5 10 0 0 Q5 -10 20 -20"/></g>`,
    ],
    // Event: Star, Diya, Bell, Drum, Flower
    event: [
        // 8-pointed star
        `<g transform="translate(200,130) scale(1.6)" fill="currentColor" opacity="0.82"><path d="M0-24L3-8L16-16L8-3L24 0L8 3L16 16L3 8L0 24L-3 8L-16 16L-8 3L-24 0L-8-3L-16-16L-3-8Z"/></g>`,
        // Diya with glow
        `<g transform="translate(200,130) scale(1.8)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.85" stroke-linecap="round"><path d="M-2 -20 Q1 -14 0.5 -10 Q1 -12 2.5 -11 Q2 -7 0 -6 Q-2 -7 -2.5 -11 Q-1 -12 -0.5 -10 Q-1 -14 -2 -20Z" fill="currentColor" opacity="0.9" stroke="none"/><path d="M-10 4 Q-10 -6 0 -6 Q10 -6 10 4"/><ellipse cx="0" cy="4" rx="11" ry="3"/><path d="M-7 7 L-7 14 Q-7 17 0 17 Q7 17 7 14 L7 7"/></g>`,
        // Bell
        `<g transform="translate(200,130) scale(1.8)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><path d="M-14 10 Q-14 -12 0 -14 Q14 -12 14 10Z"/><path d="M-16 10 L16 10"/><ellipse cx="0" cy="12" rx="5" ry="2.5"/><circle cx="0" cy="15" r="2.5" fill="currentColor" opacity="0.6"/></g>`,
        // Drum / Damaru
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.82" stroke-linecap="round"><ellipse cx="0" cy="-12" rx="14" ry="6"/><ellipse cx="0" cy="12" rx="14" ry="6"/><line x1="-14" y1="-12" x2="-14" y2="12"/><line x1="14" y1="-12" x2="14" y2="12"/><line x1="-14" y1="-9" x2="14" y2="9"/><line x1="-14" y1="9" x2="14" y2="-9"/></g>`,
        // Rangoli flower
        `<g transform="translate(200,130) scale(1.5)" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.82">${[0,45,90,135,180,225,270,315].map(a => {
            const r = a * Math.PI / 180;
            const x = 12 * Math.cos(r), y = 12 * Math.sin(r);
            return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="10" transform="rotate(${a},${x.toFixed(1)},${y.toFixed(1)})"/>`;
        }).join('')}<circle cx="0" cy="0" r="5" fill="currentColor" opacity="0.3"/></g>`,
    ],
    // Book
    book: [
        // Open book
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><path d="M0 -18 Q-16 -20 -24 -14 L-24 18 Q-16 12 0 14Z"/><path d="M0 -18 Q16 -20 24 -14 L24 18 Q16 12 0 14Z"/><line x1="0" y1="-18" x2="0" y2="14"/><line x1="-20" y1="-4" x2="-4" y2="-4"/><line x1="-20" y1="2" x2="-4" y2="2"/><line x1="4" y1="-4" x2="20" y2="-4"/><line x1="4" y1="2" x2="20" y2="2"/></g>`,
        // Scroll
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><path d="M-18 -16 Q-18 -22 -12 -22 Q-6 -22 -6 -16 L-6 16 Q-6 22 -12 22 Q-18 22 -18 16 Q-18 10 -12 10 L18 10 Q24 10 24 16 Q24 22 18 22 Q12 22 12 16 L12 -16 Q12 -22 18 -22 Q24 -22 24 -16"/><line x1="-6" y1="-8" x2="12" y2="-8"/><line x1="-6" y1="-2" x2="12" y2="-2"/><line x1="-6" y1="4" x2="12" y2="4"/></g>`,
    ],
    // Product
    product: [
        // Leaf / herbal
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><path d="M0 20 Q-20 0 -10 -20 Q0 -26 10 -20 Q20 0 0 20Z"/><line x1="0" y1="20" x2="0" y2="-20"/><line x1="0" y1="0" x2="-10" y2="-8"/><line x1="0" y1="-6" x2="8" y2="-14"/></g>`,
        // Pot / vessel
        `<g transform="translate(200,130) scale(1.6)" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.83" stroke-linecap="round"><ellipse cx="0" cy="-14" rx="8" ry="2.5"/><path d="M-8 -14 Q-16 0 -12 12 Q-8 20 0 20 Q8 20 12 12 Q16 0 8 -14"/><ellipse cx="0" cy="20" rx="12" ry="3"/><line x1="-10" y1="-2" x2="10" y2="-2"/></g>`,
        // Flower mala
        `<g transform="translate(200,130) scale(1.4)" fill="none" stroke="currentColor" stroke-width="1.2" opacity="0.82">${[0,30,60,90,120,150,180,210,240,270,300,330].map(a => {
            const r = a * Math.PI / 180;
            const x = 18 * Math.cos(r), y = 18 * Math.sin(r);
            return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="currentColor" opacity="0.4"/>`;
        }).join('')}<circle cx="0" cy="0" r="18"/><circle cx="0" cy="0" r="6" fill="currentColor" opacity="0.2"/></g>`,
    ],
    // General
    general: [
        // Om
        `<text x="200" y="155" font-size="72" text-anchor="middle" dominant-baseline="middle" font-family="serif" fill="currentColor" opacity="0.8">\u0950</text>`,
        // Chakra wheel
        `<g transform="translate(200,130) scale(1.5)" fill="none" stroke="currentColor" stroke-width="1.4" opacity="0.82"><circle cx="0" cy="0" r="22"/><circle cx="0" cy="0" r="14"/><circle cx="0" cy="0" r="5" fill="currentColor" opacity="0.3"/>${[0,30,60,90,120,150,180,210,240,270,300,330].map(a => {
            const r = a * Math.PI / 180;
            return `<line x1="${(5*Math.cos(r)).toFixed(1)}" y1="${(5*Math.sin(r)).toFixed(1)}" x2="${(22*Math.cos(r)).toFixed(1)}" y2="${(22*Math.sin(r)).toFixed(1)}"/>`;
        }).join('')}</g>`,
    ],
};

function hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
}

function buildPoojaSvg(name: string, hash: number, colors: string[], symbolSvg: string): string {
    const c0 = colors[0], c1 = colors[1], c2 = colors[2], c3 = colors[3], c4 = colors[4];
    const r1 = 80 + (hash % 20), r2 = 55 + (hash % 15), r3 = 35 + (hash % 10);
    const dashA = `${4 + hash % 4} ${6 + hash % 4}`;
    const shortName = name.length > 22 ? name.substring(0, 20) + '...' : name;
    const coloredSymbol = symbolSvg.replace(/stroke="currentColor"/g, `stroke="${c4}"`).replace(/fill="currentColor"/g, `fill="${c4}"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <radialGradient id="bg" cx="40%" cy="35%" r="70%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.9"/>
      <stop offset="60%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c0}"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="${c4}" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blr"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  <ellipse cx="200" cy="130" rx="130" ry="100" fill="url(#glow)" filter="url(#blr)" opacity="0.8"/>
  <circle cx="200" cy="130" r="${r1}" fill="none" stroke="${c3}" stroke-width="0.8" stroke-dasharray="${dashA}" opacity="0.45"/>
  <circle cx="200" cy="130" r="${r2}" fill="none" stroke="${c4}" stroke-width="0.6" opacity="0.35"/>
  <circle cx="200" cy="130" r="${r3}" fill="none" stroke="${c3}" stroke-width="1" stroke-dasharray="3 5" opacity="0.55"/>
  ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
        const rad = a * Math.PI / 180;
        const px = 200 + r2 * Math.cos(rad), py = 130 + r2 * Math.sin(rad);
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3" fill="${c4}" opacity="0.5"/>`;
    }).join('')}
  ${coloredSymbol}
  <line x1="110" y1="205" x2="290" y2="205" stroke="${c3}" stroke-width="0.8" opacity="0.5"/>
  <text x="200" y="228" font-size="12" text-anchor="middle" fill="${c4}" opacity="0.85" font-family="Georgia,serif" letter-spacing="1">${shortName}</text>
  <text x="200" y="250" font-size="8" text-anchor="middle" fill="${c3}" opacity="0.4" letter-spacing="2">SACRED RITUAL</text>
  <rect y="260" width="400" height="40" fill="${c0}" opacity="0.6"/>
</svg>`;
}

function buildEventSvg(name: string, hash: number, colors: string[], symbolSvg: string): string {
    const c0 = colors[0], c1 = colors[1], c2 = colors[2], c3 = colors[3], c4 = colors[4];
    const r1 = 90 + (hash % 20);
    const shortName = name.length > 22 ? name.substring(0, 20) + '...' : name;
    const coloredSymbol = symbolSvg.replace(/stroke="currentColor"/g, `stroke="${c4}"`).replace(/fill="currentColor"/g, `fill="${c4}"`);
    const starLines = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => {
        const rad = a * Math.PI / 180;
        const x1 = 200 + (r1 - 20) * Math.cos(rad), y1 = 130 + (r1 - 20) * Math.sin(rad);
        const x2 = 200 + r1 * Math.cos(rad), y2 = 130 + r1 * Math.sin(rad);
        return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c4}" stroke-width="0.8" opacity="0.5"/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <radialGradient id="bg" cx="50%" cy="40%" r="70%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c0}"/>
    </radialGradient>
    <radialGradient id="starGlow" cx="50%" cy="43%" r="45%">
      <stop offset="0%" stop-color="${c4}" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blr"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  <circle cx="200" cy="130" r="110" fill="url(#starGlow)" filter="url(#blr)" opacity="0.9"/>
  ${starLines}
  <circle cx="200" cy="130" r="${r1}" fill="none" stroke="${c3}" stroke-width="1" stroke-dasharray="6 10" opacity="0.4"/>
  <circle cx="200" cy="130" r="50" fill="none" stroke="${c4}" stroke-width="1.5" opacity="0.3"/>
  ${[30, 90, 150, 210, 270, 330].map(a => {
        const rad = a * Math.PI / 180;
        const px = 200 + 75 * Math.cos(rad), py = 130 + 75 * Math.sin(rad);
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.5" fill="${c4}" opacity="0.7"/>`;
    }).join('')}
  ${coloredSymbol}
  <line x1="90" y1="205" x2="310" y2="205" stroke="${c3}" stroke-width="0.8" opacity="0.4"/>
  <text x="200" y="228" font-size="12" text-anchor="middle" fill="${c4}" opacity="0.85" font-family="Georgia,serif" letter-spacing="1">${shortName}</text>
  <text x="200" y="250" font-size="8" text-anchor="middle" fill="${c3}" opacity="0.4" letter-spacing="2">SACRED EVENT</text>
  <rect y="262" width="400" height="38" fill="${c0}" opacity="0.55"/>
</svg>`;
}

function buildTempleSvg(name: string, hash: number, colors: string[], symbolSvg: string): string {
    const c0 = colors[0], c1 = colors[1], c2 = colors[2], c3 = colors[3], c4 = colors[4];
    const shortName = name.length > 24 ? name.substring(0, 22) + '...' : name;
    const r1 = 85 + (hash % 25), r2 = 60 + (hash % 18), r3 = 40 + (hash % 12);
    const coloredSymbol = symbolSvg.replace(/stroke="currentColor"/g, `stroke="${c4}"`).replace(/fill="currentColor"/g, `fill="${c4}"`);
    const d8 = [0, 45, 90, 135, 180, 225, 270, 315].map(a => {
        const rad = a * Math.PI / 180;
        const px = 200 + r2 * Math.cos(rad), py = 130 + r2 * Math.sin(rad);
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.5" fill="${c4}" opacity="0.5"/>`;
    }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c0}"/>
      <stop offset="45%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c0}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="43%" r="50%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blr"><feGaussianBlur stdDeviation="5"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  <ellipse cx="200" cy="130" rx="140" ry="110" fill="url(#glow)" filter="url(#blr)"/>
  <circle cx="200" cy="130" r="${r1}" fill="none" stroke="${c3}" stroke-width="0.8" stroke-dasharray="5 8" opacity="0.4"/>
  <circle cx="200" cy="130" r="${r2}" fill="none" stroke="${c3}" stroke-width="0.5" opacity="0.3"/>
  <circle cx="200" cy="130" r="${r3}" fill="none" stroke="${c4}" stroke-width="1" stroke-dasharray="2 4" opacity="0.55"/>
  ${d8}
  <line x1="200" y1="${130 - r1}" x2="200" y2="${130 - r3}" stroke="${c4}" stroke-width="0.5" opacity="0.3"/>
  <line x1="200" y1="${130 + r3}" x2="200" y2="${130 + r1}" stroke="${c4}" stroke-width="0.5" opacity="0.3"/>
  <line x1="${200 - r1}" y1="130" x2="${200 - r3}" y2="130" stroke="${c4}" stroke-width="0.5" opacity="0.3"/>
  <line x1="${200 + r3}" y1="130" x2="${200 + r1}" y2="130" stroke="${c4}" stroke-width="0.5" opacity="0.3"/>
  ${coloredSymbol}
  <rect y="218" width="400" height="82" fill="${c0}" opacity="0.7"/>
  <line x1="80" y1="222" x2="320" y2="222" stroke="${c3}" stroke-width="0.6" opacity="0.4"/>
  <text x="200" y="244" font-size="12.5" text-anchor="middle" fill="${c4}" opacity="0.9" font-family="Georgia,serif" letter-spacing="1.5">${shortName}</text>
  <text x="200" y="262" font-size="8.5" text-anchor="middle" fill="${c3}" opacity="0.45" letter-spacing="2.5">SACRED TEMPLE</text>
</svg>`;
}

function buildYatraSvg(name: string, hash: number, colors: string[], symbolSvg: string): string {
    const c0 = colors[0], c1 = colors[1], c2 = colors[2], c3 = colors[3], c4 = colors[4];
    const shortName = name.length > 22 ? name.substring(0, 20) + '...' : name;
    const coloredSymbol = symbolSvg.replace(/stroke="currentColor"/g, `stroke="${c4}"`).replace(/fill="currentColor"/g, `fill="${c4}"`);
    const peak1 = 120 + (hash % 30);
    const peak2 = 80 + ((hash >> 3) % 40);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <linearGradient id="sky" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${c0}"/>
      <stop offset="60%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="sun" cx="70%" cy="20%" r="25%">
      <stop offset="0%" stop-color="${c4}" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blr"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#sky)"/>
  <ellipse cx="290" cy="65" rx="60" ry="60" fill="url(#sun)" filter="url(#blr)"/>
  <circle cx="290" cy="65" r="18" fill="${c4}" opacity="0.5"/>
  <path d="M0 300 L60 ${230 - (hash % 20)} L120 195 L180 ${220 - (hash % 15)} L240 200 L300 ${210 - (hash % 25)} L360 195 L400 220 L400 300Z" fill="${c1}" opacity="0.45"/>
  <path d="M0 300 L50 250 L100 ${peak1} L150 215 L200 ${peak2} L260 200 L310 ${peak1 + 20} L360 ${peak2 + 15} L400 250 L400 300Z" fill="${c2}" opacity="0.7"/>
  <path d="M100 ${peak1} L85 ${peak1 + 25} L115 ${peak1 + 25}Z" fill="white" opacity="0.3"/>
  <path d="M30 280 Q200 240 370 280" stroke="${c4}" stroke-width="1" fill="none" stroke-dasharray="4 6" opacity="0.35"/>
  ${coloredSymbol}
  <rect y="258" width="400" height="42" fill="${c0}" opacity="0.8"/>
  <line x1="100" y1="263" x2="300" y2="263" stroke="${c3}" stroke-width="0.6" opacity="0.4"/>
  <text x="200" y="282" font-size="12" text-anchor="middle" fill="${c4}" opacity="0.9" font-family="Georgia,serif" letter-spacing="1">${shortName}</text>
</svg>`;
}

function buildGenericSvg(name: string, type: ItemImageType, hash: number, colors: string[], symbolSvg: string): string {
    const c0 = colors[0], c1 = colors[1], c2 = colors[2], c3 = colors[3], c4 = colors[4];
    const r1 = 80 + (hash % 30), r2 = 55 + (hash % 20);
    const shortName = name.length > 24 ? name.substring(0, 22) + '...' : name;
    const typeLabel = type.toUpperCase();
    const coloredSymbol = symbolSvg.replace(/stroke="currentColor"/g, `stroke="${c4}"`).replace(/fill="currentColor"/g, `fill="${c4}"`);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" width="400" height="300">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${c0}"/>
      <stop offset="50%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c0}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="43%" r="50%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.3"/>
      <stop offset="100%" stop-color="${c0}" stop-opacity="0"/>
    </radialGradient>
    <filter id="blr"><feGaussianBlur stdDeviation="4"/></filter>
  </defs>
  <rect width="400" height="300" fill="url(#bg)"/>
  <ellipse cx="200" cy="130" rx="150" ry="120" fill="url(#glow)" filter="url(#blr)"/>
  <circle cx="200" cy="130" r="${r1}" fill="none" stroke="${c3}" stroke-width="0.8" stroke-dasharray="5 8" opacity="0.4"/>
  <circle cx="200" cy="130" r="${r2}" fill="none" stroke="${c3}" stroke-width="0.5" opacity="0.3"/>
  ${coloredSymbol}
  <line x1="100" y1="208" x2="300" y2="208" stroke="${c3}" stroke-width="0.6" opacity="0.4"/>
  <text x="200" y="230" font-size="12" text-anchor="middle" fill="${c4}" opacity="0.88" font-family="Georgia,serif" letter-spacing="1">${shortName}</text>
  <text x="200" y="250" font-size="8" text-anchor="middle" fill="${c3}" opacity="0.4" letter-spacing="2">${typeLabel}</text>
  <rect y="265" width="400" height="35" fill="${c0}" opacity="0.55"/>
</svg>`;
}

export function generateItemSvg({ name, type = 'general' }: SvgImageOptions): string {
    const hash = hashCode(name + type);
    const palette = PALETTES[type] || PALETTES.general;
    const colors = palette[hash % palette.length];
    const symbolList = SYMBOL_SVG[type] || SYMBOL_SVG.general;
    const symbolSvg = symbolList[hash % symbolList.length];

    let svg: string;
    if (type === 'pooja') {
        svg = buildPoojaSvg(name, hash, colors, symbolSvg);
    } else if (type === 'event') {
        svg = buildEventSvg(name, hash, colors, symbolSvg);
    } else if (type === 'temple') {
        svg = buildTempleSvg(name, hash, colors, symbolSvg);
    } else if (type === 'yatra') {
        svg = buildYatraSvg(name, hash, colors, symbolSvg);
    } else {
        svg = buildGenericSvg(name, type, hash, colors, symbolSvg);
    }

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function getItemFallbackImage(name: string, type: ItemImageType = 'general'): string {
    return generateItemSvg({ name, type });
}
