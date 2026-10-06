import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';

interface TriPillarShowcaseProps {
    onNavigate: (path: string) => void;
}

interface PillarData {
    id: string;
    title: string;
    titleSanskrit: string;
    tagline: string;
    description: string;
    features: { icon: string; label: string; desc: string }[];
    stats: { value: string; label: string }[];
    gradient: string;
    glowColor: string;
    accentHex: string;
    bgPattern: string;
    emoji: string;
    action: string;
    ctaText: string;
    ctaSecondaryText: string;
}

const PILLARS: PillarData[] = [
    {
        id: 'paroksha-seva',
        title: 'Paroksha Seva',
        titleSanskrit: 'परोक्ष सेवा',
        tagline: 'Ancient & Remote Temple Poojas',
        description: 'Reviving forgotten rural shrines and ancient temples. Devotees receive live personalized Sankalpa with Gotra & Nakshatra chanted by local hereditary archakas, with abhimantrit Prasad delivered directly to your doorstep. 100% seva proceeds support rural pujari families.',
        features: [
            { icon: '🛕', label: 'Remote & Ancient Mandirs', desc: 'Revive ancient rural shrines where daily rituals need support' },
            { icon: '📜', label: 'Live Vedic Sankalpa', desc: 'Real-time video with your Gotra, Nakshatra & family recited' },
            { icon: '📦', label: 'Blessed Prasad Delivery', desc: 'Abhimantrit Bhasma, Kumkum & Raksha Sutra to your home' },
            { icon: '🪔', label: 'Direct Pujari Sustenance', desc: '100% of seva fee directly supports rural priest families' },
        ],
        stats: [
            { value: 'Direct Seva', label: 'Zero Middlemen' },
            { value: 'Gotra & Nakshatra', label: 'Personalized Sankalpa' },
            { value: 'Rural Archakas', label: 'Direct Sustenance' },
            { value: '100%', label: 'Dedicated to Shrines' },
        ],
        gradient: 'from-[#FF6B35] via-[#F7931E] to-[#FFD700]',
        glowColor: 'rgba(255, 107, 53, 0.45)',
        accentHex: '#FF6B35',
        bgPattern: 'radial-gradient(circle at 20% 80%, rgba(255,107,53,0.18), transparent 60%), radial-gradient(circle at 80% 20%, rgba(255,215,0,0.12), transparent 50%)',
        emoji: '🪔',
        action: '/divyaMarga',
        ctaText: 'Book Remote Temple Pooja',
        ctaSecondaryText: 'Explore Remote Ancient Temples',
    },
    {
        id: 'dharma-mart',
        title: 'Dharma Mart',
        titleSanskrit: 'धर्म मार्ट (कृषक-सेतु)',
        tagline: 'Farm to Faith — 100% Direct from Farmers',
        description: 'Directly connecting devotees with verified Indian farmers. Farmers list their natural harvest directly — Bilona A2 Desi Cow Ghee, cold-pressed oils, organic grains, pure turmeric, and puja samagri. We verify purity in certified labs and deliver under our Satvik Seal with ₹0 middlemen.',
        features: [
            { icon: '🌾', label: 'Farmers List Directly', desc: 'Rural kisan families list their organic produce directly on the platform' },
            { icon: '🧪', label: 'Lab-Tested & Verified', desc: 'Tested for 0% chemicals, 0% pesticides, and 100% pure satvik grade' },
            { icon: '📦', label: 'Dharma Setu Satvik Seal', desc: 'Packaged with sacred care & QR origin traceability from farm' },
            { icon: '💰', label: '₹0 Middlemen Extraction', desc: 'Maximum earnings go straight to the rural farmer\'s bank account' },
        ],
        stats: [
            { value: 'Farm to Mandir', label: 'Indian Kisan Link' },
            { value: '100% Purity', label: 'Lab-Tested & Certified' },
            { value: 'Satvik Grade', label: 'A2 Desi Cow Bilona' },
            { value: 'Fair Value', label: 'Zero Middleman Cut' },
        ],
        gradient: 'from-[#00C853] via-[#2E7D32] to-[#1B5E20]',
        glowColor: 'rgba(0, 200, 83, 0.4)',
        accentHex: '#00C853',
        bgPattern: 'radial-gradient(circle at 80% 80%, rgba(0,200,83,0.16), transparent 60%), radial-gradient(circle at 20% 30%, rgba(27,94,32,0.12), transparent 50%)',
        emoji: '🌿',
        action: '/mart',
        ctaText: 'Shop Farmer Organic Mart',
        ctaSecondaryText: 'Farmer Listing Portal',
    },
    {
        id: 'knowledge',
        title: 'Knowledge',
        titleSanskrit: 'धर्म गुरुकुल',
        tagline: 'College Sessions, Books & Vedic Classes',
        description: 'Making timeless sacred wisdom freely accessible to the youth and modern seekers. Book verified Acharyas for college campus workshops, read authentic digital scriptures, attend live Sanskrit & philosophy classes, and explore curated spiritual libraries.',
        features: [
            { icon: '🎓', label: 'College Sessions', desc: 'Campus workshops on Bhagavad Gita, focus, mental health & Vedic science' },
            { icon: '📚', label: 'Sacred Scripture Library', desc: 'Vedas, Upanishads, Puranas, Gita with audio summaries & explanations' },
            { icon: '🧑‍🏫', label: 'Live Masterclasses', desc: 'Learn Sanskrit chanting, Vedic astronomy, and Yoga from Acharyas' },
            { icon: '📖', label: 'Curated Book Bundles', desc: 'Physical rare scripture collections delivered to students & seekers' },
        ],
        stats: [
            { value: 'Authentic Canon', label: 'Shruti, Smriti & Itihasa' },
            { value: 'Campus Sessions', label: 'College Workshops' },
            { value: 'Acharya Mentorship', label: 'Sanskrit & Philosophy' },
            { value: '100% Free', label: 'Universal Access' },
        ],
        gradient: 'from-[#7C4DFF] via-[#536DFE] to-[#448AFF]',
        glowColor: 'rgba(124, 77, 255, 0.4)',
        accentHex: '#7C4DFF',
        bgPattern: 'radial-gradient(circle at 30% 70%, rgba(124,77,255,0.16), transparent 60%), radial-gradient(circle at 70% 20%, rgba(68,138,255,0.1), transparent 50%)',
        emoji: '📚',
        action: '/knowledge',
        ctaText: 'Book a College Session',
        ctaSecondaryText: 'Browse Free Books & Classes',
    },
];

