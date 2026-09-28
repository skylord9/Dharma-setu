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
      className="absolute top-0 text-[#D4A853]/20 font-mono text-xs leading-relaxed pointer-events-none select-none"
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
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#2D0B0E] text-[#FFFDF9] select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          {/* Deep Sacred Temple Ambient Radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(212,175,55,0.25) 0%, rgba(107,23,23,0.7) 45%, #1D0608 100%)',
            }}
          />

          {/* Sacred Golden Ring Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at center, rgba(212,175,55,0.15) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Matrix Rain of Sacred Sanskrit Characters */}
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
                className="absolute rounded-full border border-[#D4AF37]/30"
                style={{ width: 220, height: 220 }}
                initial={{ scale: 0.5, opacity: 0.6 }}
                animate={{ scale: 3.2, opacity: 0 }}
                transition={{ duration: 3.2, delay, repeat: Infinity, ease: 'easeOut' }}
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
            <div className="mb-5 relative">
              <AnimatedSwastik size={130} />
              {/* Golden aura ring behind swastik */}
              <motion.div
                className="absolute inset-[-24px] rounded-full border border-[#D4AF37]/40 shadow-[0_0_30px_rgba(212,175,55,0.3)]"
                animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            {/* Brand Title: Dharma Setu */}
            <div className="relative">
              <h1 className="font-cormorant text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFF5DC] via-[#D4AF37] to-[#E8C56A] drop-shadow-[0_2px_15px_rgba(212,175,55,0.4)]">
                Dharma Setu
              </h1>
              {/* Golden Lotus Ornament Under Logo */}
              <div className="flex items-center justify-center gap-2 mt-1">
                <div className="w-8 h-px bg-[#D4AF37]/60"></div>
                <span className="text-sm text-[#D4AF37]">🪷</span>
                <div className="w-8 h-px bg-[#D4AF37]/60"></div>
              </div>
            </div>

            {/* Subtitle */}
            <p className="mt-4 font-serif text-xs sm:text-sm font-semibold tracking-[0.25em] text-[#E8C56A]/90 uppercase">
              The Bridge Between Faith and Future
            </p>

            {/* Sacred Mantra Shloka */}
            <p className="mt-4 text-sm sm:text-base font-serif italic text-[#FAF5ED]/80 tracking-wide max-w-md">
              स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः ।
            </p>
          </motion.div>

          {/* Skip Button */}
          <button
            onClick={handleSkip}
            className="absolute bottom-8 right-8 z-20 font-serif text-xs text-[#E8C56A] hover:text-white font-medium tracking-[0.15em] px-4 py-2 rounded-full border border-[#D4AF37]/40 hover:border-[#D4AF37] bg-[#6B1717]/60 backdrop-blur-md shadow-md transition-all duration-300 active:scale-95 cursor-pointer"
            aria-label="Skip introduction"
          >
            SKIP →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

