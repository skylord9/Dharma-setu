import React from 'react';
import { Icon } from './Icon';

interface CustomYatraCardProps {
    onPlanYatra: () => void;
}

export const CustomYatraCard = ({ onPlanYatra }: CustomYatraCardProps) => {
    return (
        <div 
            className="relative bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-3xl shadow-[0_8px_30px_rgba(140,109,53,0.08)] overflow-hidden p-8 text-[#3B0F0F] group transition-all duration-500"
        >
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-amber-500/10 transition-all duration-700" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-shrink-0 relative">
                    <div className="w-20 h-20 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                        <Icon name="compass" className="w-10 h-10 text-[#8C6D35] group-hover:rotate-45 transition-transform duration-700" />
                    </div>
                </div>
                <div className="flex-grow text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#8C6D35] text-[10px] font-bold tracking-widest uppercase mb-2 border border-amber-300/50 shadow-xs">
                        <Icon name="sparkles" className="w-3 h-3 text-amber-600" />
                        <span>Custom Pilgrimage Engine</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-cormorant font-bold mb-2 text-[#3B0F0F]">Plan Your Divine Journey</h2>
                    <p className="text-[#6D4C41] max-w-2xl text-sm leading-relaxed">Select multiple temples, customize your transport and stay, and create a personalized pilgrimage for you and your family.</p>
                </div>
                <div className="flex-shrink-0">
                    <button
                        onClick={onPlanYatra}
                        className="bg-[#6B1717] hover:bg-[#801C1C] text-white py-3.5 px-8 text-xs font-serif font-bold uppercase tracking-widest rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer flex items-center gap-2"
                    >
                        <span>Start Planning</span>
                        <span>&rarr;</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
