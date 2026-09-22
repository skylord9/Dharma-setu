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
      <div className="relative flex items-center justify-center mb-4">
        {/* Pulsing ring */}
        <div
          className="absolute w-16 h-16 rounded-full animate-ping opacity-25"
          style={{ background: deity.accent }}
        />
        {/* Deepam Flame Icon */}
        <div className="relative z-10 text-amber-600 animate-pulse">
          <DeepamIcon size={48} />
        </div>
      </div>

      <p className="text-sm font-serif font-semibold text-stone-700 tracking-wide">
        Loading sacred wisdom...
      </p>

      <span className="text-xs font-serif italic text-stone-500 mt-1">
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
