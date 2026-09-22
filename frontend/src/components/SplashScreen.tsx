import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimatedSwastik } from './AnimatedSwastik';

interface SplashScreenProps {
  onFinished: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

// Devanagari characters for matrix rain effect
const DEVANAGARI = 'ॐअआइईउऊऋएऐओऔकखगघचछजझटठडढणतथदधनपफबभमयरलवशषसह।॥'.split('');

const MatrixRainColumn = ({ delay, left, speed }: { delay: number; left: number; speed: number }) => {
  const chars = useMemo(() =>
    Array.from({ length: 12 }, () => DEVANAGARI[Math.floor(Math.random() * DEVANAGARI.length)]),
    []
  );

  return (
    <motion.div
      className="absolute top-0 text-amber-500/20 font-mono text-xs leading-relaxed pointer-events-none select-none"
      style={{ left: `${left}%`, writingMode: 'vertical-rl' }}
      initial={{ y: '-100%', opacity: 0 }}
      animate={{ y: '100vh', opacity: [0, 0.4, 0.3, 0] }}
      transition={{ duration: speed, delay, repeat: Infinity, ease: 'linear' }}
    >
      {chars.map((ch, i) => (
        <span key={i} style={{ opacity: 1 - i * 0.07 }}>{ch}</span>
      ))}
    </motion.div>
  );
};

export const SplashScreen = ({ onFinished }: SplashScreenProps) => {
  const [phase, setPhase] = useState<1 | 2>(1);

  useEffect(() => {
    // 2.5s playback time for full Swastik animation
    const t1 = setTimeout(() => setPhase(2), 2500); // Start fade-out exit
    const t2 = setTimeout(() => {
      onFinished();
    }, 2900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinished]);

  const handleSkip = () => {
    onFinished();
  };

  const matrixColumns = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      speed: 4 + Math.random() * 4,
    })),
    []
  );

  return (
    <AnimatePresence>
      {phase === 1 && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#050505] text-white select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
        >
          {/* Deep Sacred Ambient Radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(245,158,11,0.15) 0%, rgba(139,92,246,0.08) 30%, rgba(5,5,5,0.98) 70%)',
            }}
          />

          {/* Sacred Grid Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(rgba(245,158,11,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.05) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Matrix Rain of Devanagari Characters */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {matrixColumns.map(col => (
              <MatrixRainColumn key={col.id} left={col.left} delay={col.delay} speed={col.speed} />
            ))}
          </div>

          {/* Expanding Pulse Rings from Center */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {[0, 0.6, 1.2].map((delay, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border border-amber-500/20"
                style={{ width: 200, height: 200 }}
                initial={{ scale: 0.5, opacity: 0.5 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 3, delay, repeat: Infinity, ease: 'easeOut' }}
              />
            ))}
          </div>

          {/* Main Swastik & Brand Content */}
          <motion.div
            className="relative z-10 flex flex-col items-center text-center px-6"
            initial={{ opacity: 1, scale: 1, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
          >
            {/* Dynamic Animated Swastik */}
            <div className="mb-4 relative">
              <AnimatedSwastik size={130} />
              {/* Holographic glow ring behind swastik */}
              <motion.div
                className="absolute inset-[-20px] rounded-full border border-amber-500/30"
                animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            {/* Brand Title with holographic effect */}
            <div className="relative">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600 tracking-[0.3em] drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]"
                  style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>
                DHARMA SETU
              </h1>
              {/* Holographic scanline sweep */}
              <motion.div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(245,158,11,0.3), transparent)',
                  width: '40%',
                }}
                animate={{ x: ['-100%', '350%'] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
              />
            </div>

            {/* Subtitle */}
            <p className="mt-3 text-xs sm:text-sm font-medium tracking-[0.4em] text-amber-300/60 uppercase"
               style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>
              Shubha • Labha • Dharma
            </p>

            {/* Sacred Mantra Shloka */}
            <p className="mt-6 text-sm sm:text-base font-serif italic text-stone-400/80 tracking-wide max-w-md">
              स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः ।
            </p>
          </motion.div>

          {/* Skip Button */}
          <button
            onClick={handleSkip}
            className="absolute bottom-8 right-8 z-20 text-xs text-stone-500 hover:text-amber-400 font-medium tracking-[0.2em] px-4 py-2 rounded-xl border border-white/[0.06] hover:border-amber-500/40 bg-white/[0.03] backdrop-blur-md transition-all duration-300 active:scale-95 cursor-pointer"
            style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}
            aria-label="Skip introduction"
          >
            SKIP
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

