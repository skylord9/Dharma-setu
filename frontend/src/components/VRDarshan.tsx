import React from 'react';
import type { I18nContent } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { Icon } from './Icon';

interface VRDarshanProps {
    t: I18nContent;
    onClick: () => void;
}

export const VRDarshan = ({ t, onClick }: VRDarshanProps) => {
    const { imgSrc, onError: handleImageError } = useImageWithFallback("https://images.unsplash.com/photo-1600375685412-be99753c1b69?w=1200&auto=format&fit=crop&q=80", PLACEHOLDER_IMAGE_URL);

    return (
        <div className="relative bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(140,109,53,0.08)] group transition-all duration-500 h-full flex flex-col justify-between">
            {/* Warm ambient glow */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 rounded-full blur-[60px] pointer-events-none group-hover:bg-amber-500/10 transition-all duration-700" />
            
            <div className="p-8 relative z-10 flex flex-col h-full justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1.5 bg-amber-50 text-[#8C6D35] text-[10px] font-bold uppercase px-3 py-1 rounded-full border border-amber-300/50 shadow-xs">
                            <Icon name="om" className="w-3 h-3 text-amber-600" />
                            <span>360° Divine Immersion</span>
                        </div>
                    </div>
                    
                    <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-3 text-[#3B0F0F]">{t.vrDarshanTitle || "Virtual Reality Darshan"}</h3>
                    <p className="text-[#6D4C41] mb-6 text-sm font-light leading-relaxed">{t.vrDarshanDesc}</p>
                </div>

                <div className="space-y-4">
                    <div className="aspect-video w-full rounded-2xl overflow-hidden border border-amber-200/60 shadow-md relative group/img">
                        <img src={imgSrc} alt="360 Darshan Preview" loading="lazy" onError={handleImageError} className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-700" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                        <span className="absolute bottom-2 right-2 bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/20">360° VR View</span>
                    </div>

                    <button 
                        onClick={onClick} 
                        className="bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold py-3 px-8 rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
                    >
                        <Icon name="camera" className="w-4 h-4 text-amber-300"/>
                        <span>{t.experienceNow}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};
