import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';
import { Icon } from './Icon';
import { DeepamIcon, GopuramIcon } from './icons/HeritageIcons';
import type { Sloka, Temple, Language } from '../types';
import { useTTS } from '../hooks/useTTS';

interface DailySacredMomentProps {
  sloka: Sloka | null;
  featuredTemple: Temple | null;
  language: Language;
  onBeginPractice: () => void;
  onTempleClick: (temple: Temple) => void;
}

const luxuryEase = [0.16, 1, 0.3, 1] as const;

/**
 * DailySacredMoment — Redesigned with crystal-clear Temple Sanctuary background,
 * high-contrast golden typography, interactive audio visualizer, and devotional layout.
 */
export const DailySacredMoment = ({
  sloka,
  featuredTemple,
  language,
  onBeginPractice,
  onTempleClick,
}: DailySacredMomentProps) => {
  const [showMeaning, setShowMeaning] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<'morning' | 'afternoon' | 'evening' | 'night'>('morning');
  const [hasEntered, setHasEntered] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const { speak, stop, isSupported, isSpeaking } = useTTS();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '15%']);
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  useEffect(() => {
    const timer = setTimeout(() => setHasEntered(true), 80);
    return () => clearTimeout(timer);
  }, []);

  const handleListen = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isSupported || !sloka) return;
      if (isSpeaking) {
        stop();
        return;
      }
      speak(sloka.text, {
        lang: 'hi-IN',
        rate: 0.8,
        onEnd: () => speak(sloka.meaning, { lang: 'en-US', rate: 0.9 }),
      });
    },
    [isSupported, isSpeaking, speak, stop, sloka]
  );

  useEffect(() => {
    const h = new Date().getHours();
    if (h >= 4 && h < 12) setTimeOfDay('morning');
    else if (h >= 12 && h < 16) setTimeOfDay('afternoon');
    else if (h >= 16 && h < 20) setTimeOfDay('evening');
    else setTimeOfDay('night');
  }, []);

  const greetings: Record<string, Record<string, string>> = {
    morning: { en: 'Good Morning', hi: 'शुभ प्रभात', te: 'శుభోదయం' },
    afternoon: { en: 'Good Afternoon', hi: 'शुभ अपराह्न', te: 'శుభ మధ్యాహ్నం' },
    evening: { en: 'Good Evening', hi: 'शुभ संध्या', te: 'శుభ సాయంత్రం' },
    night: { en: 'Namaste', hi: 'नमस्ते', te: 'నమస్తే' },
  };

  const practiceLabels: Record<string, string> = {
    en: 'Begin Morning Practice',
    hi: 'प्रातः साधना शुरू करें',
    te: 'ప్రాతః సాధన ప్రారంభించండి',
  };

  const greeting = greetings[timeOfDay]?.[language] ?? greetings[timeOfDay]?.en ?? 'Namaste';
  const practiceLabel = practiceLabels[language] ?? practiceLabels.en;

  return (
    <motion.section
      ref={sectionRef}
      className="sacred-moment-hero relative overflow-hidden text-white bg-[#0c0906]"
      style={{
        minHeight: '58vh',
      }}
    >
      {/* ── Layer 1: High-Definition Temple Background Image ── */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center pointer-events-none opacity-50 scale-105"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1582510003544-4d00b7f74220?q=80&w=1920&auto=format&fit=crop')",
          y: bgY,
        }}
      />

      {/* ── Layer 2: Gradient Vignette Mask for Text Contrast ── */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(12,9,6,0.85) 0%, rgba(12,9,6,0.55) 45%, rgba(12,9,6,0.95) 100%), ' +
            'radial-gradient(circle at 50% 30%, rgba(245,158,11,0.2) 0%, transparent 70%)',
        }}
      />

      {/* ── Layer 3: Sacred Geometry Ring Accents ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <motion.div
          className="w-[480px] h-[480px] rounded-full border border-amber-500/20"
          animate={{ rotate: 360 }}
          transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="w-[620px] h-[620px] rounded-full border border-dashed border-amber-400/15"
          animate={{ rotate: -360 }}
          transition={{ duration: 70, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      {/* ── Main Sanctuary Content ── */}
      <motion.div
        className="relative z-10 max-w-3xl mx-auto px-4 py-12 md:py-16 flex flex-col items-center"
        style={{ y: contentY, opacity }}
      >
        {/* Sacred Om Seal with Radiant Ambient Glow */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: luxuryEase }}
          className="relative flex items-center justify-center w-16 h-16 rounded-2xl mb-5 cursor-pointer bg-gradient-to-br from-amber-500/25 via-orange-600/35 to-amber-900/50 border border-amber-400/50 shadow-[0_0_35px_rgba(245,158,11,0.4)] backdrop-blur-md group"
          whileHover={{ scale: 1.08, rotate: 3 }}
        >
          {/* Pulsing Aura */}
          <motion.div
            className="absolute inset-0 rounded-2xl bg-amber-400/20 blur-md"
            animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span className="text-3xl font-bold font-serif text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-200 to-amber-400 drop-shadow-[0_0_12px_rgba(245,158,11,0.6)] relative z-10">
            ॐ
          </span>
        </motion.div>

        {/* Date & Greeting */}
        <div className="mb-6 text-center w-full">
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-amber-400/90">
            {new Date().toLocaleDateString(
              language === 'hi' ? 'hi-IN' : language === 'te' ? 'te-IN' : 'en-IN',
              { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
            )}
          </p>
          <h2 className="text-3xl md:text-5xl font-serif font-bold mt-1 text-transparent bg-clip-text bg-gradient-to-r from-stone-100 via-amber-100 to-amber-300 drop-shadow-md">
            {greeting}
          </h2>
          <div className="mx-auto mt-2 h-0.5 w-24 bg-gradient-to-r from-transparent via-amber-500/70 to-transparent rounded-full" />
        </div>

        {/* Daily Sloka Card */}
        {sloka && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: hasEntered ? 1 : 0, y: hasEntered ? 0 : 15 }}
            transition={{ duration: 0.6, ease: luxuryEase, delay: 0.2 }}
            className="mb-6 w-full"
          >
            <div
              className="p-6 md:p-8 rounded-3xl bg-black/60 border border-amber-500/35 backdrop-blur-2xl shadow-[0_10px_40px_rgba(0,0,0,0.6)] relative cursor-pointer group hover:border-amber-500/70 transition-all duration-400"
              onClick={() => setShowMeaning(!showMeaning)}
            >
              {/* Audio Listen Button with Visualizer Wave when speaking */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                {isSpeaking && (
                  <div className="flex items-center gap-1 h-4 px-2 py-1 rounded-full bg-amber-500/20 border border-amber-400/40">
                    {[1, 2, 3, 4].map(bar => (
                      <motion.div
                        key={bar}
                        className="w-1 bg-amber-400 rounded-full"
                        animate={{ height: ['4px', '14px', '6px', '16px', '4px'] }}
                        transition={{ duration: 0.8, repeat: Infinity, delay: bar * 0.15, ease: 'easeInOut' }}
                      />
                    ))}
                  </div>
                )}
                <button
                  onClick={handleListen}
                  className={`p-2.5 rounded-full border transition-all duration-300 ${
                    isSpeaking
                      ? 'bg-amber-500 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.5)] scale-110'
                      : 'bg-white/10 border-white/20 text-stone-300 hover:text-amber-300 hover:bg-white/20'
                  }`}
                  title="Listen to Sloka"
                >
                  <Icon name={isSpeaking ? 'volume-off' : 'volume-on'} className="w-4 h-4" />
                </button>
              </div>

              {/* Sanskrit Sloka Text */}
              <p className="text-xl md:text-2xl font-serif font-bold text-amber-200 text-center leading-relaxed pr-8 drop-shadow-sm">
                {sloka.text}
              </p>

              {/* Transliteration */}
              <p className="text-sm mt-3 text-center italic text-stone-300/90 font-serif">
                {sloka.translation}
              </p>

              {/* Meaning Disclosure */}
              <AnimatePresence>
                {showMeaning && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: luxuryEase }}
                    className="mt-4 pt-4 border-t border-amber-500/25 text-center overflow-hidden"
                  >
                    <p className="text-sm leading-relaxed text-stone-200">
                      {sloka.meaning}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {!showMeaning && (
                <p className="text-[10px] uppercase tracking-widest text-center mt-4 text-amber-400/70 font-semibold">
                  Tap to reveal meaning
                </p>
              )}
            </div>
          </motion.div>
        )}

        {/* Featured Temple Highlight (Sri Mandir Style) */}
        {featuredTemple && (
          <div
            onClick={() => onTempleClick(featuredTemple)}
            className="w-full mb-6 cursor-pointer group"
          >
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-950/50 border border-amber-500/35 hover:border-amber-500/70 backdrop-blur-md transition-all duration-300 shadow-md group-hover:-translate-y-0.5 group-hover:shadow-[0_8px_25px_rgba(245,158,11,0.2)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/25 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <GopuramIcon size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-200 font-serif">{featuredTemple.name}</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/35">Live Darshan</span>
                  </div>
                  <p className="text-[11px] text-stone-400">{featuredTemple.location}</p>
                </div>
              </div>
              <div className="text-xs font-semibold text-amber-400 flex items-center gap-1 group-hover:translate-x-1.5 transition-transform">
                <span>View</span>
                <Icon name="chevron-right" className="w-4 h-4" />
              </div>
            </div>
          </div>
        )}

        {/* Begin Sadhana CTA Button */}
        <motion.button
          onClick={onBeginPractice}
          className="w-full sm:w-auto px-9 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-bold text-sm shadow-[0_0_35px_rgba(245,158,11,0.5)] flex items-center justify-center gap-2.5 transition-all duration-300 active:scale-95 cursor-pointer relative overflow-hidden group"
          whileHover={{ scale: 1.03, y: -2 }}
          whileTap={{ scale: 0.96 }}
        >
          {/* Button Shimmer */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
          <DeepamIcon size={18} className="text-stone-950" />
          <span className="relative z-10">{practiceLabel}</span>
        </motion.button>
      </motion.div>
    </motion.section>
  );
};
