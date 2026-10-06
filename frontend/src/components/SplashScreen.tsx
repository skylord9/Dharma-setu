import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { templeAudio } from '../utils/templeAudio';

interface SplashScreenProps {
  onFinished: () => void;
}

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

// Soft sacred golden embers drifting upward (mimics holy temple deepam & camphor flame glow)
interface EmberParticle {
  id: number;
  left: number;
  bottom: number;
  size: number;
  duration: number;
  delay: number;
  xOffset: number;
  opacity: number;
}

const SacredEmber = ({ ember }: { ember: EmberParticle }) => {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${ember.left}%`,
        bottom: `${ember.bottom}%`,
        width: ember.size,
        height: ember.size,
        background: 'radial-gradient(circle, #FFF7D6 20%, #F59E0B 70%, transparent 100%)',
        boxShadow: `0 0 ${ember.size * 2}px rgba(245, 158, 11, 0.8)`,
      }}
      initial={{ y: 0, x: 0, opacity: 0 }}
      animate={{
        y: -380,
        x: [0, ember.xOffset, -ember.xOffset, 0],
        opacity: [0, ember.opacity, ember.opacity * 0.7, 0],
      }}
      transition={{
        duration: ember.duration,
        delay: ember.delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
};

export const SplashScreen = ({ onFinished }: SplashScreenProps) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleEnter = useCallback(() => {
    if (isExiting) return;
    try {
      templeAudio.playDiyaLight();
    } catch {
      // Audio autoplay policy fallback
    }
    setIsExiting(true);
    setTimeout(() => {
      onFinished();
    }, 500);
  }, [isExiting, onFinished]);

  // Gentle 3.8s progress bar with automatic exit
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3800;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        handleEnter();
      }
    }, 40);

    return () => clearInterval(interval);
  }, [handleEnter]);

  // Generate 20 ambient golden embers
  const embers: EmberParticle[] = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      left: Math.random() * 96 + 2,
      bottom: Math.random() * 20,
      size: Math.random() * 3.5 + 2,
      duration: Math.random() * 3 + 4,
      delay: Math.random() * 3,
      xOffset: (Math.random() - 0.5) * 35,
      opacity: Math.random() * 0.45 + 0.35,
    }));
  }, []);

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-[#0F0204] text-[#FFFDF9] select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          {/* Deep Sacred Temple Sanctum Ambient Radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(245,158,11,0.2) 0%, rgba(128,28,32,0.55) 45%, #0B0102 100%)',
            }}
          />

          {/* Floating Sacred Golden Embers / Camphor Sparks */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {embers.map((ember) => (
              <SacredEmber key={ember.id} ember={ember} />
            ))}
          </div>

          {/* Top Bar with Invocative Devanagari and Skip Button */}
          <header className="relative z-20 w-full flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="flex items-center gap-2"
            >
              <span className="text-xs sm:text-sm font-serif tracking-[0.25em] text-[#D4AF37]/90 uppercase font-semibold">
                ॥ ॐ श्री गणेशाय नमः ॥
              </span>
            </motion.div>

            <button
              onClick={handleEnter}
              className="font-serif text-xs text-[#E8C56A] hover:text-white font-medium tracking-[0.2em] px-3.5 py-1.5 rounded-full border border-[#D4AF37]/40 hover:border-[#D4AF37] bg-[#6B1717]/40 backdrop-blur-md shadow-xs transition-all duration-300 active:scale-95 cursor-pointer uppercase"
              aria-label="Skip to main app"
            >
              Skip →
            </button>
          </header>

          {/* Central Sacred Presentation — Perfectly Proportioned & Aligned */}
          <main className="relative z-10 flex flex-col items-center text-center px-4 max-w-xl my-auto">
            {/* Official Dharma Setu Emblem Medallion */}
            <motion.div
              className="relative mb-5 sm:mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              {/* Outer Radiant Corona Halo */}
              <motion.div
                className="absolute inset-[-18px] rounded-full pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(245,158,11,0.4) 0%, rgba(212,175,55,0.2) 60%, transparent 80%)',
                }}
                animate={{ scale: [0.98, 1.08, 0.98], opacity: [0.5, 0.9, 0.5] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Rotating Celestial Rays Ring */}
              <motion.svg
                viewBox="0 0 200 200"
                className="absolute inset-[-24px] w-[calc(100%+48px)] h-[calc(100%+48px)] text-[#D4AF37]/40 pointer-events-none"
                animate={{ rotate: 360 }}
                transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
              >
                {Array.from({ length: 16 }).map((_, i) => (
                  <line
                    key={i}
                    x1="100"
                    y1="10"
                    x2="100"
                    y2="20"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    transform={`rotate(${i * 22.5} 100 100)`}
                  />
                ))}
                <circle
                  cx="100"
                  cy="100"
                  r="85"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
              </motion.svg>

              {/* The Official Brand Emblem Medallion (Temple, Lotus & Sacred Swastik) */}
              <div className="relative w-40 h-40 sm:w-48 sm:h-48 md:w-52 md:h-52 rounded-full overflow-hidden border-2 border-[#D4AF37]/80 shadow-[0_0_40px_rgba(245,158,11,0.5)] bg-[#141414] flex items-center justify-center">
                <img
                  src="/logo-premium.jpg"
                  alt="Dharma Setu Official Emblem"
                  className="w-full h-full object-cover transform scale-110"
                  loading="eager"
                />
              </div>
            </motion.div>

            {/* Brand Title: Dharma Setu */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
            >
              <h1 className="font-cormorant text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFFDF9] via-[#FCE38A] to-[#D4AF37] drop-shadow-[0_2px_15px_rgba(212,175,55,0.4)]">
                Dharma Setu
              </h1>

              {/* Devanagari Title & Sub-bar */}
              <div className="flex items-center justify-center gap-3 mt-1.5">
                <div className="w-10 sm:w-14 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/70" />
                <span className="text-xs sm:text-sm font-serif tracking-[0.25em] text-[#E8C56A] uppercase font-semibold">
                  धर्म सेतु
                </span>
                <span className="text-xs text-[#D4AF37]">🪷</span>
                <span className="text-xs sm:text-sm font-serif tracking-[0.25em] text-[#E8C56A] uppercase font-semibold">
                  SANATANA DPI
                </span>
                <div className="w-10 sm:w-14 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/70" />
              </div>
            </motion.div>

            {/* Signature Slogan — Beautifully Placed & Spaced */}
            <motion.div
              className="mt-5 sm:mt-6 px-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
            >
              <p className="font-serif text-lg sm:text-2xl font-medium tracking-wide text-[#FFFDF9] leading-snug drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]">
                “The distance between you and the Divine is now zero.”
              </p>
              <p className="mt-1 text-xs sm:text-sm font-serif italic text-[#E8C56A]/90 tracking-widest">
                तव च ईश्वरस्य च मध्ये दूरी शून्या जाता
              </p>
            </motion.div>

            {/* "Enter Sanctuary" Interactive Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="mt-6 sm:mt-8"
            >
              <button
                onClick={handleEnter}
                className="group relative inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] text-[#3B0A0E] font-serif font-bold text-sm tracking-widest uppercase shadow-[0_0_25px_rgba(212,175,55,0.45)] hover:shadow-[0_0_35px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🪔</span>
                <span>Enter Sanctuary • प्रवेश करें</span>
                <span className="text-xs group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </motion.div>
          </main>

          {/* Bottom Progress Bar & Sacred Motto */}
          <footer className="relative z-20 w-full max-w-md px-6 pb-6 sm:pb-8 flex flex-col items-center gap-2">
            <div className="w-full h-1 bg-[#3A0A0E]/80 rounded-full overflow-hidden border border-[#D4AF37]/25 shadow-inner">
              <motion.div
                className="h-full bg-gradient-to-r from-[#801C1C] via-[#D4AF37] to-[#FFF5DC] rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center gap-2 text-[10px] font-serif tracking-widest text-[#E8C56A]/80 uppercase">
              <span>धर्मो रक्षति रक्षितः</span>
              <span>•</span>
              <span>Awakening Sanatana DPI</span>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
