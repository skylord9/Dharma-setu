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
        <div className="relative rounded-3xl shadow-2xl overflow-hidden my-16 border border-amber-500/40 holo-border">
            <img 
                src={imgSrc} 
                alt="Amarnath Yatra" 
                loading="lazy"
                onLoad={onLoad}
                onError={onError}
                className={`absolute inset-0 w-full h-full object-cover opacity-40 transition-all duration-500 ${status === 'loaded' ? 'animate-kenburns' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080810] via-[#080810]/70 to-transparent"></div>
            <div className="relative z-10 p-8 md:p-16 text-center text-white flex flex-col items-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold tracking-widest uppercase mb-4 border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                    <span>Pilgrimage of the Month</span>
                </div>
                <h3 className="text-3xl md:text-5xl font-bold text-white mb-4 animate-fade-in-up" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif", animationDelay: '0.2s' }}>
                    {t.pilgrimageOfMonthTitle}
                </h3>
                <p className="max-w-3xl text-base md:text-lg text-stone-300 mb-8 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
                    {t.pilgrimageOfMonthDesc}
                </p>
                <button 
                    onClick={onExplore}
                    className="btn-primary py-3.5 px-10 text-xs uppercase tracking-widest font-bold shadow-[0_0_25px_rgba(245,158,11,0.4)] animate-fade-in-up"
                    style={{ animationDelay: '0.6s' }}
                >
                    {t.pilgrimageOfMonthCta}
                </button>
            </div>
        </div>
    );
};
