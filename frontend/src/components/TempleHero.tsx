import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { I18nContent, Language, User } from '../types';
import { templeAudio } from '../utils/templeAudio';
import { useToast } from '../contexts/ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DharmaLogo } from './DharmaLogo';

export type TimeOfDay = 'morning' | 'afternoon' | 'sunset' | 'night';

export interface TimeVista {
    id: TimeOfDay;
    label: string;
    vedicName: string;
    icon: string;
    image: string;
    alt: string;
    ambientWash: string;
    radialTint: string;
    tagline: string;
}

const TIME_VISTAS: Record<TimeOfDay, TimeVista> = {
    morning: {
        id: 'morning',
        label: 'Sunrise',
        vedicName: 'प्रभात वेला (Prabhat)',
        icon: '🌅',
        image: '/images/temple_hero_divine.jpg',
        alt: 'Ancient Temple Ghats and Sacred Bridge at Golden Sunrise',
        ambientWash: 'from-[#FAF5ED]/85 via-transparent to-[#FAF5ED]/95',
        radialTint: 'from-amber-500/15 via-transparent to-transparent',
        tagline: '🌅 प्रभात वेला • Dawn at Sacred Temple Ghats & Golden Sunrise',
    },
    afternoon: {
        id: 'afternoon',
        label: 'Afternoon',
        vedicName: 'मध्याह्न वेला (Madhyahna)',
        icon: '☀️',
        image: '/images/temple_afternoon.jpg',
        alt: 'Ancient Temple Complex on Holy River under Radiant Midday Sun',
        ambientWash: 'from-[#FAF5ED]/80 via-transparent to-[#FAF5ED]/90',
        radialTint: 'from-amber-400/15 via-transparent to-transparent',
        tagline: '☀️ मध्याह्न वेला • Radiant Sun over Ancient Stone Shikharas & Sacred Waters',
    },
    sunset: {
        id: 'sunset',
        label: 'Sunset Aarti',
        vedicName: 'सन्ध्या वेला (Sandhya)',
        icon: '🌇',
        image: '/images/temple_sunset.jpg',
        alt: 'Divine Ganga Aarti at Twilight with Glowing Brass Lamps and Floating Deepams',
        ambientWash: 'from-[#FFF8E7]/75 via-transparent to-[#FAF5ED]/92',
        radialTint: 'from-orange-500/20 via-transparent to-transparent',
        tagline: '🌇 सन्ध्या आरती • Twilight Ganga Aarti with Floating Deepams & Chants',
    },
    night: {
        id: 'night',
        label: 'Moonlit Night',
        vedicName: 'रात्रि वेला (Ratri)',
        icon: '🌙',
        image: '/images/temple_night.jpg',
        alt: 'Starry Midnight Sky with Crescent Moon and Thousand Flickering Diyas',
        ambientWash: 'from-[#FAF5ED]/80 via-transparent to-[#FAF5ED]/95',
        radialTint: 'from-indigo-950/20 via-amber-500/10 to-transparent',
        tagline: '🌙 रात्रि वेला • Celestial Crescent Moon & Thousand Floating Diyas',
    },
};

