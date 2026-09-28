import React from 'react';
import type { I18nContent } from '../types';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { PLACEHOLDER_IMAGE_URL } from '../constants';

interface FeaturedYatraProps {
    t: I18nContent;
    onExplore: () => void;
}

const FEATURED_YATRA_IMAGE = "https://upload.wikimedia.org/wikipedia/commons/d/d6/Amarnath_cave_as_seen_from_the_valley.jpg";

export const FeaturedYatra = ({ t, onExplore }: FeaturedYatraProps) => {
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(FEATURED_YATRA_IMAGE, PLACEHOLDER_IMAGE_URL);

    return (
        <div className="relative rounded-[2.5rem] shadow-xl overflow-hidden my-14 border border-[#E8DFC9] hover:border-[#D4AF37]/60 transition-all">
            <img 
                src={imgSrc} 
                alt="Amarnath Yatra" 
                loading="lazy"
                onLoad={onLoad}
                onError={onError}
                className={`absolute inset-0 w-full h-full object-cover opacity-55 transition-all duration-500 ${status === 'loaded' ? 'animate-kenburns' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#320B0F] via-[#320B0F]/85 to-transparent"></div>
            <div className="relative z-10 p-8 md:p-16 text-center text-[#FFF8E7] flex flex-col items-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5ED]/20 text-amber-200 text-[10px] font-bold tracking-widest uppercase mb-4 border border-amber-300/30 backdrop-blur-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    <span>Pilgrimage of the Month</span>
                </div>
                <h3 className="text-3xl md:text-5xl font-cormorant font-bold text-[#FFF8E7] mb-4 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    {t.pilgrimageOfMonthTitle}
                </h3>
                <p className="max-w-3xl text-base md:text-lg text-[#F5ECE0] mb-8 font-light leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                    {t.pilgrimageOfMonthDesc}
                </p>
                <button 
                    onClick={onExplore}
                    className="bg-[#FAF5ED] text-[#6B1717] hover:bg-white hover:shadow-xl py-3.5 px-10 text-xs font-serif font-bold uppercase tracking-widest rounded-full shadow-md transition-all active:scale-95 cursor-pointer animate-fade-in-up"
                    style={{ animationDelay: '0.6s' }}
                >
                    {t.pilgrimageOfMonthCta}
                </button>
            </div>
        </div>
    );
};
