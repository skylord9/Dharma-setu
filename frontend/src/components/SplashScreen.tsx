import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AnimatedSwastik } from './AnimatedSwastik';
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
        y: -350,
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
    }, 550);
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

  // Generate 22 ambient golden embers
  const embers: EmberParticle[] = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      id: i,
      left: Math.random() * 96 + 2,
      bottom: Math.random() * 25,
      size: Math.random() * 4 + 2,
      duration: Math.random() * 3 + 4,
      delay: Math.random() * 3.5,
      xOffset: (Math.random() - 0.5) * 40,
      opacity: Math.random() * 0.5 + 0.4,
    }));
  }, []);

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-[#140305] text-[#FFFDF9] select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
          transition={{ duration: 0.55, ease: EASE_OUT }}
        >
          {/* Deep Sacred Temple Sanctum Ambient Radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 38%, rgba(245,158,11,0.22) 0%, rgba(128,28,32,0.65) 45%, #100204 100%)',
            }}
          />

          {/* Sacred Golden Ring Pattern Overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at center, rgba(212,175,55,0.2) 1.2px, transparent 1.2px)',
              backgroundSize: '36px 36px',
            }}
          />

          {/* Floating Sacred Golden Embers / Camphor Sparks */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {embers.map((ember) => (
              <SacredEmber key={ember.id} ember={ember} />
            ))}
          </div>

          {/* Majestic Concentric Sacred Mandalas in Background */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {/* Outer Slow Orbit Mandala Ring (60s) */}
            <motion.svg
              viewBox="0 0 500 500"
              className="absolute w-[440px] h-[440px] sm:w-[580px] sm:h-[580px] text-[#D4AF37]/25"
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="250"
                cy="250"
                r="220"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="8 12"
              />
              <circle
                cx="250"
                cy="250"
                r="195"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                strokeDasharray="3 6"
              />
              {/* 12 Radiant Ray Markers */}
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="250"
                  y1="32"
                  x2="250"
                  y2="52"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  transform={`rotate(${i * 30} 250 250)`}
                />
              ))}
            </motion.svg>

            {/* Inner Counter-Rotating Orbit Ring (40s) */}
            <motion.svg
              viewBox="0 0 360 360"
              className="absolute w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] text-[#F59E0B]/20"
              animate={{ rotate: -360 }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
            >
              <circle
                cx="180"
                cy="180"
                r="160"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="5 7"
              />
              <circle
                cx="180"
                cy="180"
                r="135"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
              />
            </motion.svg>
          </div>

          {/* Top Bar with Invocative Devanagari and Skip Button */}
          <div className="relative z-20 w-full flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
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
          </div>

          {/* Central Sacred Presentation */}
          <motion.div
            className="relative z-10 flex flex-col items-center text-center px-4 max-w-2xl my-auto"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          >
            {/* Dynamic Animated Swastik with Warm Divine Aura */}
            <div className="mb-4 sm:mb-6 relative">
              <AnimatedSwastik size={120} />
              {/* Pulsing Sacred Halo Ring */}
              <motion.div
                className="absolute inset-[-20px] rounded-full border border-[#D4AF37]/50 pointer-events-none"
                style={{
                  boxShadow: '0 0 35px rgba(245,158,11,0.35)',
                }}
                animate={{ scale: [0.98, 1.08, 0.98], opacity: [0.4, 0.85, 0.4] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>

            {/* Brand Title: Dharma Setu */}
            <div className="relative">
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.15 }}
                className="font-cormorant text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFFDF9] via-[#FCE38A] to-[#D4AF37] drop-shadow-[0_3px_20px_rgba(212,175,55,0.45)]"
              >
                Dharma Setu
              </motion.h1>

              {/* Devanagari Title & Sacred Lotus Ornament */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex items-center justify-center gap-3 mt-1.5"
              >
                <div className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/70" />
                <span className="text-xs sm:text-sm font-serif tracking-[0.25em] text-[#E8C56A] uppercase font-semibold">
                  धर्म सेतु
                </span>
                <span className="text-sm text-[#D4AF37]">🪷</span>
                <span className="text-xs sm:text-sm font-serif tracking-[0.25em] text-[#E8C56A] uppercase font-semibold">
                  SANATANA DPI
                </span>
                <div className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/70" />
              </motion.div>
            </div>

            {/* ─── THE REQUESTED SIGNATURE SLOGAN ─── */}
            <motion.div
              className="mt-6 sm:mt-7 max-w-xl mx-auto px-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.45 }}
            >
              <div className="relative inline-block py-2 px-4 rounded-2xl bg-[#3B0A0E]/50 border border-[#D4AF37]/30 backdrop-blur-xs shadow-lg">
                <p className="font-serif text-lg sm:text-2xl md:text-[26px] font-medium tracking-wide text-[#FFFDF9] leading-snug drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]">
                  “The distance between you and the Divine is now zero.”
                </p>
                <p className="mt-1 text-xs sm:text-sm font-serif italic text-[#E8C56A]/90 tracking-widest">
                  तव च ईश्वरस्य च मध्ये दूरी शून्या जाता
                </p>
              </div>
            </motion.div>

            {/* Sacred Mantra Shloka */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.65 }}
              className="mt-4 sm:mt-5 text-xs sm:text-sm font-serif italic text-[#FAF5ED]/80 tracking-wide max-w-lg px-2"
            >
              स्वस्ति न इन्द्रो वृद्धश्रवाः स्वस्ति नः पूषा विश्ववेदाः ।
            </motion.p>

            {/* Spiritual Benediction Tagline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="mt-3 flex items-center justify-center gap-2 text-[11px] sm:text-xs font-serif tracking-[0.2em] text-[#D4AF37]/85 uppercase font-medium"
            >
              <span>धर्मो रक्षति रक्षितः</span>
              <span>•</span>
              <span>Bridging Devotion & Technology</span>
            </motion.div>

            {/* "Enter Sanctuary" Interactive Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.95 }}
              className="mt-6 sm:mt-8"
            >
              <button
                onClick={handleEnter}
                className="group relative inline-flex items-center gap-2.5 px-7 py-3 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] text-[#3B0A0E] font-serif font-bold text-sm tracking-widest uppercase shadow-[0_0_25px_rgba(212,175,55,0.45)] hover:shadow-[0_0_35px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
              >
                <span className="text-base group-hover:scale-110 transition-transform">🪔</span>
                <span>Enter Sanctuary • प्रवेश करें</span>
                <span className="text-xs group-hover:translate-x-1 transition-transform">→</span>
              </button>
            </motion.div>
          </motion.div>

          {/* Bottom Golden Progress Line */}
          <div className="relative z-20 w-full max-w-md px-6 pb-6 sm:pb-8 flex flex-col items-center gap-2">
            <div className="w-full h-1 bg-[#4A0E13]/80 rounded-full overflow-hidden border border-[#D4AF37]/25 shadow-inner">
              <motion.div
                className="h-full bg-gradient-to-r from-[#801C1C] via-[#D4AF37] to-[#FFF5DC] rounded-full shadow-[0_0_8px_rgba(212,175,55,0.8)]"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[10px] font-serif tracking-widest text-[#E8C56A]/75 uppercase">
              Awakening Sanatana Digital Public Infrastructure...
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
