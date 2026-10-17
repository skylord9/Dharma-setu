import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { templeAudio } from '../utils/templeAudio';

interface SplashScreenProps {
  onFinished: () => void;
}

const drawEase = [0.16, 1, 0.3, 1] as const;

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

const SacredEmber: React.FC<{ ember: EmberParticle }> = ({ ember }) => {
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
        y: -420,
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

/**
 * SacredVedicEmblem
 * Dynamic vector geometry tracing:
 * 1. Radiant golden tejas halo
 * 2. Rotating Surya Chakra with 16 solar rays
 * 3. Counter-rotating Ashta-Dala Padma (8-Petal Sacred Lotus)
 * 4. Sacred Swastika line-tracing with dual-layer gold & white core
 * 5. 4 Spring-blooming sacred Bindus + central Jyoti pulsation
 */
export const SacredVedicEmblem: React.FC<{ size?: number }> = ({ size = 210 }) => {
  return (
    <div
      className="relative flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* ── Layer 1: Vivid Golden Aura / Celestial Tejas ── */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size * 1.18,
          height: size * 1.18,
          background:
            'radial-gradient(circle, rgba(245,158,11,0.38) 0%, rgba(212,175,55,0.2) 50%, transparent 72%)',
          filter: 'blur(18px)',
        }}
        animate={{
          scale: [0.94, 1.14, 0.94],
          opacity: [0.65, 0.98, 0.65],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* ── Layer 2: Rotating Surya Chakra (16 Solar Rays & Dashed Geometries) ── */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full text-[#D4AF37] pointer-events-none"
        animate={{ rotate: 360 }}
        transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
      >
        {/* Outer Fine Concentric Circles */}
        <circle
          cx="100"
          cy="100"
          r="95"
          fill="none"
          stroke="#F59E0B"
          strokeWidth="1.2"
          strokeOpacity="0.45"
          strokeDasharray="3 5"
        />
        <circle
          cx="100"
          cy="100"
          r="88"
          fill="none"
          stroke="#FCD34D"
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
        <circle
          cx="100"
          cy="100"
          r="76"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1"
          strokeOpacity="0.4"
          strokeDasharray="6 6"
        />

        {/* 16 Solar Rays */}
        {Array.from({ length: 16 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 22.5} 100 100)`}>
            <line
              x1="100"
              y1="5"
              x2="100"
              y2="15"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
            <circle cx="100" cy="3.5" r="1.5" fill="#FFFBEB" />
          </g>
        ))}
      </motion.svg>

      {/* ── Layer 3: Counter-rotating Ashta-Dala Padma (8-Petal Sacred Lotus) ── */}
      <motion.svg
        viewBox="0 0 200 200"
        className="absolute inset-0 w-full h-full pointer-events-none"
        animate={{ rotate: -360 }}
        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.path
            key={i}
            d="M 100 48 C 88 64 86 80 100 88 C 114 80 112 64 100 48 Z"
            fill="rgba(245, 158, 11, 0.08)"
            stroke="#F59E0B"
            strokeWidth="1.4"
            strokeOpacity="0.65"
            transform={`rotate(${i * 45} 100 100)`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.1 * i, ease: drawEase }}
          />
        ))}
      </motion.svg>

      {/* ── Layer 4: Central Sacred Vedic Swastika (卐) Tracing ── */}
      <svg
        viewBox="0 0 100 100"
        className="relative z-10 w-[58%] h-[58%] drop-shadow-[0_0_20px_rgba(245,158,11,0.95)]"
      >
        {/* Brahma Sutra (Vertical Line) */}
        <motion.line
          x1="50"
          y1="16"
          x2="50"
          y2="84"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: drawEase }}
        />
        <motion.line
          x1="50"
          y1="16"
          x2="50"
          y2="84"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, ease: drawEase }}
        />

        {/* Vishnu Sutra (Horizontal Line) */}
        <motion.line
          x1="16"
          y1="50"
          x2="84"
          y2="50"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: drawEase }}
        />
        <motion.line
          x1="16"
          y1="50"
          x2="84"
          y2="50"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.65, delay: 0.25, ease: drawEase }}
        />

        {/* Top-Right Pradakshina Arm */}
        <motion.line
          x1="50"
          y1="16"
          x2="80"
          y2="16"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.5, ease: drawEase }}
        />
        <motion.line
          x1="50"
          y1="16"
          x2="80"
          y2="16"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.5, ease: drawEase }}
        />

        {/* Bottom-Right Pradakshina Arm */}
        <motion.line
          x1="84"
          y1="50"
          x2="84"
          y2="80"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.65, ease: drawEase }}
        />
        <motion.line
          x1="84"
          y1="50"
          x2="84"
          y2="80"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.65, ease: drawEase }}
        />

        {/* Bottom-Left Pradakshina Arm */}
        <motion.line
          x1="50"
          y1="84"
          x2="20"
          y2="84"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.8, ease: drawEase }}
        />
        <motion.line
          x1="50"
          y1="84"
          x2="20"
          y2="84"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.8, ease: drawEase }}
        />

        {/* Top-Left Pradakshina Arm */}
        <motion.line
          x1="16"
          y1="50"
          x2="16"
          y2="20"
          stroke="#F59E0B"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.95, ease: drawEase }}
        />
        <motion.line
          x1="16"
          y1="50"
          x2="16"
          y2="20"
          stroke="#FFFDF0"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.95, ease: drawEase }}
        />

        {/* 4 Sacred Bindus (Dharma, Artha, Kama, Moksha) */}
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18, delay: 1.15 }}
          style={{ transformOrigin: '33px 33px' }}
        >
          <circle cx="33" cy="33" r="4.5" fill="#F59E0B" />
          <circle cx="33" cy="33" r="2.5" fill="#FFFDF0" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18, delay: 1.25 }}
          style={{ transformOrigin: '67px 33px' }}
        >
          <circle cx="67" cy="33" r="4.5" fill="#F59E0B" />
          <circle cx="67" cy="33" r="2.5" fill="#FFFDF0" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18, delay: 1.35 }}
          style={{ transformOrigin: '67px 67px' }}
        >
          <circle cx="67" cy="67" r="4.5" fill="#F59E0B" />
          <circle cx="67" cy="67" r="2.5" fill="#FFFDF0" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18, delay: 1.45 }}
          style={{ transformOrigin: '33px 67px' }}
        >
          <circle cx="33" cy="67" r="4.5" fill="#F59E0B" />
          <circle cx="33" cy="67" r="2.5" fill="#FFFDF0" />
        </motion.g>

        {/* Central Jyoti Bindu (Pulsing cosmic origin) */}
        <motion.circle
          cx="50"
          cy="50"
          r="3"
          fill="#FFFDF0"
          animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50px 50px' }}
        />
      </svg>
    </div>
  );
};

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleEnter = useCallback(() => {
    if (isExiting) return;
    try {
      templeAudio.playTempleBell();
    } catch {
      // Audio autoplay policy fallback
    }
    setIsExiting(true);
    setTimeout(() => {
      onFinished();
    }, 550);
  }, [isExiting, onFinished]);

  // Gentle 3.8s progress bar with automatic entrance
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
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-[#0A0102] text-[#FFFDF9] select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: drawEase }}
        >
          {/* Deep Sacred Temple Sanctum Ambient Radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(245,158,11,0.22) 0%, rgba(128,28,32,0.45) 45%, #070001 100%)',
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
              className="font-serif text-xs text-[#E8C56A] hover:text-white font-medium tracking-[0.2em] px-4 py-1.5 rounded-full border border-[#D4AF37]/40 hover:border-[#D4AF37] bg-[#6B1717]/40 hover:bg-[#6B1717]/70 backdrop-blur-md shadow-xs transition-all duration-300 active:scale-95 cursor-pointer uppercase"
              aria-label="Skip to main sanctuary"
            >
              Skip →
            </button>
          </header>

          {/* Central Sacred Presentation */}
          <main className="relative z-10 flex flex-col items-center text-center px-4 max-w-xl my-auto">
            {/* Animated Sacred Vedic Geometry Emblem */}
            <motion.div
              className="relative mb-5 sm:mb-6"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: drawEase }}
            >
              <SacredVedicEmblem size={210} />
            </motion.div>

            {/* Brand Title: Dharma Setu */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
            >
              <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFFDF9] via-[#FCE38A] to-[#D4AF37] drop-shadow-[0_2px_18px_rgba(212,175,55,0.45)]">
                Dharma Setu
              </h1>

              {/* Dignified Sanskrit Subtitle */}
              <div className="flex items-center justify-center gap-3 mt-2">
                <div className="w-8 sm:w-14 h-px bg-gradient-to-r from-transparent to-[#D4AF37]/70" />
                <span className="text-xs sm:text-sm font-serif tracking-[0.22em] text-[#E8C56A] uppercase font-semibold">
                  धर्म सेतु  •  Sanatana Digital Sanctuary
                </span>
                <div className="w-8 sm:w-14 h-px bg-gradient-to-l from-transparent to-[#D4AF37]/70" />
              </div>
            </motion.div>

            {/* Signature Slogan & Corrected Sanskrit Epigraph */}
            <motion.div
              className="mt-4 sm:mt-5 px-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              <p className="font-serif text-lg sm:text-2xl font-medium tracking-wide text-[#FFFDF9] leading-snug drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)]">
                “The distance between you and the Divine is now zero.”
              </p>
              <p className="mt-1.5 text-xs sm:text-sm font-serif italic text-[#E8C56A]/90 tracking-widest">
                तव च ईश्वरस्य च मध्ये दूरी शून्या जाता
              </p>
            </motion.div>

            {/* Interactive "Enter Sanctuary" Button */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.65 }}
              className="mt-6 sm:mt-7"
            >
              <button
                onClick={handleEnter}
                className="group relative inline-flex items-center gap-2.5 px-8 py-3 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F59E0B] to-[#D4AF37] text-[#3B0A0E] font-serif font-bold text-sm tracking-widest uppercase shadow-[0_0_25px_rgba(212,175,55,0.45)] hover:shadow-[0_0_35px_rgba(245,158,11,0.7)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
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
              <span>Gateway to Sacred India</span>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
