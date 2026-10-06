import React from 'react';
import { Icon } from './Icon';

interface DharmaLoaderProps {
  text?: string;
  subtext?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fullScreen?: boolean;
}

export const DharmaLoader: React.FC<DharmaLoaderProps> = ({
  text = 'Connecting to the Divine...',
  subtext = 'धर्मो रक्षति रक्षितः',
  size = 'md',
  className = '',
  fullScreen = false,
}) => {
  const sizeMap = {
    sm: {
      outer: 'w-12 h-12',
      ring: 'border-[1.5px]',
      icon: 'w-5 h-5',
      text: 'text-xs',
      subtext: 'text-[10px]',
    },
    md: {
      outer: 'w-20 h-20',
      ring: 'border-2',
      icon: 'w-8 h-8',
      text: 'text-sm',
      subtext: 'text-xs',
    },
    lg: {
      outer: 'w-28 h-28',
      ring: 'border-2',
      icon: 'w-12 h-12',
      text: 'text-base',
      subtext: 'text-sm',
    },
  }[size];

  const content = (
    <div className={`flex flex-col items-center justify-center select-none py-8 px-4 ${className}`}>
      {/* ── Sacred Dual-Ring Mandala with Glowing Diya/Lotus ── */}
      <div className={`relative flex items-center justify-center ${sizeMap.outer} mb-4`}>
        {/* Soft Golden Ambient Aura */}
        <div className="absolute inset-0 rounded-full bg-amber-500/15 blur-xl sacred-aura-pulse" />

        {/* Outer Sacred Ring (Tranquil, slow 16s majestic rotation - NOT frantic 1s spinning) */}
        <div
          className={`absolute inset-0 rounded-full ${sizeMap.ring} border-dashed border-amber-400/40 animate-mandala-slow`}
        />

        {/* Inner Counter-Rotating Orbit Ring */}
        <div
          className={`absolute inset-1.5 sm:inset-2 rounded-full border border-dotted border-amber-500/30 animate-mandala-reverse`}
        />

        {/* Center Sacred Emblem (Gently breathing with radiant divine warmth) */}
        <div className="relative z-10 flex items-center justify-center p-2.5 rounded-full bg-gradient-to-b from-amber-500/20 via-amber-600/10 to-transparent border border-amber-400/40 backdrop-blur-md shadow-[0_0_20px_rgba(212,175,55,0.25)] sacred-emblem-breathe">
          <Icon name="lotus" className={`${sizeMap.icon} text-amber-500 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]`} />
        </div>
      </div>

      {/* ── Sacred Typography with Shimmering Gold Text ── */}
      {text && (
        <p className={`font-serif font-semibold text-[#3B0F0F] tracking-wider text-center ${sizeMap.text}`}>
          {text}
        </p>
      )}

      {subtext && (
        <span className={`font-serif italic text-[#8B2500]/75 mt-1 tracking-widest text-center ${sizeMap.subtext}`}>
          {subtext}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF6F0]/90 backdrop-blur-md">
        {content}
      </div>
    );
  }

  return content;
};

export default DharmaLoader;
