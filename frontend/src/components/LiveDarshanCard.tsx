
import React from 'react';
import { Icon } from './Icon';

interface LiveDarshanCardProps {
    title: string;
    description: string;
    buttonText: string;
    onClick: () => void;
}

export const LiveDarshanCard = ({ title, description, buttonText, onClick }: LiveDarshanCardProps) => {
    return (
        <div className="relative bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(140,109,53,0.08)] group transition-all duration-500 h-full flex flex-col justify-between">
            {/* Warm ambient glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/10 transition-all duration-700" />
            
            <div className="p-8 relative z-10 flex flex-col h-full justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1.5 bg-rose-50 text-rose-700 text-[10px] font-bold uppercase px-3 py-1 rounded-full border border-rose-200">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                            </span>
                            <span>Live Aarti & Darshan</span>
                        </div>
                    </div>
                    
                    <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-3 text-[#3B0F0F]">{title}</h3>
                    <p className="text-[#6D4C41] mb-6 text-sm font-light leading-relaxed">{description}</p>
                </div>

                <div>
                    <button 
                        onClick={onClick}
                        className="bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
                    >
                        <Icon name="camera" className="w-4 h-4 text-amber-300"/>
                        <span>{buttonText}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
