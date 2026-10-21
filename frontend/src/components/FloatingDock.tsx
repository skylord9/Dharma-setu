import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HomeTempleIcon,
  GopuramIcon,
  DeepamIcon,
  ChakraIcon,
  DevoteeIcon
} from './icons/HeritageIcons';

const spring = { type: 'spring' as const, stiffness: 500, damping: 30 };
const gentleSpring = { type: 'spring' as const, stiffness: 300, damping: 25 };

/** Extracts the current view from the hash (e.g. "#/temples/1" → "temples") */
const getViewFromHash = (): string => {
  const hash = window.location.hash.replace(/^#\/?|\/$/g, '');
  return hash.split('/')[0] || 'home';
};

export const FloatingDock = () => {
  const [currentView, setCurrentView] = useState(getViewFromHash);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; idx: number }[]>([]);
  const rippleId = useRef(0);

  // Keep currentView in sync with hash changes
  useEffect(() => {
    const onHashChange = () => setCurrentView(getViewFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateHash = (view: string) => {
    window.location.hash = view === 'home' ? '#/' : `#/${view}`;
  };

  const isActive = (view: string) => {
    if (view === 'home') return currentView === 'home' || currentView === '';
    return currentView === view;
  };

  interface DockItem {
    label: string;
    view: string;
    icon: React.ReactNode;
    action: () => void;
    isPrimary?: boolean;
  }

  const navItems: DockItem[] = [
    {
      label: 'Home',
      view: 'home',
      icon: <HomeTempleIcon className="w-5 h-5" />,
      action: () => navigateHash('home'),
    },
    {
      label: 'Temples',
      view: 'temples',
      icon: <GopuramIcon className="w-5 h-5" />,
      action: () => navigateHash('temples'),
    },
    {
      label: 'Book',
      view: 'poojas',
      icon: <DeepamIcon className="w-6 h-6" />,
      action: () => navigateHash('poojas'),
      isPrimary: true,
    },
    {
      label: 'Explore',
      view: 'explore',
      icon: <ChakraIcon className="w-5 h-5" />,
      action: () => navigateHash('explore'),
    },
    {
      label: 'You',
      view: 'settings',
      icon: <DevoteeIcon className="w-5 h-5" />,
      action: () => navigateHash('settings'),
    },
  ];

  const triggerRipple = (e: React.MouseEvent, idx: number) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = ++rippleId.current;
    setRipples(prev => [...prev, { id, x, y, idx }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 700);
  };

  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe"
      initial={{ y: 120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.15 }}
    >
      {/* Floating Pill Container */}
      <div className="mx-3 my-3 relative">
        {/* Ambient glow beneath the dock */}
        <div className="absolute inset-x-4 bottom-0 h-8 bg-amber-500/10 blur-2xl rounded-full pointer-events-none" />

        <div className="relative bg-[#FAF5ED]/95 backdrop-blur-2xl border border-[#E8DFC9] rounded-2xl shadow-[0_8px_30px_rgba(140,109,53,0.15)] flex items-end justify-around px-2 pt-2 pb-1 overflow-hidden">
          {/* Inner top shimmer line */}
          <div className="absolute top-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none" />

          {navItems.map((item, idx) => {
            const active = isActive(item.view);

            if (item.isPrimary) {
              return (
                <div key={idx} className="relative flex flex-col items-center pb-1">
                  {/* Elevated platform */}
                  <motion.button
                    onClick={(e) => { triggerRipple(e, idx); item.action(); }}
                    className="relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl overflow-hidden -mt-5 shadow-[0_4px_20px_rgba(107,23,23,0.4)] border-2 border-amber-300/60"
                    style={{
                      background: 'linear-gradient(135deg, #6B1717 0%, #801C1C 50%, #6B1717 100%)',
                      backgroundSize: '200% 200%',
                    }}
                    whileTap={{ scale: 0.90 }}
                    whileHover={{ scale: 1.08, rotate: 3 }}
                    transition={spring}
                    aria-label={item.label}
                  >
                    {/* Shimmer overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 to-transparent pointer-events-none" />
                    {/* Pulsing glow ring */}
                    <motion.div
                      className="absolute inset-[-4px] rounded-2xl border-2 border-amber-400/40 pointer-events-none"
                      animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.05, 1] }}
                      transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="text-white relative z-10">{item.icon}</div>
                    {/* Ripples */}
                    {ripples.filter(r => r.idx === idx).map(r => (
                      <span
                        key={r.id}
                        className="absolute rounded-full bg-white/30 pointer-events-none"
                        style={{
                          width: 6, height: 6,
                          left: r.x - 3, top: r.y - 3,
                          animation: 'dock-ripple 0.7s ease-out forwards',
                        }}
                      />
                    ))}
                  </motion.button>
                  <span className="text-[9px] font-bold tracking-wide uppercase text-[#6B1717] mt-1.5 select-none font-serif">
                    {item.label}
                  </span>
                </div>
              );
            }

            return (
              <motion.button
                key={idx}
                onClick={(e) => { triggerRipple(e, idx); item.action(); }}
                className="relative flex flex-col items-center justify-end py-1.5 px-3 rounded-xl overflow-hidden"
                whileTap={{ scale: 0.88 }}
                whileHover={{ scale: 1.05 }}
                transition={spring}
                aria-label={item.label}
              >
                {/* Active background pill */}
                <AnimatePresence>
                  {active && (
                    <motion.div
                      layoutId="dock-active-bg"
                      className="absolute inset-0 rounded-xl bg-[#6B1717]/10 border border-[#6B1717]/20"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={gentleSpring}
                    />
                  )}
                </AnimatePresence>

                {/* Icon with motion scale */}
                <motion.div
                  animate={{
                    scale: active ? 1.18 : 1,
                    y: active ? -2 : 0,
                  }}
                  transition={gentleSpring}
                  className={`relative z-10 mb-1 transition-colors ${
                    active ? 'text-[#6B1717]' : 'text-[#8D6E63]'
                  }`}
                >
                  {item.icon}
                </motion.div>

                {/* Label */}
                <motion.span
                  animate={{ color: active ? '#6B1717' : '#8D6E63' }}
                  transition={{ duration: 0.2 }}
                  className="text-[9px] font-bold tracking-wide uppercase relative z-10 select-none font-serif"
                >
                  {item.label}
                </motion.span>

                {/* Active indicator dot */}
                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#6B1717]"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      transition={spring}
                    />
                  )}
                </AnimatePresence>

                {/* Ripple */}
                {ripples.filter(r => r.idx === idx).map(r => (
                  <span
                    key={r.id}
                    className="absolute rounded-full bg-amber-400/20 pointer-events-none"
                    style={{
                      width: 6, height: 6,
                      left: r.x - 3, top: r.y - 3,
                      animation: 'dock-ripple 0.7s ease-out forwards',
                    }}
                  />
                ))}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
