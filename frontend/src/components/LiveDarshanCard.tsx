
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
        <div className="relative bg-[#0a0a0a]/90 backdrop-blur-xl rounded-3xl overflow-hidden border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.5)] group hover:shadow-[0_12px_40px_rgba(245,158,11,0.15)] transition-all duration-500">
            {/* Warm ambient glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/20 transition-all duration-700" />
            
            <div className="p-8 relative z-10">
                <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center gap-1.5 bg-red-500/10 text-red-500 text-[10px] font-bold uppercase px-3 py-1.5 rounded-full border border-red-500/20">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                        <span>Live</span>
                    </div>
                </div>
                
                <h3 className="text-2xl font-serif font-bold mb-2 text-white">{title}</h3>
                <p className="text-stone-400 mb-6 text-sm font-light">{description}</p>
                <button 
                    onClick={onClick}
                    className="bg-white/5 border border-white/10 hover:border-amber-500/50 text-white font-semibold py-2.5 px-6 rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2 text-sm group-hover:text-amber-400"
                >
                    <Icon name="camera" className="w-4 h-4"/>
                    <span>{buttonText}</span>
                </button>
            </div>
        </div>
    );
}
