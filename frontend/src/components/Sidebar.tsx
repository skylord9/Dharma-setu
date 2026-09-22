import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User, I18nContent, View, Language, IconName } from '../types';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationBell } from './NotificationBell';
import { useTheme } from '../contexts/ThemeContext';

import { useModal } from '../contexts/ModalContext';

interface SidebarProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    currentView: View;
    onSetView: (view: any, id?: string | number) => void;
    onLoginClick: () => void;
    onSevaClick: () => void;
    logout: () => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

interface NavItem {
    id: string;
    label: string;
    icon: IconName;
    adminOnly?: boolean;
    isModal?: boolean;
    modalType?: string;
}

const staggerParent = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.055,
            delayChildren: 0.1,
        },
    },
};

const navItemVariant = {
    hidden: { opacity: 0, x: -18 },
    show: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 28 } },
};

const sidebarVariant = {
    hidden: { x: '-100%', opacity: 0.6 },
    show: {
        x: 0,
        opacity: 1,
        transition: { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 },
    },
    exit: {
        x: '-100%',
        opacity: 0,
        transition: { type: 'spring' as const, stiffness: 400, damping: 38, mass: 0.6 },
    },
};

export const Sidebar = ({
    currentLang,
    setLang,
    t,
    currentUser,
    currentView,
    onSetView,
    onLoginClick,
    onSevaClick,
    logout,
    isOpen,
    setIsOpen,
}: SidebarProps) => {
    const { theme } = useTheme();
    const { openModal } = useModal();

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, setIsOpen]);

    const navItems: NavItem[] = [
        { id: 'home', label: t.navHome, icon: 'home' },
        { id: 'temples', label: 'Divya Darshan', icon: 'temple' },
        { id: 'poojas', label: 'Pooja Services', icon: 'diya' },
        { id: 'divyaMarga', label: 'Remote Seva', icon: 'shield-check' },
        { id: 'divyaMarga/sadhana', label: 'Daily Sadhana', icon: 'flame' },
        { id: 'knowledge', label: 'Dharma Gurukul', icon: 'book-open' },
        { id: 'mart', label: 'Dharma Mart', icon: 'shopping-bag' },
        { id: 'library', label: 'Vedic Scriptures', icon: 'om' },
        { id: 'panchang', label: 'Panchang & Muhurat', icon: 'sun', isModal: true, modalType: 'panchang' },
        { id: 'stateSanctuary', label: 'State Sanctuary', icon: 'map-pin' },
        { id: 'cosmos', label: 'Cosmic Alignment', icon: 'compass' },
        { id: 'restorationSanctuary', label: 'Temple Restoration', icon: 'heart-hand' },
        { id: 'ecoInnovation', label: 'Eco-Dharma Hub', icon: 'leaf', isModal: true, modalType: 'ecoInnovation' },
        { id: 'meditationZone', label: 'Meditation Zone', icon: 'lotus' },
        { id: 'chakraSanctuary', label: 'Chakra Sanctuary', icon: 'chakra' },
        { id: 'satsang', label: 'Satsang Community', icon: 'users-group' },
        { id: 'yatraPlanner', label: 'Yatra Planner', icon: 'compass' },
        { id: 'docs', label: 'Docs & Architecture', icon: 'book-open' },
        { id: 'settings', label: t.navSettings, icon: 'settings' },
        { id: 'dashboard', label: t.navDashboard, icon: 'layout-dashboard', adminOnly: true },
    ];

    const handleNavClick = (item: NavItem) => {
        if (item.isModal && item.modalType) {
            openModal(item.modalType as any);
        } else {
            const route = item.id === 'home' ? '' : item.id;
            onSetView(route);
        }
        setIsOpen(false);
    };

    const isActive = (id: string) => {
        if (id === 'home') return currentView === 'home' || currentView === '' as any;
        return currentView === id;
    };

    const filteredItems = navItems.filter(item => !item.adminOnly || currentUser?.role === 'admin');

    return (
        <>
            {/* ── Desktop Sidebar ── always visible on md+ */}
            <aside
                role="navigation"
                aria-label="Main navigation"
                className="hidden md:flex fixed md:sticky top-0 left-0 z-40 h-screen w-72 text-gray-200 flex-col overflow-hidden sacred-grid-bg"
                style={{
                    background: 'linear-gradient(180deg, rgba(10,10,20,0.98), rgba(8,8,16,0.99))',
                    borderRight: '1px solid rgba(245,158,11,0.06)',
                    boxShadow: '4px 0 32px rgba(0,0,0,0.5)',
                }}
            >
                <SidebarInner
                    currentLang={currentLang}
                    setLang={setLang}
                    t={t}
                    currentUser={currentUser}
                    filteredItems={filteredItems}
                    isActive={isActive}
                    handleNavClick={handleNavClick}
                    onLoginClick={onLoginClick}
                    onSevaClick={onSevaClick}
                    logout={logout}
                    setIsOpen={setIsOpen}
                    onSetView={onSetView}
                    animateItems={true}
                />
            </aside>

            {/* ── Mobile Sidebar ── slide-in drawer */}
            <AnimatePresence>
                {isOpen && (
                    <motion.aside
                        role="navigation"
                        aria-label="Main navigation"
                        variants={sidebarVariant}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        className="md:hidden fixed top-0 left-0 z-40 h-screen w-72 text-gray-200 flex flex-col overflow-hidden sacred-grid-bg"
                        style={{
                            background: 'linear-gradient(180deg, rgba(10,10,20,0.98), rgba(8,8,16,0.99))',
                            borderRight: '1px solid rgba(245,158,11,0.06)',
                            boxShadow: '4px 0 40px rgba(0,0,0,0.6)',
                        }}
                    >
                        <SidebarInner
                            currentLang={currentLang}
                            setLang={setLang}
                            t={t}
                            currentUser={currentUser}
                            filteredItems={filteredItems}
                            isActive={isActive}
                            handleNavClick={handleNavClick}
                            onLoginClick={onLoginClick}
                            onSevaClick={onSevaClick}
                            logout={logout}
                            setIsOpen={setIsOpen}
                            onSetView={onSetView}
                            animateItems={true}
                            showClose
                        />
                    </motion.aside>
                )}
            </AnimatePresence>
        </>
    );
};

