
import React from 'react';
import { Icon } from './Icon';
import type { I18nContent } from '../types';

interface FooterProps {
    t: I18nContent;
}

export const Footer = ({ t }: FooterProps) => {
    const navigateTo = (path: string) => {
        window.location.hash = path;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-[#2D0B0E] text-[#FFF8E7] border-t-2 border-[#D4AF37]/40 relative overflow-hidden">
            {/* Ambient subtle warm glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-4 py-16 relative z-10">
                <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12">
                    {/* Golden Lotus Ornament */}
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#801C1C] to-[#4A0E0E] flex items-center justify-center text-amber-300 shadow-md border border-amber-400/50 mb-4">
                        <span className="text-2xl">🪷</span>
                    </div>

                    <h2 className="font-cormorant text-3xl md:text-4xl font-bold text-amber-100 tracking-wide mb-2">
                        {t.heroTitle || 'Dharma Setu'}
                    </h2>
                    <p className="text-xs uppercase tracking-[0.25em] text-amber-300/80 font-serif mb-6">
                        The Bridge Between Faith & Future
                    </p>

                    <div className="flex items-center gap-3 my-2 opacity-70">
                        <div className="w-16 h-px bg-amber-400/40"></div>
                        <span className="text-xs text-amber-300 font-serif italic">धर्मो रक्षति रक्षितः</span>
                        <div className="w-16 h-px bg-amber-400/40"></div>
                    </div>
                    <p className="text-xs text-[#E8DFC9]/70 italic font-serif">
                        &ldquo;Dharma protects those who protect it.&rdquo;
                    </p>
                </div>

                {/* Navigation Links Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto py-8 border-y border-amber-400/20 text-center md:text-left text-sm font-serif">
                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Sacred Pillars</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><button onClick={() => navigateTo('/divyaMarga')} className="hover:text-amber-300 transition-colors">Paroksha Seva</button></li>
                            <li><button onClick={() => navigateTo('/mart')} className="hover:text-amber-300 transition-colors">Dharma Mart</button></li>
                            <li><button onClick={() => navigateTo('/knowledge')} className="hover:text-amber-300 transition-colors">Dharma Vidya</button></li>
                            <li><button onClick={() => navigateTo('/divyaMarga/sadhana')} className="hover:text-amber-300 transition-colors">Daily Sadhana</button></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Divine Gateways</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><button onClick={() => navigateTo('/temples')} className="hover:text-amber-300 transition-colors">Divya Darshan</button></li>
                            <li><button onClick={() => navigateTo('/poojas')} className="hover:text-amber-300 transition-colors">Pooja Services</button></li>
                            <li><button onClick={() => navigateTo('/yatras')} className="hover:text-amber-300 transition-colors">Pilgrimage Yatras</button></li>
                            <li><button onClick={() => navigateTo('/library')} className="hover:text-amber-300 transition-colors">Vedic Scriptures</button></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Spiritual Tools</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><button onClick={() => navigateTo('/chantingZone')} className="hover:text-amber-300 transition-colors">Bal-Vihar Japa</button></li>
                            <li><button onClick={() => navigateTo('/chakraSanctuary')} className="hover:text-amber-300 transition-colors">Chakra Sanctuary</button></li>
                            <li><button onClick={() => navigateTo('/meditationZone')} className="hover:text-amber-300 transition-colors">Dhyana Mandir</button></li>
                            <li><button onClick={() => navigateTo('/cosmos')} className="hover:text-amber-300 transition-colors">Cosmic Alignment</button></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Community & Seva</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><button onClick={() => navigateTo('/restorationSanctuary')} className="hover:text-amber-300 transition-colors">Temple Restoration</button></li>
                            <li><button onClick={() => navigateTo('/satsang')} className="hover:text-amber-300 transition-colors">Satsang Community</button></li>
                            <li><button onClick={() => navigateTo('/stateSanctuary')} className="hover:text-amber-300 transition-colors">State Sanctuary</button></li>
                            <li><button onClick={() => navigateTo('/docs')} className="hover:text-amber-300 transition-colors">Docs & Architecture</button></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 text-center text-xs text-[#E8DFC9]/60 font-serif">
                    <p>&copy; {new Date().getFullYear()} Dharma Setu. Bridging Devotion and the Divine. All Rights Reserved.</p>
                </div>
            </div>
        </footer>
    );
};
