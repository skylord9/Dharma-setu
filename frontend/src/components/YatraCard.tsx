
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
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(yatra.imageUrl, fallbackImg);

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
            className="group relative flex flex-col cursor-pointer h-full card-spiritual overflow-hidden focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/50 transition-all duration-500 hover:-translate-y-2 border border-transparent hover:border-primary/30"
        >
            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-20">
                    <button onClick={handleEdit} className="bg-primary/80 backdrop-blur-md text-white p-2 rounded-full hover:bg-primary transition-colors shadow-sm" aria-label={`Edit ${yatra.name}`}>
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button onClick={handleDelete} className="bg-red-500/80 backdrop-blur-md text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-sm" aria-label={`Delete ${yatra.name}`}>
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Image section */}
            <div className="relative overflow-hidden h-52 bg-stone-900 flex-shrink-0">
                {status === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="lotus" className="w-8 h-8 text-primary/40 animate-pulse" />
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={yatra.name}
                    onLoad={onLoad}
                    onError={onError}
                    onClick={handleImageClick}
                    className={`w-full h-full object-cover transform group-hover:scale-110 group-hover:-rotate-1 transition-all duration-700 ease-out cursor-pointer ${status === 'loading' ? 'opacity-0' : 'opacity-100'}`}
                    referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/30 to-transparent pointer-events-none" />
                {/* Name overlay at bottom of image */}
                <div className="absolute bottom-5 left-5 right-5 text-white pointer-events-none">
                    <h3 className="text-xl font-serif font-bold leading-tight drop-shadow-md">{yatra.name}</h3>
                </div>
            </div>

            {/* Card body */}
            <div className="p-6 flex flex-col flex-grow relative z-20 bg-white/[0.04] backdrop-blur-md">
                <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                <p className="text-stone-400 text-sm mb-5 flex-grow line-clamp-2 leading-relaxed mt-1">{yatra.description}</p>

                <div className="flex items-center text-[11px] text-stone-400 mb-5 gap-3 border-b border-white/[0.08] pb-4">
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-widest bg-white/[0.05] text-amber-300 px-2.5 py-1 rounded-md border border-white/[0.08]">
                        <Icon name="clock" className="w-3 h-3 text-primary" />
                        <span>{yatra.durationDays ?? 'N/A'} Days</span>
                    </span>
                    <span className="flex items-center gap-1.5 font-bold uppercase tracking-widest bg-white/[0.05] text-stone-300 px-2.5 py-1 rounded-md border border-white/[0.08]">
                        <Icon name="users" className="w-3 h-3 text-primary" />
                        <span>Up to {yatra.groupSize ?? 'N/A'}</span>
                    </span>
                </div>

                <div className="mt-auto flex items-center justify-between gap-4">
                    <div>
                        {startingPrice !== null ? (
                            <>
                                <p className="text-[9px] text-stone-400 uppercase tracking-widest font-bold mb-0.5">Starts from</p>
                                <p className="text-2xl font-serif font-bold text-white flex items-center gap-1"><span className="text-amber-400 text-base font-medium">₹</span>{startingPrice.toLocaleString('en-IN')}</p>
                            </>
                        ) : (
                            <p className="text-sm font-bold text-white border-b border-primary/30 inline-block pb-0.5">Check Details</p>
                        )}
                    </div>
                    <button
                        onClick={handleItineraryClick}
                        className="btn-primary py-3 px-5 text-[10px]"
                    >
                        {t.viewItinerary}
                    </button>
                </div>
            </div>
        </div>
    );
});
