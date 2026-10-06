import React from 'react';
import { DeepamIcon } from './icons/HeritageIcons';
import { DEITY_THEMES, STORAGE_KEY } from '../data/deityData';

export { DEITY_THEMES, DEITY_FACTS, STORAGE_KEY } from '../data/deityData';

export const SubscreenLoader: React.FC = () => {
  const savedIdx = localStorage.getItem(STORAGE_KEY);
  const idx = savedIdx !== null ? parseInt(savedIdx, 10) : 0;
  const deity = DEITY_THEMES[idx >= 0 && idx < DEITY_THEMES.length ? idx : 0];

  return (
    <div
      className="w-full flex-1 flex flex-col justify-center items-center py-16 px-4 select-none min-h-[50vh]"
      style={{ background: deity.background }}
    >
      <div className="relative flex items-center justify-center w-24 h-24 mb-4">
        {/* Soft Golden Ambient Aura */}
        <div
          className="absolute inset-0 rounded-full blur-xl sacred-aura-pulse opacity-40"
          style={{ background: deity.accent }}
        />

        {/* Outer Sacred Ring (Tranquil, slow 16s majestic rotation) */}
        <div
          className="absolute inset-0 rounded-full border-2 border-dashed opacity-40 animate-mandala-slow"
          style={{ borderColor: deity.accent }}
        />

        {/* Inner Counter-Rotating Orbit Ring */}
        <div
          className="absolute inset-2.5 rounded-full border border-dotted opacity-30 animate-mandala-reverse"
          style={{ borderColor: deity.accent }}
        />

        {/* Deepam Flame Icon with gentle sacred breathing warmth */}
        <div className="relative z-10 text-amber-600 sacred-emblem-breathe p-3 rounded-full bg-white/40 backdrop-blur-sm border border-amber-300/40 shadow-sm">
          <DeepamIcon size={40} />
        </div>
      </div>

      <p className="text-sm font-serif font-semibold text-stone-800 tracking-wider">
        Connecting to the Sacred...
      </p>

      <span className="text-xs font-serif italic text-stone-600 mt-1 tracking-widest">
        {deity.devanagari} • {deity.name}
      </span>
    </div>
  );
};

export const IshtaDevataModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full text-center shadow-xl">
        <h3 className="text-xl font-serif font-bold text-stone-800 mb-4">Select Ishta Devata</h3>
        <p className="text-stone-600 text-sm mb-6">Choose your preferred deity for customized daily slokas and themes.</p>
        <div className="grid grid-cols-3 gap-3 max-h-60 overflow-y-auto mb-6 p-1">
          {DEITY_THEMES.slice(0, 9).map((d, i) => (
            <button
              key={d.name}
              onClick={() => {
                localStorage.setItem(STORAGE_KEY, i.toString());
                onClose();
              }}
              className="p-3 rounded-xl border border-stone-200 hover:border-amber-500 hover:bg-amber-50/50 transition-all text-center"
            >
              <div className="text-2xl mb-1">{d.emoji}</div>
              <div className="text-xs font-medium text-stone-800">{d.name}</div>
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="w-full py-2.5 bg-stone-100 text-stone-700 font-medium rounded-xl hover:bg-stone-200 transition-colors text-sm"
        >
          Close
        </button>
      </div>
    </div>
  );
};
