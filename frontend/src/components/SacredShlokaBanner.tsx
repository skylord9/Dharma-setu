import React from 'react';
import { motion } from 'motion/react';

interface SacredShlokaBannerProps {
    onNavigate?: (path: string) => void;
}

export const SacredShlokaBanner: React.FC<SacredShlokaBannerProps> = ({ onNavigate }) => {
    return (
        <section className="relative py-24 sm:py-32 overflow-hidden bg-[#2D0B0B] text-center border-t border-amber-500/20">
            {/* Background Sunset Silhouette & River Glow */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/images/temple_hero_divine.jpg"
                    alt="Sacred River Sunset"
                    className="w-full h-full object-cover object-bottom filter brightness-[0.4] saturate-[1.4]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F0606] via-[#2E0B0B]/80 to-[#1F0606] mix-blend-multiply"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent pointer-events-none"></div>
            </div>

            <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
                {/* Golden Om / Lotus Motif */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400/30 to-transparent border border-amber-300/40 flex items-center justify-center mx-auto mb-6 shadow-[0_0_25px_rgba(212,175,55,0.4)]"
                >
                    <span className="text-2xl text-amber-300">🪷</span>
                </motion.div>

                {/* Sanskrit Maha Shloka */}
                <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold text-amber-200 tracking-wide mb-4 drop-shadow-[0_2px_15px_rgba(212,175,55,0.3)]"
                >
                    धर्मो रक्षति रक्षितः
                </motion.h2>

                {/* English Meaning */}
                <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                    className="font-cormorant italic text-lg sm:text-2xl text-[#E8DFD0] font-light max-w-xl mx-auto mb-8"
                >
                    &ldquo;Dharma protects those who protect it.&rdquo;
                </motion.p>

                {/* Subtle Traditional Lotus Filigree */}
                <div className="flex items-center justify-center gap-3">
                    <div className="w-12 sm:w-20 h-px bg-gradient-to-r from-transparent to-amber-400/60"></div>
                    <span className="text-amber-400 text-sm">🪷</span>
                    <div className="w-12 sm:w-20 h-px bg-gradient-to-l from-transparent to-amber-400/60"></div>
                </div>
            </div>
        </section>
    );
};
