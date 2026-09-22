import React from 'react';
import { ChantingZone as BaseChantingZone } from './SlokaWidget';
import { I18nContent } from '../types';

interface ChantingZoneProps {
  t: I18nContent;
}

/**
 * Divya Jaap — Gamified Sacred Chanting Arena
 * A dedicated, standalone sanctuary feature for all ages (Kids & Adults).
 */
export const ChantingZone: React.FC<ChantingZoneProps> = ({ t }) => {
  return (
    <div className="w-full min-h-screen bg-[#08090f] text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-amber-950 border-b border-amber-500/20 py-8 px-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-repeat opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asanoha.png')]" />
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase tracking-widest mb-3">
            <span>🪷</span> Sacred Mantra Sadhana & Learning
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 drop-shadow-md">
            Divya Jaap Arena
          </h1>
          <p className="mt-2 text-stone-400 text-xs sm:text-sm font-medium max-w-xl mx-auto">
            Gamified sacred chanting for kids and adults. Master ancient mantras, track 108 Japa Malas, build daily streaks, and earn Punya XP.
          </p>
        </div>
      </div>

      {/* Main Base Chanting Feature */}
      <div className="p-2 sm:p-4 md:p-6">
        <BaseChantingZone t={t} />
      </div>
    </div>
  );
};

export default ChantingZone;
