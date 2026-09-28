import React from 'react';
import { motion } from 'motion/react';

interface HowItWorksProps {
    onNavigate: (path: string) => void;
    onOpenAuth?: () => void;
}

interface StepItem {
    step: number;
    title: string;
    description: string;
    icon: string;
    action?: string;
}

const STEPS: StepItem[] = [
    {
        step: 1,
        title: 'Create Your Profile',
        description: 'Tell us what you seek, your kuladevata, and spiritual interests.',
        icon: '👤',
        action: 'auth',
    },
    {
        step: 2,
        title: 'Explore',
        description: 'Discover 500+ remote temples, farmer-direct produce, and sacred courses.',
        icon: '🧭',
        action: '/divyaMarga',
    },
    {
        step: 3,
        title: 'Save & Follow',
        description: 'Revive ancient rural temples, book campus sessions, and order pure satvik essentials.',
        icon: '🔖',
        action: '/mart',
    },
    {
        step: 4,
        title: 'Grow',
        description: 'Live with more clarity, inner peace, satvik vitality, and sacred purpose.',
        icon: '🪷',
        action: '/knowledge',
    },
];

export const HowItWorks: React.FC<HowItWorksProps> = ({ onNavigate, onOpenAuth }) => {
    return (
        <section id="how-it-works" className="py-24 sm:py-32 bg-temple-maroon text-[#FFF8E7] relative overflow-hidden">
            {/* Sacred Kolam / Mandala Watermarks in Background */}
            <div className="absolute top-0 left-0 w-96 h-96 opacity-10 pointer-events-none -translate-x-1/3 -translate-y-1/3">
                <svg viewBox="0 0 200 200" className="w-full h-full text-amber-300 animate-sacred-mandala">
                    <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                    <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="0.8" />
                    <circle cx="100" cy="100" r="30" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                        <line
                            key={i}
                            x1="100"
                            y1="10"
                            x2="100"
                            y2="190"
                            stroke="currentColor"
                            strokeWidth="0.5"
                            transform={`rotate(${angle} 100 100)`}
                        />
                    ))}
                </svg>
            </div>

            <div className="absolute bottom-0 right-0 w-96 h-96 opacity-10 pointer-events-none translate-x-1/3 translate-y-1/3">
                <svg viewBox="0 0 200 200" className="w-full h-full text-amber-300 animate-sacred-mandala" style={{ animationDirection: 'reverse' }}>
                    <circle cx="100" cy="100" r="85" fill="none" stroke="currentColor" strokeWidth="1" />
                    <path d="M 100 15 L 120 70 L 180 70 L 130 110 L 150 170 L 100 135 L 50 170 L 70 110 L 20 70 L 80 70 Z" fill="none" stroke="currentColor" strokeWidth="0.8" />
                </svg>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Header matching reference image */}
                <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
                    {/* Eyebrow: — HOW IT WORKS — */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-8 sm:w-16 h-px bg-amber-400/50"></div>
                        <span className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-amber-300 uppercase font-serif">
                            HOW IT WORKS
                        </span>
                        <div className="w-8 sm:w-16 h-px bg-amber-400/50"></div>
                    </div>

                    {/* Headline */}
                    <h2 className="font-cormorant text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FFF8E7] tracking-tight mb-4 drop-shadow-sm">
                        Your Path, Your Pace
                    </h2>
                </div>

                {/* 4 Connected Circular Step Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
                    {STEPS.map((step, idx) => (
                        <div key={step.step} className="flex flex-col items-center text-center relative group">
                            {/* Connecting Arrow between items on large screens */}
                            {idx < STEPS.length - 1 && (
                                <div className="hidden lg:block absolute top-10 left-[68%] w-[64%] h-px border-t border-dashed border-amber-400/30 z-0 pointer-events-none">
                                    <span className="absolute right-0 -top-1.5 text-amber-400/60 text-xs">›</span>
                                </div>
                            )}

                            {/* Circular Icon with Thin Golden Ring matching reference image */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: idx * 0.15 }}
                                onClick={() => {
                                    if (step.action === 'auth' && onOpenAuth) {
                                        onOpenAuth();
                                    } else if (step.action) {
                                        onNavigate(step.action);
                                    }
                                }}
                                className="cursor-pointer relative z-10 w-20 h-20 sm:w-22 sm:h-22 rounded-full border border-amber-400/40 hover:border-amber-300 flex items-center justify-center p-1.5 mb-6 group-hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(212,175,55,0.15)] group-hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] bg-[#240606]"
                            >
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-[#4A0E0E] to-[#2E0707] flex items-center justify-center text-2xl sm:text-3xl text-amber-200">
                                    <span className="transform group-hover:scale-115 transition-transform duration-300">
                                        {step.icon}
                                    </span>
                                </div>

                                {/* Step numbering pill */}
                                <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 text-[#3B0F0F] text-[10px] font-bold flex items-center justify-center shadow-md">
                                    {step.step}
                                </span>
                            </motion.div>

                            {/* Step Title */}
                            <h3 className="font-cormorant text-xl sm:text-2xl font-bold text-[#FFF8E7] mb-2 group-hover:text-amber-300 transition-colors">
                                {step.title}
                            </h3>

                            {/* Step Description */}
                            <p className="text-xs sm:text-sm text-[#D7CCC8] leading-relaxed max-w-[220px]">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
