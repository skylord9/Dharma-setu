import React from 'react';
import { Icon } from './Icon';

interface CustomYatraCardProps {
    onPlanYatra: () => void;
}

export const CustomYatraCard = ({ onPlanYatra }: CustomYatraCardProps) => {
    return (
        <div 
            className="relative neo-glass rounded-3xl shadow-2xl overflow-hidden p-8 text-white group border border-white/[0.08] hover:border-amber-500/40 transition-all duration-500"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-violet-600/10 pointer-events-none" />
            <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none group-hover:bg-primary/20 transition-all duration-700" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex-shrink-0 relative">
                    <div className="w-20 h-20 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-[0_0_25px_rgba(245,158,11,0.2)] group-hover:scale-105 transition-transform">
                        <Icon name="compass" className="w-12 h-12 text-amber-400 group-hover:rotate-45 transition-transform duration-700" />
                    </div>
                </div>
                <div className="flex-grow text-center md:text-left">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold tracking-widest uppercase mb-2 border border-amber-500/20">
                        <Icon name="sparkles" className="w-3 h-3" />
                        <span>Custom Pilgrimage Engine</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-bold mb-2 text-white" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>Plan Your Divine Journey</h2>
                    <p className="text-stone-400 max-w-2xl text-sm leading-relaxed">Select multiple temples, customize your transport and stay, and create a personalized pilgrimage for you and your family.</p>
                </div>
                <div className="flex-shrink-0">
                    <button
                        onClick={onPlanYatra}
                        className="btn-primary py-3.5 px-8 text-xs uppercase tracking-widest font-bold"
                    >
                        Start Planning &rarr;
                    </button>
                </div>
            </div>
        </div>
    );
};
