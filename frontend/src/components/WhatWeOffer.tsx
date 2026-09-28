import React from 'react';
import { motion } from 'motion/react';

interface WhatWeOfferProps {
    onNavigate: (path: string) => void;
    onOpenGuru?: () => void;
}

interface OfferItem {
    id: string;
    title: string;
    description: string;
    icon: string;
    path?: string;
    isCore?: boolean;
    coreBadge?: string;
    badgeColor?: string;
}

const OFFER_ITEMS: OfferItem[] = [
    {
        id: 'knowledge',
        title: 'Sacred Knowledge',
        description: 'Authentic texts, college campus sessions, and timeless learning resources.',
        icon: '📖',
        path: '/knowledge',
        isCore: true,
        coreBadge: 'Core Pillar 3',
        badgeColor: 'bg-[#7C4DFF]/15 text-[#512DA8] border-[#7C4DFF]/30',
    },
    {
        id: 'temple-guide',
        title: 'Temple & Ritual Guide',
        description: 'Find ancient remote temples, sacred rituals, festivals and live sankalpa.',
        icon: '🛕',
        path: '/divyaMarga',
        isCore: true,
        coreBadge: 'Core Pillar 1',
        badgeColor: 'bg-[#FF6B35]/15 text-[#D84315] border-[#FF6B35]/30',
    },
    {
        id: 'personal-guidance',
        title: 'Personal Guidance',
        description: 'Spiritual tools, daily sadhana practices and customised Vedic paths.',
        icon: '🧭',
        path: '/divyaMarga/sadhana',
    },
    {
        id: 'community',
        title: 'Community',
        description: 'Connect with like-minded seekers, hereditary priests, and Vedic scholars.',
        icon: '👥',
        path: '/satsang',
    },
    {
        id: 'dharma-daily',
        title: 'Dharma in Daily Life',
        description: 'Direct organic farm produce, satvik living, and practical wisdom for modern challenges.',
        icon: '🌱',
        path: '/mart',
        isCore: true,
        coreBadge: 'Core Pillar 2',
        badgeColor: 'bg-[#00C853]/15 text-[#2E7D32] border-[#00C853]/30',
    },
];

export const WhatWeOffer: React.FC<WhatWeOfferProps> = ({ onNavigate, onOpenGuru }) => {
    return (
        <section className="py-20 sm:py-28 bg-[#FAF5ED] border-b border-[#E8DFC9] relative overflow-hidden">
            {/* Subtle Mandala Watermarks in Background Corners */}
            <div className="absolute -left-20 -top-20 w-80 h-80 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full text-[#4A0E0E] animate-sacred-mandala">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.8" />
                    <path d="M 50 5 Q 70 30 50 50 Q 30 30 50 5 Z" fill="currentColor" opacity="0.3" />
                    <path d="M 50 95 Q 70 70 50 50 Q 30 70 50 95 Z" fill="currentColor" opacity="0.3" />
                    <path d="M 5 50 Q 30 70 50 50 Q 30 30 5 50 Z" fill="currentColor" opacity="0.3" />
                    <path d="M 95 50 Q 70 70 50 50 Q 70 30 95 50 Z" fill="currentColor" opacity="0.3" />
                </svg>
            </div>
            <div className="absolute -right-20 -bottom-20 w-80 h-80 opacity-5 pointer-events-none">
                <svg viewBox="0 0 100 100" className="w-full h-full text-[#4A0E0E] animate-sacred-mandala" style={{ animationDirection: 'reverse' }}>
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.8" />
                    <circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 2" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Header matching reference image */}
                <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
                    {/* Eyebrow: — WHAT WE OFFER — */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-8 sm:w-16 h-px bg-[#B8860B]/50"></div>
                        <span className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-[#8C6D35] uppercase font-serif">
                            WHAT WE OFFER
                        </span>
                        <div className="w-8 sm:w-16 h-px bg-[#B8860B]/50"></div>
                    </div>

                    {/* Headline */}
                    <h2 className="font-cormorant text-3xl sm:text-5xl lg:text-6xl font-bold text-[#3B0F0F] tracking-tight mb-4">
                        Everything You Need for Your Spiritual Journey
                    </h2>

                    {/* Subtitle */}
                    <p className="text-base sm:text-lg text-[#6D4C41] font-light">
                        Guidance, knowledge, and connection — all in one place.
                    </p>
                </div>

                {/* 5 Circular Items Grid matching reference image */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-6">
                    {OFFER_ITEMS.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: idx * 0.1 }}
                            onClick={() => {
                                if (item.id === 'personal-guidance' && onOpenGuru) {
                                    onOpenGuru();
                                } else if (item.path) {
                                    onNavigate(item.path);
                                }
                            }}
                            className="cursor-pointer group flex flex-col items-center text-center p-4 rounded-2xl hover:bg-white/60 transition-all duration-300 relative"
                        >
                            {/* Core Pillar Badge if applicable */}
                            {item.isCore && (
                                <span className={`absolute -top-2 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${item.badgeColor} shadow-xs`}>
                                    {item.coreBadge}
                                </span>
                            )}

                            {/* Circular Divine Golden Medallion */}
                            <div className="relative mb-5 mt-2">
                                {/* Outer Thin Golden Ring */}
                                <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-full border border-[#D4AF37]/40 flex items-center justify-center p-1.5 group-hover:border-[#D4AF37] group-hover:scale-105 transition-all duration-300 shadow-sm">
                                    {/* Inner Soft Golden Circle */}
                                    <div className="w-full h-full rounded-full bg-gradient-to-br from-[#F5EAD4] to-[#E9D8B6] flex items-center justify-center text-3xl group-hover:shadow-[0_0_20px_rgba(212,175,55,0.35)] transition-shadow">
                                        <span className="transform group-hover:scale-115 transition-transform duration-300">
                                            {item.icon}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Title */}
                            <h3 className="font-cormorant text-xl sm:text-2xl font-bold text-[#3B0F0F] mb-2 group-hover:text-[#6B1717] transition-colors">
                                {item.title}
                            </h3>

                            {/* Description */}
                            <p className="text-xs sm:text-sm text-[#795548] leading-relaxed max-w-[200px]">
                                {item.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