/* ─── Shared inner content ─────────────────────────────────────────────── */

interface InnerProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    filteredItems: NavItem[];
    isActive: (id: string) => boolean;
    handleNavClick: (item: NavItem) => void;
    onLoginClick: () => void;
    onSevaClick: () => void;
    logout: () => void;
    setIsOpen: (open: boolean) => void;
    onSetView: (view: string) => void;
    animateItems?: boolean;
    showClose?: boolean;
}

const SidebarInner = ({
    currentLang, setLang, t, currentUser, filteredItems,
    isActive, handleNavClick, onLoginClick, onSevaClick,
    logout, setIsOpen, onSetView, animateItems, showClose,
}: InnerProps) => {
    return (
        <>
            {/* Logo Area */}
            <div className="p-6 flex items-center gap-3 flex-shrink-0" style={{ borderBottom: '1px solid rgba(245,158,11,0.06)' }}>
                <motion.div
                    className="relative w-10 h-10 rounded-xl overflow-hidden flex-shrink-0"
                    whileHover={{ scale: 1.08, rotate: 3 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    style={{
                        boxShadow: '0 0 20px rgba(245,158,11,0.25), 0 0 0 1px rgba(245,158,11,0.15)',
                    }}
                >
                    <img src="/logo-premium.jpg" alt="" className="w-full h-full object-cover" />
                    {/* Flame shimmer overlay */}
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-amber-400/20 to-transparent"
                        animate={{ opacity: [0.3, 0.7, 0.3] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    />
                </motion.div>

                <div className="min-w-0 flex-1">
                    <h1 className="text-sm font-bold tracking-tight leading-tight"
                        style={{
                            fontFamily: "'Orbitron', 'Inter', sans-serif",
                            background: 'linear-gradient(135deg, #fef3c7, #fbbf24, #d97706)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        {t.heroTitle}
                    </h1>
                    <p className="text-[10px] text-stone-600 uppercase tracking-[0.25em] truncate mt-0.5" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>Bridge to Dharma</p>
                </div>

                {showClose && (
                    <motion.button
                        onClick={() => setIsOpen(false)}
                        className="p-2 text-stone-500 hover:text-white rounded-lg hover:bg-white/5 transition-colors flex-shrink-0"
                        whileTap={{ scale: 0.88, rotate: 90 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                        aria-label="Close sidebar"
                    >
                        <Icon name="x" className="w-5 h-5" />
                    </motion.button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-3 px-3 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                <motion.div
                    className="space-y-0.5"
                    variants={staggerParent}
                    initial="hidden"
                    animate="show"
                >
                    {filteredItems.map((item) => {
                        const active = isActive(item.id);
                        return (
                            <motion.div key={item.id} variants={navItemVariant}>
                                <NavButton
                                    item={item}
                                    active={active}
                                    onClick={() => handleNavClick(item)}
                                />
                            </motion.div>
                        );
                    })}
                </motion.div>
            </nav>

            {/* Bottom Section */}
            <motion.div
                className="flex-shrink-0 p-4 space-y-3"
                style={{ borderTop: '1px solid rgba(245,158,11,0.06)' }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
            >
                {/* Seva Button */}
                <motion.button
                    onClick={onSevaClick}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold relative overflow-hidden"
                    style={{
                        background: 'linear-gradient(135deg, rgba(200,89,10,0.15), rgba(212,168,83,0.1))',
                        border: '1px solid rgba(200,89,10,0.25)',
                        color: 'rgb(251 191 36)',
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                    {/* Shimmer sweep */}
                    <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 pointer-events-none"
                        animate={{ x: ['-150%', '250%'] }}
                        transition={{ duration: 2.5, repeat: Infinity, repeatDelay: 1.5, ease: 'easeInOut' }}
                    />
                    <Icon name="heart-hand" className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">{t.navSeva}</span>
                </motion.button>

                {/* Language & Notifications */}
                <div className="flex items-center justify-between px-1">
                    <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                    {currentUser && <NotificationBell />}
                </div>

                {/* User Section */}
                <AnimatePresence mode="wait">
                    {currentUser ? (
                        <motion.div
                            key="user"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                            className="rounded-xl p-3"
                            style={{
                                background: 'rgba(255,255,255,0.03)',
                                border: '1px solid rgba(255,255,255,0.05)',
                            }}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <motion.img
                                    src={currentUser.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random`}
                                    alt={currentUser.name}
                                    className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                                    style={{ border: '2px solid rgba(200,89,10,0.4)' }}
                                    whileHover={{ scale: 1.08 }}
                                    transition={{ type: 'spring', stiffness: 400 }}
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-white truncate">{currentUser.name}</p>
                                    <p className="text-[11px] text-stone-500 truncate">{currentUser.email}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <motion.button
                                    onClick={() => { onSetView('settings'); setIsOpen(false); }}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs text-stone-400 hover:text-white rounded-lg transition-colors"
                                    style={{ background: 'rgba(255,255,255,0.03)' }}
                                    whileHover={{ scale: 1.03, background: 'rgba(255,255,255,0.07)' }}
                                    whileTap={{ scale: 0.96 }}
                                >
                                    <Icon name="settings" className="w-3.5 h-3.5" />
                                    <span>{t.navSettings}</span>
                                </motion.button>
                                <motion.button
                                    onClick={logout}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-2 text-xs text-red-400 hover:text-red-300 rounded-lg transition-colors"
                                    style={{ background: 'rgba(255,255,255,0.03)' }}
                                    whileHover={{ scale: 1.03, background: 'rgba(239,68,68,0.08)' }}
                                    whileTap={{ scale: 0.96 }}
                                >
                                    <Icon name="log-out" className="w-3.5 h-3.5" />
                                    <span>{t.logout}</span>
                                </motion.button>
                            </div>
                        </motion.div>
                    ) : (
                        <motion.button
                            key="login"
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            onClick={onLoginClick}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white relative overflow-hidden"
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.08)',
                            }}
                            whileHover={{ scale: 1.02, borderColor: 'rgba(200,89,10,0.5)' }}
                            whileTap={{ scale: 0.97 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                        >
                            <Icon name="user-circle" className="w-4 h-4" />
                            <span>{t.login}</span>
                        </motion.button>
                    )}
                </AnimatePresence>
            </motion.div>
        </>
    );
};

/* ─── Individual Nav Button ─────────────────────────────────────────────── */

const NavButton = ({
    item,
    active,
    onClick,
}: { item: NavItem; active: boolean; onClick: () => void }) => {
    return (
        <motion.button
            onClick={onClick}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium relative overflow-hidden group"
            style={{
                background: active ? 'rgba(245,158,11,0.06)' : 'transparent',
                color: active ? 'rgb(251 191 36)' : 'rgb(156 148 139)',
                border: active ? '1px solid rgba(245,158,11,0.1)' : '1px solid transparent',
            }}
            whileHover={active ? {} : { x: 3 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            aria-current={active ? 'page' : undefined}
        >
            {/* Hover fill */}
            {!active && (
                <motion.div
                    className="absolute inset-0 rounded-xl bg-white/[0.03] pointer-events-none"
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                />
            )}

            {/* Active left accent bar */}
            <AnimatePresence>
                {active && (
                    <motion.div
                        layoutId="sidebar-active-bar"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] rounded-r-full"
                        style={{
                            height: '55%',
                            background: 'linear-gradient(180deg, #fbbf24, #8b5cf6)',
                            boxShadow: '0 0 12px rgba(245,158,11,0.5), 0 0 4px rgba(139,92,246,0.3)',
                        }}
                        initial={{ scaleY: 0, opacity: 0 }}
                        animate={{ scaleY: 1, opacity: 1 }}
                        exit={{ scaleY: 0, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
                    />
                )}
            </AnimatePresence>

            {/* Shimmer for active items */}
            {active && (
                <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/5 to-transparent pointer-events-none"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
                />
            )}

            <motion.div
                animate={{
                    scale: active ? 1.12 : 1,
                    color: active ? 'rgb(251 191 36)' : 'rgb(120 113 108)',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="flex-shrink-0"
            >
                <Icon
                    name={item.icon}
                    className="w-[18px] h-[18px]"
                />
            </motion.div>

            <span className="truncate relative z-10">{item.label}</span>

            {item.adminOnly && (
                <span className="ml-auto text-[9px] bg-amber-500/15 text-amber-400 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    Admin
                </span>
            )}
        </motion.button>
    );
};