function getAutoTimeOfDay(): TimeOfDay {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return 'morning';
    if (hour >= 11 && hour < 16) return 'afternoon';
    if (hour >= 16 && hour < 19) return 'sunset';
    return 'night';
}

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
    
    // Dynamic Time-of-Day background state
    const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(getAutoTimeOfDay);
    const [isAutoTime, setIsAutoTime] = useState<boolean>(true);

    const [isBellRinging, setIsBellRinging] = useState(false);
    const [diyaLitCount, setDiyaLitCount] = useState(1);
    const [showBlessingBurst, setShowBlessingBurst] = useState(false);

    // Auto-update time of day every 10 minutes if in Auto mode
    useEffect(() => {
        if (!isAutoTime) return;
        const interval = setInterval(() => {
            const currentAuto = getAutoTimeOfDay();
            setTimeOfDay(currentAuto);
        }, 600000);
        return () => clearInterval(interval);
    }, [isAutoTime]);

    const handleSetTimeOfDay = (tod: TimeOfDay) => {
        setTimeOfDay(tod);
        setIsAutoTime(false);
        const vista = TIME_VISTAS[tod];
        addToast(`${vista.icon} ${vista.vedicName}: Temple vista shifted to ${vista.label}.`, 'info');
    };

    const handleResetAutoTime = () => {
        const autoTod = getAutoTimeOfDay();
        setTimeOfDay(autoTod);
        setIsAutoTime(true);
        addToast(`⏰ Synchronized with local clock (${TIME_VISTAS[autoTod].label}).`, 'info');
    };

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast('🔔 मङ्गल घण्टानाद: Sacred Ashtadhatu Temple Bell rung! May pure vibrations cleanse all surroundings.', 'success');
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

    const currentVista = TIME_VISTAS[timeOfDay];

    return (
        <section className="relative min-h-[96vh] flex flex-col justify-between overflow-hidden bg-[#FAF5ED] border-b border-[#E8DFC9]">
            {/* Dynamic Background Vista with Smooth Cross-Fade Animation */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={timeOfDay}
                        initial={{ opacity: 0, scale: 1.03 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.9, ease: 'easeInOut' }}
                        className="absolute inset-0 w-full h-full"
                    >
                        <img
                            src={currentVista.image}
                            alt={currentVista.alt}
                            className="w-full h-full object-cover object-center filter brightness-[0.98] contrast-[1.02]"
                        />
                        {/* Atmospheric washes customized for each time of day */}
                        <div className={`absolute inset-0 bg-gradient-to-b ${currentVista.ambientWash} pointer-events-none transition-all duration-700`}></div>
                        <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] ${currentVista.radialTint} pointer-events-none transition-all duration-700`}></div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Top Navigation Bar Matching Reference Image */}
            <header className="hidden md:flex relative z-30 w-full px-6 lg:px-8 py-5 items-center justify-between">
                {/* Left Brand: Dharma Setu with Golden Lotus Ornament */}
                <div className="flex items-center gap-3">
                    {onMenuClick && (
                        <button
                            onClick={onMenuClick}
                            className="p-2 rounded-full bg-white/80 hover:bg-white text-[#3B0F0F] hover:text-[#6B1717] border border-[#E8DFC9] shadow-sm hover:shadow transition-all flex items-center gap-1.5 px-3 cursor-pointer"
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
                        className="cursor-pointer group flex items-center gap-3"
                    >
                        <DharmaLogo size="md" showGlow={true} />
                        <div className="flex flex-col items-start">
                            <span className="font-cormorant text-3xl sm:text-4xl font-bold tracking-tight text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors leading-none">
                                Dharma Setu
                            </span>
                            {/* Golden Ornament Under Logo */}
                            <div className="flex items-center gap-1.5 mt-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                <div className="w-5 h-px bg-[#B8860B]/60"></div>
                                <span className="text-[10px] uppercase font-serif tracking-[0.2em] text-amber-800">Bridge to Divine</span>
                                <div className="w-5 h-px bg-[#B8860B]/60"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Center Navigation Links Matching Image */}
                <nav className="hidden lg:flex items-center gap-8">
                    <button
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="font-serif text-sm font-semibold text-[#3B0F0F] hover:text-[#781D1D] transition-colors border-b-2 border-[#781D1D] pb-0.5 cursor-pointer"
                    >
                        Home
                    </button>
                    <button
                        onClick={() => scrollToSection('what-we-offer')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5 cursor-pointer"
                    >
                        About
                    </button>
                    <button
                        onClick={() => scrollToSection('three-pillars')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5 cursor-pointer"
                    >
                        Features
                    </button>
                    <button
                        onClick={() => onNavigate('/knowledge')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5 cursor-pointer"
                    >
                        Blog
                    </button>
                    <button
                        onClick={() => scrollToSection('satsang')}
                        className="font-serif text-sm font-normal text-[#5D4037] hover:text-[#781D1D] transition-colors pb-0.5 cursor-pointer"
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
                            className="flex items-center gap-2 bg-[#6B1717] hover:bg-[#801C1C] text-white px-5 py-2.5 rounded-full text-xs font-serif font-bold shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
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

            {/* Interactive Left Foreground Pillar: Hanging Brass Temple Bell & Diya */}
            <div className="hidden md:flex absolute left-4 lg:left-10 top-20 lg:top-24 z-20 flex-col items-center pointer-events-auto select-none">
                {/* Hanging Brass Ashtadhatu Temple Bell */}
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

                    {/* Brass Bell Body with Concentric Acoustic Resonance Waves */}
                    <div className="relative -mt-1">
                        {isBellRinging && (
                            <>
                                <div className="absolute -inset-3 rounded-full border-2 border-amber-400/90 animate-bell-resonance pointer-events-none" />
                                <div className="absolute -inset-6 rounded-full border border-amber-300/60 animate-bell-resonance pointer-events-none" style={{ animationDelay: '0.25s' }} />
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-amber-500 font-bold animate-ping pointer-events-none">
                                    ॐ
                                </div>
                            </>
                        )}
                        <div className="w-12 h-14 lg:w-14 lg:h-16 bg-gradient-to-b from-[#F2C94C] via-[#D4AF37] to-[#8C6218] rounded-t-full rounded-b-xl shadow-2xl border border-amber-200/50 flex flex-col items-center justify-end pb-1 group-hover:brightness-110 transition-all">
                            <div className="w-full h-1 bg-[#6D4C12]/40 mb-1"></div>
                            <div className="w-8 lg:w-9 h-0.5 bg-[#FFF8E7]/60 rounded-full mb-1"></div>
                            <span className="text-[10px] text-[#4A2E05] font-bold">ॐ</span>
                        </div>
                        {/* Heavy Bronze Clapper */}
                        <div className="w-2.5 h-4 bg-[#6D4C12] mx-auto rounded-b-full shadow-sm transition-transform group-hover:translate-y-0.5"></div>
                    </div>

                    <span className="mt-1.5 text-[9px] font-bold tracking-widest uppercase text-[#542D08] bg-[#FFF8E7]/95 px-3 py-1 rounded-full border border-amber-300/60 shadow-sm opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all">
                        {isBellRinging ? 'Ringing... 🔔' : 'Ring Bell 🔔'}
                    </span>
                </div>

                {/* Flickering Brass Oil Diya Lamp on Pedestal */}
                <div
                    onClick={handleLightDiya}
                    title="Click to offer sacred deepam"
                    className="mt-8 lg:mt-10 cursor-pointer group flex flex-col items-center relative"
                >
                    <div className="relative mb-0.5">
                        {/* Golden Radiance Aura behind the flame */}
                        <div className="absolute -inset-3 bg-amber-400/25 rounded-full blur-md animate-glow-pulse pointer-events-none" />

                        <div className="relative w-4 h-7 lg:w-5 lg:h-8 bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-100 rounded-full animate-diya-flame diya-radiance">
                            <div className="w-1.5 h-3 bg-white rounded-full mx-auto mt-2 blur-[0.5px]"></div>
                        </div>

                        {showBlessingBurst && (
                            <div className="absolute -inset-6 flex items-center justify-center pointer-events-none">
                                <div className="absolute inset-0 rounded-full bg-amber-400/30 animate-blessing-burst" />
                                <span className="absolute text-yellow-300 text-sm animate-ping">✨</span>
                                <span className="absolute text-amber-400 text-lg animate-ping" style={{ animationDelay: '0.15s' }}>🪔</span>
                                <span className="absolute text-yellow-200 text-xs animate-ping" style={{ animationDelay: '0.3s' }}>🌟</span>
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

            {/* Central Hero Content */}
            <div className="relative z-20 container mx-auto px-4 sm:px-6 max-w-4xl text-center pt-4 sm:pt-6 pb-8 sm:pb-10 flex flex-col items-center justify-center flex-1">
                
                {/* Dynamic Vedic Time-of-Day Switcher Pill */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-1 p-1 bg-white/90 backdrop-blur-md rounded-full border border-[#D4AF37]/60 shadow-md mb-4 max-w-full overflow-x-auto"
                >
                    <span className="text-[10px] font-serif font-bold text-[#8D6E63] uppercase tracking-wider px-2 hidden sm:inline">
                        Temple Vista:
                    </span>
                    {(Object.keys(TIME_VISTAS) as TimeOfDay[]).map((tod) => {
                        const vista = TIME_VISTAS[tod];
                        const isActive = timeOfDay === tod;
                        return (
                            <button
                                key={tod}
                                onClick={() => handleSetTimeOfDay(tod)}
                                className={`px-2.5 sm:px-3 py-1 rounded-full text-xs font-serif font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                                    isActive
                                        ? 'bg-gradient-to-r from-[#801C1C] to-[#6B1717] text-white font-bold shadow-xs scale-105'
                                        : 'text-[#4A0E0E] hover:bg-amber-100/70'
                                }`}
                                title={`Switch to ${vista.label} Vista`}
                            >
                                <span>{vista.icon}</span>
                                <span>{vista.label}</span>
                            </button>
                        );
                    })}

                    <button
                        onClick={handleResetAutoTime}
                        className={`px-2 py-1 rounded-full text-[10px] font-serif uppercase tracking-wider transition-all cursor-pointer border ${
                            isAutoTime
                                ? 'bg-amber-100 text-[#801C1C] border-amber-300 font-bold'
                                : 'text-[#8D6E63] border-transparent hover:bg-amber-50'
                        }`}
                        title="Sync with local device clock"
                    >
                        {isAutoTime ? '● Auto Clock' : '○ Auto'}
                    </button>
                </motion.div>

                {/* Title: Dharma Setu */}
                <motion.h1
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="font-cormorant text-5xl sm:text-7xl lg:text-8xl font-bold tracking-tight text-[#3B0F0F] mb-1 sm:mb-2 drop-shadow-sm leading-tight sm:leading-none"
                >
                    Dharma Setu
                </motion.h1>

                {/* Decorative Golden Lotus Motif */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.15 }}
                    className="flex items-center justify-center gap-2 mb-2 sm:mb-3 opacity-90"
                >
                    <div className="w-8 sm:w-12 h-px bg-[#B8860B]/60"></div>
                    <span className="text-amber-700 text-base sm:text-lg">🪷</span>
                    <div className="w-8 sm:w-12 h-px bg-[#B8860B]/60"></div>
                </motion.div>

                {/* Time-of-Day Vedic Tagline */}
                <motion.div
                    key={timeOfDay + '-tag'}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="inline-block px-4 py-1 rounded-full bg-white/85 backdrop-blur-xs border border-amber-200/70 shadow-xs mb-3"
                >
                    <span className="text-xs font-serif font-semibold text-[#6B1717]">
                        {currentVista.tagline}
                    </span>
                </motion.div>

                {/* Mobile Sacred Interaction Chips (Bell + Diya) */}
                <div className="flex md:hidden items-center justify-center gap-2.5 mb-4 z-20">
                    <button
                        type="button"
                        onClick={handleRingBell}
                        className={`px-4 py-2 rounded-full bg-white/95 border border-amber-300/80 shadow-md text-xs font-serif font-bold text-[#542D08] flex items-center gap-2 active:scale-95 transition-all cursor-pointer ${
                            isBellRinging ? 'animate-bell-ring ring-2 ring-amber-400 bg-amber-50' : ''
                        }`}
                    >
                        <span className="text-sm">🔔</span>
                        <span>{isBellRinging ? 'Ringing...' : 'Ring Temple Bell'}</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleLightDiya}
                        className="px-4 py-2 rounded-full bg-white/95 border border-amber-300/80 shadow-md text-xs font-serif font-bold text-[#542D08] flex items-center gap-2 active:scale-95 transition-all relative overflow-hidden cursor-pointer"
                    >
                        <span className="text-sm">🪔</span>
                        <span>Light Diya {diyaLitCount > 1 ? `(${diyaLitCount})` : ''}</span>
                        {showBlessingBurst && (
                            <span className="absolute right-1 text-amber-500 animate-ping">✨</span>
                        )}
                    </button>
                </div>

                {/* Signature Slogan: The distance between you and the Divine is now zero */}
                <motion.h2
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.25 }}
                    className="font-cormorant text-xl sm:text-3xl lg:text-4xl font-medium text-[#4A1515] mb-2 sm:mb-4 tracking-wide px-2"
                >
                    The distance between you and the Divine is now zero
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

            {/* Bottom 3-Pillar Highlight Strip */}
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
                                <span className="text-[9px] font-bold bg-[#FF6B35]/20 text-[#D84315] px-1.5 py-0.5 rounded">Core</span>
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
                                <span className="text-[9px] font-bold bg-[#00C853]/20 text-[#2E7D32] px-1.5 py-0.5 rounded">Organic</span>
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
                                <span className="text-[9px] font-bold bg-[#7C4DFF]/20 text-[#512DA8] px-1.5 py-0.5 rounded">Free Access</span>
                            </div>
                            <p className="text-[11px] text-[#795548] line-clamp-1">College sessions, books & classes</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
