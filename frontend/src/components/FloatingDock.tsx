import React, { useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useSpring, useMotionValue } from 'motion/react';
import {
  HomeTempleIcon,
  GopuramIcon,
  DeepamIcon,
  ChakraIcon,
  DevoteeIcon
} from './icons/HeritageIcons';

const spring = { type: 'spring' as const, stiffness: 500, damping: 30 };
const gentleSpring = { type: 'spring' as const, stiffness: 300, damping: 25 };

export const FloatingDock = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number; idx: number }[]>([]);
  const rippleId = useRef(0);
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/' || currentPath === '/home';
    return currentPath.startsWith(path);
  };

  interface DockItem {
    label: string;
    path: string;
    icon: React.ReactNode;
    action: () => void;
    isPrimary?: boolean;
  }

  const navItems: DockItem[] = [
    {
      label: 'Home',
      path: '/',
      icon: <HomeTempleIcon className="w-5 h-5" />,
      action: () => navigate('/'),
    },
    {
      label: 'Temples',
      path: '/temples',
      icon: <GopuramIcon className="w-5 h-5" />,
      action: () => navigate('/temples'),
    },
    {
      label: 'Book',
      path: '/poojas',
      icon: <DeepamIcon className="w-6 h-6" />,
      action: () => navigate('/poojas'),
      isPrimary: true,
    },
    {
      label: 'Explore',
      path: '/explore',
      icon: <ChakraIcon className="w-5 h-5" />,
      action: () => navigate('/explore'),
    },
    {
      label: 'You',
      path: '/settings',
      icon: <DevoteeIcon className="w-5 h-5" />,
      action: () => navigate('/settings'),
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
        <div className="absolute inset-x-4 bottom-0 h-8 bg-amber-500/20 blur-2xl rounded-full pointer-events-none" />

        <div className="relative bg-neutral-900/95 backdrop-blur-2xl border border-white/[0.1] rounded-2xl shadow-[0_-4px_40px_rgba(0,0,0,0.5),0_0_0_0.5px_rgba(255,255,255,0.06)] flex items-end justify-around px-2 pt-2 pb-1 overflow-hidden">
          {/* Inner top shimmer line */}
          <div className="absolute top-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-amber-400/30 to-transparent pointer-events-none" />

          {navItems.map((item, idx) => {
            const active = isActive(item.path);

            if (item.isPrimary) {
              return (
                <div key={idx} className="relative flex flex-col items-center pb-1">
                  {/* Elevated platform */}
                  <motion.button
                    onClick={(e) => { triggerRipple(e, idx); item.action(); }}
                    className="relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl overflow-hidden -mt-5 shadow-[0_4px_20px_rgba(200,89,10,0.6)] border-2 border-amber-900/30"
                    style={{
                      background: 'linear-gradient(135deg, #C8590A 0%, #D4A853 50%, #C8590A 100%)',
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
                  <span className="text-[9px] font-bold tracking-wide uppercase text-amber-400/80 mt-1.5 select-none">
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
                transition={spring}
                aria-label={item.label}
              >
                {/* Active background pill */}
                <AnimatePresence>
                  {active && (
                    <motion.div
                      layoutId="dock-active-bg"
                      className="absolute inset-0 rounded-xl bg-amber-500/10"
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
                    active ? 'text-amber-400' : 'text-stone-500'
                  }`}
                >
                  {item.icon}
                </motion.div>

                {/* Label */}
                <motion.span
                  animate={{ color: active ? 'rgb(251 191 36)' : 'rgb(120 113 108)' }}
                  transition={{ duration: 0.2 }}
                  className="text-[9px] font-semibold tracking-wide uppercase relative z-10 select-none"
                >
                  {item.label}
                </motion.span>

                {/* Active indicator dot */}
                <AnimatePresence>
                  {active && (
                    <motion.div
                      className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-amber-400"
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

      <style>{`
        @keyframes dock-ripple {
          0%   { transform: scale(0);   opacity: 0.7; }
          100% { transform: scale(14);  opacity: 0; }
        }
      `}</style>
    </motion.div>
  );
};
