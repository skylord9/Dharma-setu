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
    <div className="w-full min-h-screen bg-[#FAF5ED] text-[#3B0F0F]">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#2D0B0E] via-[#3B0F0F] to-[#2D0B0E] border-b border-[#D4AF37]/30 py-8 px-4 text-center relative overflow-hidden shadow-md">
        <div className="absolute inset-0 bg-repeat opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asanoha.png')]" />
        
        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#FFFDF9] text-xs font-serif font-bold uppercase tracking-wider mb-3">
            <span>🪷</span> Sacred Mantra Sadhana & Learning
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-[#FFFDF9] drop-shadow-sm flex items-center justify-center gap-3">
            <span>Divya Jaap Arena</span>
            <span className="text-2xl text-[#D4AF37]">ॐ</span>
          </h1>
          <p className="mt-2 text-[#E8DFC9] text-xs sm:text-sm font-serif max-w-xl mx-auto">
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
