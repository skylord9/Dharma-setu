
import React from 'react';
import { User, I18nContent, Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Icon } from './Icon';
import { useTheme } from '../contexts/ThemeContext';
import { NotificationBell } from './NotificationBell';

export interface HeaderProps {
    currentUser: User | null;
    t: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
    onMenuClick: () => void;
    onUserClick: () => void;
    onLoginClick: () => void;
}

export const Header = ({ currentUser, t, currentLang, setLang, onMenuClick, onUserClick, onLoginClick }: HeaderProps) => {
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
            className="md:hidden flex items-center justify-between px-4 py-3 neo-glass scanner-line text-white sticky top-0 z-20 transition-all duration-500"
        >
            <button onClick={onMenuClick} className="p-2 text-stone-400 hover:text-amber-400 transition-colors rounded-xl hover:bg-white/[0.05]" aria-label="Open menu">
                <Icon name="menu" className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
                <div className="relative z-10 w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-gradient-to-br from-amber-500/20 to-violet-600/20 shadow-[0_0_15px_rgba(245,158,11,0.25)] border border-amber-500/30 text-amber-400">
                    <Icon name="temple" className="w-4 h-4" />
                    {/* Neon glow ring pulse */}
                    <div className="absolute inset-[-2px] rounded-lg border border-amber-400/20 animate-pulse-ring opacity-40 pointer-events-none" />
                </div>
                <span className="font-bold text-base text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 tracking-tight" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif", fontSize: '0.8rem' }}>{t.heroTitle}</span>
            </div>
            
            <div className="flex items-center gap-2">
                <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
            {currentUser ? (
                <div className="flex items-center gap-2">
                    <NotificationBell />
                    <button onClick={onUserClick} className="p-0.5 relative group" aria-label="View profile">
                        <img
                            src={!avatarFallback && currentUser.avatarUrl ? currentUser.avatarUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random`}
                            alt="Profile"
                            className="w-8 h-8 rounded-full border-2 border-amber-500/40 object-cover shadow-[0_0_10px_rgba(245,158,11,0.2)]"
                            onError={() => setAvatarFallback(true)}
                        />
                        <div className="absolute bottom-0.5 right-0.5 w-2 h-2 bg-green-400 border-[1.5px] border-[#0a0a0a] rounded-full z-20 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
                    </button>
                </div>
            ) : (
                <button onClick={onLoginClick} className="text-xs font-semibold bg-white/[0.03] border border-white/[0.08] hover:border-amber-500/40 hover:bg-white/[0.06] px-4 py-2 rounded-xl text-white shadow-sm active:scale-95 transition-all duration-300">
                    <span>{t.login}</span>
                </button>
            )}
            </div>
        </header>
    );
};
