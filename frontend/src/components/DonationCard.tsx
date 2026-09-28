
import React from 'react';
import type { I18nContent } from '../types';
import { Icon } from './Icon';

interface DonationCardProps {
    t: I18nContent;
    onDonate: () => void;
}

export const DonationCard = ({ t, onDonate }: DonationCardProps) => {
    return (
        <div 
            className="bg-gradient-to-br from-[#3E1216] to-[#25080A] text-[#FFF8E7] rounded-[2.5rem] border border-[#D4AF37]/40 shadow-xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden"
        >
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <div className="flex-shrink-0 w-24 h-24 rounded-2xl bg-amber-500/10 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-sm">
                <Icon name="heart-hand" className="w-14 h-14 text-amber-300" />
            </div>
            <div className="text-center md:text-left flex-grow">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-[10px] font-bold tracking-widest uppercase mb-3 border border-amber-300/30">
                    <span>Sacred Giving & Annadanam</span>
                </div>
                <h3 className="text-3xl md:text-4xl font-cormorant font-bold mb-3 text-amber-100">{t.sevaTitle}</h3>
                <p className="text-[#E8DFC9] max-w-2xl text-sm md:text-base font-light leading-relaxed mb-6">{t.sevaDesc}</p>
                <button 
                    onClick={onDonate}
                    className="bg-[#FAF5ED] text-[#6B1717] hover:bg-white font-serif font-bold py-3.5 px-10 rounded-full shadow-md hover:shadow-xl transition-all active:scale-95 cursor-pointer text-xs uppercase tracking-widest"
                >
                    {t.donateNow}
                </button>
            </div>
        </div>
    );
};
