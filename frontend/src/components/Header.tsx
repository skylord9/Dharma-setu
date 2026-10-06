
import React from 'react';
import { User, I18nContent, Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Icon } from './Icon';
import { useTheme } from '../contexts/ThemeContext';
import { NotificationBell } from './NotificationBell';
import { DharmaLogo } from './DharmaLogo';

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
    const [punya, setPunya] = React.useState(() => parseInt(localStorage.getItem('dd-punya-balance') || '0', 10));
    const [avatarFallback, setAvatarFallback] = React.useState(false);

    React.useEffect(() => {
        setAvatarFallback(false);
    }, [currentUser?.avatarUrl, currentUser?.name]);

    React.useEffect(() => {
        const handleUpdate = () => setPunya(parseInt(localStorage.getItem('dd-punya-balance') || '0', 10));
        window.addEventListener('punyaUpdated', handleUpdate);
        return () => window.removeEventListener('punyaUpdated', handleUpdate);
    }, []);

    return (
        <header
            role="banner"
            className={`${
                isHomeOnDesktop ? 'md:hidden' : ''
            } flex items-center justify-between px-4 sm:px-6 py-3 bg-[#FAF5ED]/95 backdrop-blur-md border-b border-[#E8DFC9] text-[#3B0F0F] sticky top-0 z-20 shadow-xs transition-all duration-300`}
        >
            <div className="flex items-center gap-3">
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
            </div>
            
            <div className="flex items-center gap-2">
                <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
            {currentUser ? (
                <div className="flex items-center gap-2">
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
                <button onClick={onLoginClick} className="text-xs font-serif font-semibold bg-[#6B1717] hover:bg-[#801C1C] text-white px-4 py-1.5 rounded-full shadow-sm active:scale-95 transition-all duration-300 cursor-pointer">
                    <span>{t.login}</span>
                </button>
            )}
            </div>
        </header>
    );
};
