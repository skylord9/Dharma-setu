import React, { useState } from 'react';
import { User, I18nContent, Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Icon } from './Icon';
import { useTheme } from '../contexts/ThemeContext';
import { NotificationBell } from './NotificationBell';
import { DharmaLogo } from './DharmaLogo';
import { templeAudio } from '../utils/templeAudio';
import { useToast } from '../contexts/ToastContext';

export interface HeaderProps {
    currentUser: User | null;
    t: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
    onMenuClick: () => void;
    onUserClick: () => void;
    onLoginClick: () => void;
    isHomeOnDesktop?: boolean;
}

const SACRED_MANTRAS = [
    { sanskrit: '॥ ॐ नमः शिवाय ॥', meaning: 'Om Namah Shivaya' },
    { sanskrit: '॥ ॐ नमो नारायणाय ॥', meaning: 'Om Namo Narayanaya' },
    { sanskrit: '॥ ॐ गं गणपतये नमः ॥', meaning: 'Om Gam Ganapataye Namah' },
    { sanskrit: '॥ हरे कृष्ण हरे राम ॥', meaning: 'Hare Krishna Hare Rama' },
    { sanskrit: '॥ सर्वे भवन्तु सुखिनः ॥', meaning: 'May all beings be peaceful' },
];

export const Header = ({
    currentUser,
    t,
    currentLang,
    setLang,
    onMenuClick,
    onUserClick,
    onLoginClick,
    isHomeOnDesktop = false,
}: HeaderProps) => {
    const { theme } = useTheme();
    const { addToast } = useToast();
    const [punya, setPunya] = React.useState(() => parseInt(localStorage.getItem('dd-punya-balance') || '0', 10));
    const [avatarFallback, setAvatarFallback] = React.useState(false);
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [isDiyaGlowing, setIsDiyaGlowing] = useState(false);
    const [mantraIndex, setMantraIndex] = useState(0);

    React.useEffect(() => {
        setAvatarFallback(false);
    }, [currentUser?.avatarUrl, currentUser?.name]);

    React.useEffect(() => {
        const handleUpdate = () => setPunya(parseInt(localStorage.getItem('dd-punya-balance') || '0', 10));
        window.addEventListener('punyaUpdated', handleUpdate);
        return () => window.removeEventListener('punyaUpdated', handleUpdate);
    }, []);

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast('🔔 मङ्गल घण्टानाद: Sacred Ashtadhatu Temple Bell resonant chime sounded! May divine vibrations purify the ether.', 'success');
        setTimeout(() => setIsBellRinging(false), 1400);
    };

    const handleLightDiya = () => {
        setIsDiyaGlowing(true);
        templeAudio.playDiyaLight();
        addToast('🪔 दीप प्रज्वलन: "तमसो मा ज्योतिर्गमय" — May sacred light dispel all ignorance and bestow auspiciousness.', 'success');
        setTimeout(() => setIsDiyaGlowing(false), 1500);
    };

    const cycleMantra = () => {
        setMantraIndex((prev) => (prev + 1) % SACRED_MANTRAS.length);
        templeAudio.playDiyaLight();
    };

    return (
        <header
            role="banner"
            className={`${
                isHomeOnDesktop ? 'md:hidden' : ''
            } flex items-center justify-between px-3 sm:px-6 py-2.5 bg-[#FAF5ED]/95 backdrop-blur-md border-b border-[#E8DFC9] text-[#3B0F0F] sticky top-0 z-20 shadow-xs transition-all duration-300`}
        >
            <div className="flex items-center gap-2 sm:gap-3">
                <button
                    onClick={onMenuClick}
                    className="p-2 text-[#3B0F0F] hover:text-[#6B1717] transition-colors rounded-full hover:bg-[#F3EAD8] cursor-pointer flex items-center gap-1.5"
                    aria-label="Open sacred navigation menu"
                    title="Menu"
                >
                    <Icon name="menu" className="w-5 h-5" />
                    <span className="hidden sm:inline font-serif text-xs font-semibold">Menu</span>
                </button>
                <div className="flex items-center gap-2">
                    <DharmaLogo size="sm" showGlow={false} />
                    <span className="font-cormorant font-bold text-lg text-[#3B0F0F] tracking-tight">{t.heroTitle || 'Dharma Setu'}</span>
                </div>

                {/* Sacred Mantra Badge */}
                <button
                    onClick={cycleMantra}
                    title={`Click to cycle sacred mantra: ${SACRED_MANTRAS[mantraIndex].meaning}`}
                    className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border border-amber-500/30 text-[#801C1C] text-xs font-serif font-bold shadow-xs hover:border-amber-500/60 transition-all cursor-pointer"
                >
                    <span className="text-amber-600">🕉️</span>
                    <span>{SACRED_MANTRAS[mantraIndex].sanskrit}</span>
                </button>
            </div>
            
            <div className="flex items-center gap-1.5 sm:gap-2">
                {/* Devotional Altar Quick Offerings: Bell & Diya */}
                <button
                    onClick={handleRingBell}
                    title="घण्टानाद: Ring Sacred Ashtadhatu Temple Bell"
                    className="relative p-2 rounded-full border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 hover:border-amber-500/70 transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center"
                >
                    {isBellRinging && (
                        <span className="absolute -inset-1.5 rounded-full border-2 border-amber-400 animate-bell-resonance pointer-events-none" />
                    )}
                    <span className={`text-base sm:text-lg inline-block ${isBellRinging ? 'animate-bell-ring' : ''}`}>🔔</span>
                </button>

                <button
                    onClick={handleLightDiya}
                    title="दीपदानम्: Light Auspicious Sacred Diya"
                    className="relative p-2 rounded-full border border-amber-400/40 bg-amber-500/10 hover:bg-amber-500/20 hover:border-amber-500/70 transition-all cursor-pointer shadow-xs active:scale-95 flex items-center justify-center"
                >
                    {isDiyaGlowing && (
                        <span className="absolute -inset-2 rounded-full animate-aarti-aura pointer-events-none" />
                    )}
                    <span className={`text-base sm:text-lg inline-block ${isDiyaGlowing ? 'animate-diya-bloom' : 'animate-diya-flame'}`}>🪔</span>
                </button>

                <LanguageSwitcher currentLang={currentLang} setLang={setLang} />

                {currentUser ? (
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        <NotificationBell />
                        <button onClick={onUserClick} className="p-0.5 relative group cursor-pointer" aria-label="View profile">
                            <img
                                src={!avatarFallback && currentUser.avatarUrl ? currentUser.avatarUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random`}
                                alt="Profile"
                                className="w-8 h-8 rounded-full border-2 border-amber-400/60 object-cover shadow-xs"
                                onError={() => setAvatarFallback(true)}
                            />
                            <div className="absolute bottom-0.5 right-0.5 w-2 h-2 bg-emerald-500 border-[1.5px] border-white rounded-full z-20 shadow-xs"></div>
                        </button>
                    </div>
                ) : (
                    <button onClick={onLoginClick} className="text-xs font-serif font-semibold bg-[#6B1717] hover:bg-[#801C1C] text-white px-3 sm:px-4 py-1.5 rounded-full shadow-sm active:scale-95 transition-all duration-300 cursor-pointer">
                        <span>{t.login}</span>
                    </button>
                )}
            </div>
        </header>
    );
};