export const TriPillarShowcase = ({ onNavigate }: TriPillarShowcaseProps) => {
    const [expandedPillar, setExpandedPillar] = useState<string | null>(null);
    const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);

    return (
        <section id="three-pillars" className="relative py-24 md:py-32 overflow-hidden bg-[#FAF5ED] border-b border-[#E8DFC9]">
            {/* Soft Ambient Temple Glows */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#FF6B35]/8 rounded-full blur-[150px]" />
                <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-[#00C853]/8 rounded-full blur-[130px]" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#7C4DFF]/8 rounded-full blur-[120px]" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-16 md:mb-20"
                >
                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#3E1212]/5 border border-[#8C6D35]/30 mb-5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_#f59e0b]" />
                        <span className="text-xs font-serif tracking-[0.25em] text-[#8C6D35] font-bold uppercase">
                            त्रिस्तम्भ • The Three Primary Pillars
                        </span>
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-[0_0_8px_#f59e0b]" />
                    </div>
                    <h2 className="font-cormorant text-4xl sm:text-6xl lg:text-7xl font-bold text-[#3B0F0F] mb-4 leading-tight">
                        <span className="block font-serif text-3xl sm:text-4xl text-[#8C6D35] mb-2 font-normal">त्रिस्तम्भ</span>
                        <span>Three Pillars of Dharma Setu</span>
                    </h2>
                    <p className="text-[#6D4C41] text-base md:text-lg max-w-3xl mx-auto leading-relaxed font-light">
                        Our sacred mission centers on three core pillars: reviving ancient remote temples, directly empowering organic farmers, and imparting free Vedic wisdom to the youth.
                    </p>
                </motion.div>

                {/* The Three Pillar Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {PILLARS.map((pillar, index) => (
                        <motion.div
                            key={pillar.id}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.7, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
                            onMouseEnter={() => setHoveredPillar(pillar.id)}
                            onMouseLeave={() => setHoveredPillar(null)}
                            onClick={() => setExpandedPillar(expandedPillar === pillar.id ? null : pillar.id)}
                            className="group relative cursor-pointer"
                        >
                            <div
                                className={`relative rounded-[2rem] overflow-hidden border transition-all duration-500 ease-out ${
                                    hoveredPillar === pillar.id 
                                        ? 'border-[#D4AF37] shadow-2xl -translate-y-2' 
                                        : 'border-[#E8DFC9] shadow-md'
                                }`}
                                style={{
                                    willChange: 'transform, box-shadow',
                                    background: `linear-gradient(160deg, #FFFDF9 0%, #FAF5ED 100%)`,
                                    boxShadow: hoveredPillar === pillar.id 
                                        ? `0 24px 50px rgba(140,109,53,0.2), 0 0 35px ${pillar.glowColor.replace('0.4', '0.16')}` 
                                        : '0 8px 30px rgba(140,109,53,0.08)',
                                }}
                            >
                                {/* Background pattern */}
                                <div 
                                    className="absolute inset-0 pointer-events-none transition-opacity duration-700"
                                    style={{ 
                                        background: pillar.bgPattern,
                                        opacity: hoveredPillar === pillar.id ? 0.7 : 0.3,
                                    }} 
                                />

                                <div className="relative z-10 p-8 md:p-10">
                                    {/* Top Bar: Emoji + Badge */}
                                    <div className="flex items-center justify-between mb-8">
                                        <div 
                                            className="relative w-20 h-20 flex items-center justify-center rounded-2xl border transition-all duration-500"
                                            style={{
                                                background: `linear-gradient(135deg, ${pillar.accentHex}15, #FFFDF9)`,
                                                borderColor: hoveredPillar === pillar.id ? `${pillar.accentHex}60` : '#E8DFC9',
                                                boxShadow: hoveredPillar === pillar.id ? `0 0 25px ${pillar.glowColor.replace('0.4', '0.2')}` : 'none',
                                            }}
                                        >
                                            {/* Pulsing aura */}
                                            <div 
                                                className="absolute inset-[-4px] rounded-2xl border border-dashed animate-slow-spin pointer-events-none"
                                                style={{ borderColor: `${pillar.accentHex}30` }}
                                            />
                                            <span className="text-4xl" role="img">{pillar.emoji}</span>
                                        </div>
                                        <div 
                                            className="px-3 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase border"
                                            style={{
                                                background: `${pillar.accentHex}12`,
                                                borderColor: `${pillar.accentHex}35`,
                                                color: pillar.accentHex,
                                            }}
                                        >
                                            Core Pillar
                                        </div>
                                    </div>

                                    {/* Title Block */}
                                    <div className="mb-6">
                                        <span 
                                            className="text-sm font-serif tracking-[0.2em] mb-1.5 block font-bold"
                                            style={{ color: pillar.accentHex }}
                                        >
                                            {pillar.titleSanskrit}
                                        </span>
                                        <h3 
                                            className="text-3xl md:text-4xl font-bold text-[#3B0F0F] mb-2 font-serif"
                                            style={{ 
                                                fontFamily: "'Cinzel', 'Cormorant Garamond', serif",
                                            }}
                                        >
                                            {pillar.title}
                                        </h3>
                                        <p 
                                            className="text-sm font-serif italic text-[#795548]"
                                        >
                                            {pillar.tagline}
                                        </p>
                                    </div>

                                    {/* Description */}
                                    <p className="text-[#5D4037] text-sm leading-relaxed mb-8">
                                        {pillar.description}
                                    </p>

                                    {/* Feature Pills */}
                                    <div className="space-y-3 mb-8">
                                        {pillar.features.map((feature, fi) => (
                                            <motion.div
                                                key={fi}
                                                initial={{ opacity: 0, x: -10 }}
                                                whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }}
                                                transition={{ delay: 0.3 + fi * 0.08 }}
                                                className="flex items-start gap-3 p-3.5 rounded-xl bg-white/90 border border-[#E8DFC9] hover:border-[#D4AF37]/50 hover:bg-white transition-all duration-300 shadow-xs"
                                            >
                                                <span className="text-xl flex-shrink-0 mt-0.5">{feature.icon}</span>
                                                <div>
                                                    <span className="text-[#3B0F0F] text-sm font-semibold block">{feature.label}</span>
                                                    <span className="text-[#795548] text-xs leading-relaxed">{feature.desc}</span>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>

                                    {/* Stats Row */}
                                    <div className="grid grid-cols-2 gap-3 mb-8">
                                        {pillar.stats.map((stat, si) => (
                                            <div 
                                                key={si} 
                                                className="text-center p-3 rounded-xl border transition-all duration-300 bg-white/90 border-[#E8DFC9]"
                                            >
                                                <div 
                                                    className="text-xl md:text-2xl font-bold font-serif"
                                                    style={{ color: pillar.accentHex }}
                                                >
                                                    {stat.value}
                                                </div>
                                                <div className="text-[10px] text-[#795548] uppercase tracking-wider font-semibold mt-1">
                                                    {stat.label}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* CTA Buttons */}
                                    <div className="flex flex-col gap-3">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onNavigate(pillar.action); }}
                                            className="w-full py-3.5 rounded-full font-serif font-bold text-white text-sm tracking-wider flex items-center justify-center gap-3 transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] border shadow-md cursor-pointer"
                                            style={{
                                                background: `linear-gradient(135deg, #6B1717 0%, #4A0E0E 100%)`,
                                                borderColor: `rgba(212, 168, 83, 0.4)`,
                                                boxShadow: `0 4px 16px rgba(74, 14, 14, 0.35)`,
                                            }}
                                        >
                                            <span>{pillar.emoji}</span>
                                            {pillar.ctaText}
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); onNavigate(pillar.action); }}
                                            className="w-full py-3 rounded-full font-serif font-semibold text-sm tracking-wider flex items-center justify-center gap-2 bg-[#FAF5ED] border border-[#E8DFC9] hover:bg-[#F3EAD8] transition-all duration-300 text-[#3B0F0F] cursor-pointer"
                                        >
                                            {pillar.ctaSecondaryText}
                                            <span className="text-xs">→</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Bottom accent line */}
                                <div 
                                    className="h-[3px] w-full transition-opacity duration-500"
                                    style={{
                                        background: `linear-gradient(90deg, transparent, ${pillar.accentHex}, transparent)`,
                                        opacity: hoveredPillar === pillar.id ? 1 : 0.3,
                                    }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Bottom Visual Connector */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 }}
                    className="mt-16 text-center"
                >
                    <div className="inline-flex items-center gap-4 px-6 py-3 rounded-full bg-white/90 border border-[#E8DFC9] shadow-sm">
                        <span className="text-2xl">🪔</span>
                        <div className="w-8 h-[1px] bg-gradient-to-r from-[#FF6B35] to-transparent" />
                        <span className="text-2xl">🌿</span>
                        <div className="w-8 h-[1px] bg-gradient-to-r from-[#00C853] to-transparent" />
                        <span className="text-2xl">📚</span>
                        <span className="text-[#5D4037] text-xs font-serif tracking-wider ml-2 font-medium">
                            These three sacred pillars support everything we build
                        </span>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
