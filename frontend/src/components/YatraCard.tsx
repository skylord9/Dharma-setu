
import React, { useMemo } from 'react';
import type { Yatra, I18nContent } from '../types';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';

interface YatraCardProps {
    yatra: Yatra;
    t: I18nContent;
    onViewItinerary: () => void;
    onViewImage: () => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
}

export const YatraCard = React.memo(({ yatra, t, onViewItinerary, onViewImage, isAdmin, onEdit, onDelete }: YatraCardProps) => {
    const fallbackImg = getItemFallbackImage(yatra.name, 'yatra');
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(yatra.imageUrl, fallbackImg, yatra.name, 'yatra');

    const startingPrice = useMemo(() => {
        if (!yatra.tiers || yatra.tiers.length === 0) return null;
        return Math.min(...yatra.tiers.map(tier => tier.cost));
    }, [yatra.tiers]);

    const handleCardClick = () => onViewItinerary();

    const handleImageClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onViewImage();
    };

    const handleItineraryClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onViewItinerary();
    };

    const handleEdit = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onEdit?.();
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onDelete?.();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleCardClick();
        }
    };

    return (
        <div
            onClick={handleCardClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`View itinerary for ${yatra.name}`}
            className="group relative flex flex-col cursor-pointer h-full overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717] transition-all duration-300 hover:-translate-y-1.5"
        >
            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-20">
                    <button onClick={handleEdit} className="bg-[#6B1717]/90 backdrop-blur-md text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-sm" aria-label={`Edit ${yatra.name}`}>
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button onClick={handleDelete} className="bg-red-600/90 backdrop-blur-md text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-sm" aria-label={`Delete ${yatra.name}`}>
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Image section */}
            <div className="relative overflow-hidden h-52 bg-[#2D0B0E] flex-shrink-0">
                {status === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="lotus" className="w-8 h-8 text-[#D4AF37] animate-pulse" />
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={yatra.name}
                    onLoad={onLoad}
                    onError={onError}
                    onClick={handleImageClick}
                    className={`w-full h-full object-cover transform group-hover:scale-105 transition-all duration-700 ease-out cursor-pointer ${status === 'loading' ? 'opacity-0' : 'opacity-100'}`}
                    referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E]/90 via-[#2D0B0E]/20 to-transparent pointer-events-none" />
                {/* Name overlay at bottom of image */}
                <div className="absolute bottom-4 left-4 right-4 text-[#FFFDF9] pointer-events-none">
                    <h3 className="text-xl font-serif font-bold leading-tight drop-shadow-md text-[#FFFDF9]">{yatra.name}</h3>
                </div>
            </div>

            {/* Card body */}
            <div className="p-5 flex flex-col flex-grow relative z-20 bg-[#FFFDF9]">
                <p className="text-[#5D4037] text-xs mb-4 flex-grow line-clamp-2 leading-relaxed mt-1">{yatra.description}</p>

                <div className="flex items-center text-[10px] mb-4 gap-2 border-b border-[#E8DFC9] pb-3.5">
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider bg-[#FAF5ED] text-[#8B2500] px-2.5 py-1 rounded-md border border-[#D4AF37]/30">
                        <Icon name="clock" className="w-3 h-3 text-[#6B1717]" />
                        <span>{yatra.durationDays ?? 'N/A'} Days</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider bg-[#FAF5ED] text-[#5D4037] px-2.5 py-1 rounded-md border border-[#E8DFC9]">
                        <Icon name="users" className="w-3 h-3 text-[#6B1717]" />
                        <span>Up to {yatra.groupSize ?? 'N/A'}</span>
                    </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-4">
                    <div>
                        {startingPrice !== null ? (
                            <>
                                <p className="text-[9px] text-[#7D5A50] uppercase tracking-widest font-bold mb-0.5">Starts from</p>
                                <p className="text-2xl font-serif font-bold text-[#3B0F0F] flex items-center gap-0.5">
                                    <span className="text-[#6B1717] text-lg font-semibold">₹</span>{startingPrice.toLocaleString('en-IN')}
                                </p>
                            </>
                        ) : (
                            <p className="text-sm font-bold text-[#3B0F0F] border-b border-[#D4AF37]/40 inline-block pb-0.5">Check Details</p>
                        )}
                    </div>
                    <button
                        onClick={handleItineraryClick}
                        className="btn-primary py-2.5 px-5 text-[10px] uppercase tracking-widest rounded-full"
                    >
                        {t.viewItinerary}
                    </button>
                </div>
            </div>
        </div>
    );
});
