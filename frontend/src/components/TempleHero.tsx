import React, { useState } from 'react';
import { motion } from 'motion/react';
import { I18nContent, Language, User } from '../types';
import { templeAudio } from '../utils/templeAudio';
import { useToast } from '../contexts/ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface TempleHeroProps {
    t: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
    currentUser: User | null;
    onNavigate: (path: string) => void;
    openModal: (modal: any, props?: any) => void;
    onLoginClick: () => void;
    onMenuClick?: () => void;
}

export const TempleHero: React.FC<TempleHeroProps> = ({
    t,
    currentLang,
    setLang,
    currentUser,
    onNavigate,
    openModal,
    onLoginClick,
    onMenuClick,
}) => {
    const { addToast } = useToast();
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [diyaLitCount, setDiyaLitCount] = useState(1);
    const [showBlessingBurst, setShowBlessingBurst] = useState(false);

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast('🔔 मङ्गल घण्टानाद: Sacred temple bell rung. May pure vibrations cleanse the mind.', 'success');
        setTimeout(() => setIsBellRinging(false), 1400);
    };

    const handleLightDiya = () => {
        setDiyaLitCount(prev => prev + 1);
        setShowBlessingBurst(true);
        templeAudio.playDiyaLight();
        addToast(`🪔 दीप प्रज्वलन: Deepam #${diyaLitCount} lit! "तमसो मा ज्योतिर्गमय" — Lead us from darkness to light.`, 'success');
        setTimeout(() => setShowBlessingBurst(false), 2000);
    };

    const scrollToSection = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section className="relative min-h-[96vh] flex flex-col justify-between overflow-hidden bg-[#FAF5ED] border-b border-[#E8DFC9]">
            {/* Background Divine Vista: Morning Temple River Ghat, Sacred Bridge & Sunrise */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/images/temple_hero_divine.jpg"
                    alt="Dharma Setu - Ancient Temple Ghats & Sacred Bridge at Sunrise"
                    className="w-full h-full object-cover object-center filter brightness-[0.97] contrast-[1.03]"
                />
                {/* Soft atmospheric warm wash for text readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#FAF5ED]/85 via-transparent to-[#FAF5ED]/95 pointer-events-none"></div>
                <div className="absolute inset-0 bg-radial-gradient from-amber-500/10 via-transparent to-transparent pointer-events-none"></div>
            </div>

            {/* Top Navigation Bar Matching Reference Image (Desktop & Tablet only to avoid duplicate header with mobile app header) */}
            <header className="hidden md:flex relative z-30 w-full px-6 lg:px-8 py-5 items-center justify-between">
                {/* Left Brand: Dharma Setu with Golden Lotus Ornament */}
                <div className="flex items-center gap-3">
                    {onMenuClick && (
                        <button
                            onClick={onMenuClick}
                            className="p-2 rounded-full bg-white/80 hover:bg-white text-[#3B0F0F] hover:text-[#6B1717] border border-[#E8DFC9] shadow-sm hover:shadow transition-all flex items-center gap-1.5 px-3"
                            title="Open Sacred Sanctuaries & Gateways"
                            aria-label="Open navigation menu"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                            <span className="hidden sm:inline font-serif text-xs font-semibold">Menu</span>
                        </button>
                    )}
                    <div
                        onClick={() => onNavigate('/')}
                        className="cursor-pointer group flex flex-col items-start"
                    >
                        <div className="flex items-center gap-2">
                            <span className="font-cormorant text-3xl sm:text-4xl font-bold tracking-tight text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors">
                                Dharma Setu
                            </span>
                        </div>
                        {/* Golden Lotus Ornament Under Logo */}
                        <div className="flex items-center gap-1.5 mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                            <div className="w-5 h-px bg-[#B8860B]/60"></div>
                            <span className="text-[11px] text-amber-700">🪷</span>
                            <div className="w-5 h-px bg-[#B8860B]/60"></div>
                        </div>
                    </div>
                </div>

                {/* Center Navigation Links Matching Image */}
                <nav className="hidden lg:flex items-center gap-8">
                    <button
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="font-serif text-sm font-semibold text-[#3B0F0F] hover:text-[#781D1D] transition-colors border-b-2 border-[#781D1D] pb-0.5"
                    >
                        Home
                    </button>
                    <button
                        onClick={() => scrollToSection('what-we-offer')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5"
                    >
                        About
                    </button>
                    <button
                        onClick={() => scrollToSection('three-pillars')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5"
                    >
                        Features
                    </button>
                    <button
                        onClick={() => onNavigate('/knowledge')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5"
                    >
                        Blog
                    </button>
                    <button
                        onClick={() => scrollToSection('satsang')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5"
                    >
                        Contact
                    </button>
                </nav>

                {/* Right Action: Language Switcher + Get Started Maroon Pill Button */}
                <div className="flex items-center gap-3">
                    <div className="hidden sm:block">
                        <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                    </div>

                    {currentUser ? (
                        <button
                            onClick={() => onNavigate('/settings')}
                            className="flex items-center gap-2 bg-[#6B1717] hover:bg-[#801C1C] text-white px-5 py-2.5 rounded-full text-xs font-serif font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
                        >
                            <span>Profile ({currentUser.name?.split(' ')[0] || 'Seeker'})</span>
                        </button>
                    ) : (
                        <button
                            onClick={onLoginClick}
                            className="bg-[#6B1717] hover:bg-[#801C1C] text-white px-6 py-2.5 rounded-full text-sm font-serif font-semibold tracking-wide shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                        >
                            Get Started
                        </button>
                    )}
                </div>
            </header>

            {/* Interactive Left Foreground Pillar: Only on Desktop to prevent small screen text collision */}
            <div className="hidden md:flex absolute left-4 lg:left-10 top-24 lg:top-28 z-20 flex-col items-center pointer-events-auto">
                {/* Hanging Brass Temple Bell */}
                <div
                    onClick={handleRingBell}
                    title="Click to ring the sacred bronze bell"
                    className={`cursor-pointer group flex flex-col items-center transition-transform ${
                        isBellRinging ? 'animate-bell-ring' : 'animate-bell-sway'
                    }`}
                >
                    {/* Brass Chain with Links */}
                    <div className="w-1.5 h-16 lg:h-20 bg-gradient-to-b from-[#8C6D35] via-[#D4AF37] to-[#8C6D35] rounded-full shadow-sm relative">
                        <div className="absolute inset-0 bg-repeat-y bg-[radial-gradient(circle_at_center,_#FFF8E7_1px,_transparent_2px)] bg-[size:4px_6px] opacity-70"></div>
                    </div>

                    {/* Brass Bell Body */}
                    <div className="relative -mt-1">
                        <div className="w-12 h-14 lg:w-14 lg:h-16 bg-gradient-to-b from-[#F2C94C] via-[#D4AF37] to-[#8C6218] rounded-t-full rounded-b-xl shadow-2xl border border-amber-200/50 flex flex-col items-center justify-end pb-1 group-hover:brightness-110 transition-all">
                            <div className="w-full h-1 bg-[#6D4C12]/40 mb-1"></div>
                            <div className="w-8 lg:w-9 h-0.5 bg-[#FFF8E7]/60 rounded-full mb-1"></div>
                            <span className="text-[9px] text-[#4A2E05] font-bold">ॐ</span>
                        </div>
                        <div className="w-2 h-3.5 bg-[#6D4C12] mx-auto rounded-b-full shadow-sm"></div>
                    </div>

                    <span className="mt-1.5 text-[9px] font-bold tracking-widest uppercase text-[#542D08] bg-[#FFF8E7]/95 px-2.5 py-0.5 rounded-full border border-amber-300/40 shadow-sm opacity-85 group-hover:opacity-100 transition-opacity">
                        Ring Bell 🔔
                    </span>
                </div>

                {/* Flickering Brass Oil Diya Lamp on Pedestal */}
                <div
                    onClick={handleLightDiya}
                    title="Click to offer sacred deepam"
                    className="mt-8 lg:mt-10 cursor-pointer group flex flex-col items-center relative"
                >
                    <div className="relative mb-0.5">
                        <div className="w-4 h-7 lg:w-5 lg:h-8 bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-100 rounded-full animate-diya-flame shadow-[0_0_18px_#FFA500]">
                            <div className="w-1.5 h-3 bg-white rounded-full mx-auto mt-2 blur-[0.5px]"></div>
                        </div>

                        {showBlessingBurst && (
                            <div className="absolute -inset-4 flex items-center justify-center pointer-events-none">
                                <span className="absolute text-yellow-300 text-xs animate-ping">✨</span>
                                <span className="absolute text-amber-400 text-base animate-ping" style={{ animationDelay: '0.2s' }}>🪔</span>
                            </div>
                        )}
                    </div>

                    <div className="w-14 lg:w-16 h-4 lg:h-5 bg-gradient-to-b from-[#F2C94C] to-[#8C6218] rounded-b-full rounded-t-sm shadow-xl border border-amber-300/40 flex items-center justify-center group-hover:brightness-110 transition-all">
                        <div className="w-10 lg:w-12 h-1 bg-[#4A2E05]/60 rounded-full"></div>
                    </div>

                    <div className="w-7 lg:w-8 h-1.5 bg-[#6D4C12] rounded-b-md shadow-md"></div>

                    <span className="mt-1 text-[8px] font-bold tracking-wider uppercase text-[#542D08] bg-[#FFF8E7]/95 px-2 py-0.5 rounded-full border border-amber-300/40 shadow-sm opacity-85 group-hover:opacity-100 transition-opacity">
                        Light Diya 🪔
                    </span>
                </div>
            </div>

            {/* Central Hero Content Exactly Matching Reference Image */}
            <div className="relative z-20 container mx-auto px-4 sm:px-6 max-w-4xl text-center pt-6 sm:pt-8 pb-8 sm:pb-10 flex flex-col items-center justify-center flex-1">
                {/* Title: Dharma Setu */}
                <motion.h1
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="font-cormorant text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-[#3B0F0F] mb-2 sm:mb-3 drop-shadow-sm leading-tight sm:leading-none"
                >
                    Dharma Setu
                </motion.h1>

                {/* Decorative Golden Lotus Motif */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="flex items-center justify-center gap-2 mb-3 sm:mb-4 opacity-90"
                >
                    <div className="w-8 sm:w-12 h-px bg-[#B8860B]/60"></div>
                    <span className="text-amber-700 text-base sm:text-lg">🪷</span>
                    <div className="w-8 sm:w-12 h-px bg-[#B8860B]/60"></div>
                </motion.div>

                {/* Mobile / Compact Sacred Interaction Chips */}
                <div className="flex md:hidden items-center justify-center gap-2.5 mb-4 z-20">
                    <button
                        type="button"
                        onClick={handleRingBell}
                        className={`px-3.5 py-1.5 rounded-full bg-white/95 border border-amber-300/60 shadow-xs text-xs font-serif font-bold text-[#542D08] flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer ${
                            isBellRinging ? 'animate-bell-ring ring-2 ring-amber-400' : ''
                        }`}
                    >
                        <span>🔔</span>
                        <span>Ring Bell</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleLightDiya}
                        className="px-3.5 py-1.5 rounded-full bg-white/95 border border-amber-300/60 shadow-xs text-xs font-serif font-bold text-[#542D08] flex items-center gap-1.5 active:scale-95 transition-all relative overflow-hidden cursor-pointer"
                    >
                        <span>🪔</span>
                        <span>Light Diya {diyaLitCount > 1 ? `(${diyaLitCount})` : ''}</span>
                        {showBlessingBurst && (
                            <span className="absolute right-1 text-amber-500 animate-ping">✨</span>
                        )}
                    </button>
                </div>

                {/* Slogan: The Bridge Between Faith and Future */}
                <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                    className="font-cormorant text-xl sm:text-3xl lg:text-4xl font-medium text-[#4A1515] mb-3 sm:mb-5 tracking-wide px-2"
                >
                    The Bridge Between Faith and Future
                </motion.h2>

                {/* Subtitle Matching Reference Image */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.35 }}
                    className="text-sm sm:text-lg text-[#5D4037] mb-6 sm:mb-8 font-light leading-relaxed max-w-md mx-auto px-4"
                >
                    <p>Ancient wisdom. Modern access.</p>
                    <p>For every seeker, everywhere.</p>
                </motion.div>

                {/* Primary Button Matching Reference Image: Explore Now -> */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.45 }}
                    className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 justify-center w-full sm:w-auto px-4"
                >
                    <button
                        onClick={() => onNavigate('/poojas')}
                        className="w-full sm:w-auto bg-[#6B1717] hover:bg-[#801C1C] text-white px-8 sm:px-10 py-3 sm:py-4 rounded-full text-base sm:text-lg font-serif font-bold tracking-wide shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 active:scale-95 flex items-center justify-center gap-3 cursor-pointer group"
                    >
                        <span>Explore Now</span>
                        <span className="text-amber-300 group-hover:translate-x-1.5 transition-transform duration-300">&rarr;</span>
                    </button>

                    <button
                        onClick={() => openModal('aiGuruChat')}
                        className="w-full sm:w-auto bg-white/85 hover:bg-white text-[#4A1515] border border-[#B8860B]/40 px-6 py-3 sm:py-3.5 rounded-full text-sm font-serif font-semibold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <span>Ask AI Guru</span>
                        <span className="text-amber-600">🕉️</span>
                    </button>
                </motion.div>
            </div>

            {/* Bottom 3-Pillar Highlight Strip: Connecting Devotees with the 3 Core Pillars */}
            <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 w-full pb-8">
                <div className="bg-white/90 backdrop-blur-md rounded-2xl sm:rounded-full p-2.5 sm:p-3 border border-[#E0D5C1] shadow-lg grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {/* Core Pillar 1: Paroksha Seva in Agni Orange */}
                    <div
                        onClick={() => onNavigate('/divyaMarga')}
                        className="cursor-pointer p-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-full hover:bg-[#FF6B35]/10 border border-transparent hover:border-[#FF6B35]/30 transition-all flex items-center gap-3 group"
                    >
                        <div className="w-9 h-9 rounded-full bg-[#FF6B35]/15 text-[#FF6B35] flex items-center justify-center font-bold text-base group-hover:scale-110 transition-transform">
                            🪔
                        </div>
                        <div className="text-left">
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs sm:text-sm text-[#3E1212] group-hover:text-[#FF6B35] transition-colors">Paroksha Seva</span>
                                <span className="text-[9px] font-bold bg-[#FF6B35]/20 text-[#D84315] px-1.5 py-0.2 rounded">Core</span>
                            </div>
                            <p className="text-[11px] text-[#795548] line-clamp-1">Remote & ancient temple poojas</p>
                        </div>
                    </div>

                    {/* Core Pillar 2: Dharma Mart in Vanaspati Green */}
                    <div
                        onClick={() => onNavigate('/mart')}
                        className="cursor-pointer p-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-full hover:bg-[#00C853]/10 border border-transparent hover:border-[#00C853]/30 transition-all flex items-center gap-3 group"
                    >
                        <div className="w-9 h-9 rounded-full bg-[#00C853]/15 text-[#00C853] flex items-center justify-center font-bold text-base group-hover:scale-110 transition-transform">
                            🌾
                        </div>
                        <div className="text-left">
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs sm:text-sm text-[#3E1212] group-hover:text-[#00C853] transition-colors">Dharma Mart</span>
                                <span className="text-[9px] font-bold bg-[#00C853]/20 text-[#2E7D32] px-1.5 py-0.2 rounded">Organic</span>
                            </div>
                            <p className="text-[11px] text-[#795548] line-clamp-1">Direct from farmers • Lab tested</p>
                        </div>
                    </div>

                    {/* Core Pillar 3: Knowledge in Royal Neelam */}
                    <div
                        onClick={() => onNavigate('/knowledge')}
                        className="cursor-pointer p-2.5 sm:px-4 sm:py-2 rounded-xl sm:rounded-full hover:bg-[#7C4DFF]/10 border border-transparent hover:border-[#7C4DFF]/30 transition-all flex items-center gap-3 group"
                    >
                        <div className="w-9 h-9 rounded-full bg-[#7C4DFF]/15 text-[#7C4DFF] flex items-center justify-center font-bold text-base group-hover:scale-110 transition-transform">
                            📚
                        </div>
                        <div className="text-left">
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-xs sm:text-sm text-[#3E1212] group-hover:text-[#7C4DFF] transition-colors">Knowledge</span>
                                <span className="text-[9px] font-bold bg-[#7C4DFF]/20 text-[#512DA8] px-1.5 py-0.2 rounded">Free Access</span>
                            </div>
                            <p className="text-[11px] text-[#795548] line-clamp-1">College sessions, books & classes</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
