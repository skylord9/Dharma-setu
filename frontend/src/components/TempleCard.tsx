import React from 'react';
import type { Temple, I18nContent } from '../types';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useModal } from '../contexts/ModalContext';
import { VerifiedBadge } from './VerifiedBadge';

interface TempleCardProps {
    temple: Temple & { distance?: number };
    t: I18nContent;
    onSelectTemple: () => void;
    onBookDarshan: () => void;
    onVirtualDarshan: () => void;
    onViewImage: () => void;
    onAskGuru: () => void;
    isInYatraPlan?: boolean;
    onToggleYatraPlan?: (temple: Temple) => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    alternativeTemple?: Temple | null;
    onSelectAlternative?: (altTemple: Temple) => void;
}

export const TempleCard = React.memo(({
    temple,
    t,
    onSelectTemple,
    onBookDarshan,
    onVirtualDarshan,
    onViewImage,
    onAskGuru,
    isInYatraPlan = false,
    onToggleYatraPlan,
    isAdmin,
    onEdit,
    onDelete,
    alternativeTemple,
    onSelectAlternative,
}: TempleCardProps) => {
    const fallbackImg = getItemFallbackImage(temple.name, 'temple');
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(temple.imageUrl, fallbackImg);
    const { openModal } = useModal();

    const isHighCrowd = temple.crowdLevel === 'High' || temple.crowdLevel === 'Very High';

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

    const handleImageClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onViewImage();
    };

    const handleBookDarshan = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onBookDarshan();
    };

    const handleVirtualDarshan = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onVirtualDarshan();
    };

    const handleAskGuru = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onAskGuru();
    };

    const handleToggleYatra = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onToggleYatraPlan?.(temple);
    };

    const handleSetTask = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        openModal('task', { item: temple, itemType: 'Temple', t });
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectTemple();
        }
    };

    return (
        <div
            onClick={onSelectTemple}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`View details for ${temple.name}`}
            className={`card-spiritual group flex flex-col h-full relative overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/70 hover:shadow-[0_0_30px_rgba(234,88,12,0.2)] hover:-translate-y-2 transition-all duration-500 border border-transparent hover:border-primary/30 ${temple.verificationStatus === 'verified' ? 'card-verified' : ''}`}
        >
            {/* Admin Controls */}
            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-10">
                    <button
                        onClick={handleEdit}
                        className="bg-primary/80 text-white p-2 rounded-full hover:bg-primary transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Edit ${temple.name}`}
                    >
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="bg-red-500/80 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Delete ${temple.name}`}
                    >
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Image Section */}
            <div className="relative h-56 bg-stone-900 overflow-hidden">
                {status === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="lotus" className="w-8 h-8 text-primary/40 animate-spin" />
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={temple.name}
                    onLoad={onLoad}
                    onError={onError}
                    onClick={handleImageClick}
                    className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-110 cursor-pointer ${status === 'loading' ? 'opacity-0' : 'opacity-100'}`}
                    referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                {/* Crowd Level Badge */}
                <div className="absolute top-3 left-3 z-[5]">
                    <CrowdLevelIndicator level={temple.crowdLevel} size="small" />
                </div>

                {/* Verification Badge */}
                {temple.verificationStatus && (
                    <div className="absolute bottom-14 left-4 z-[5]">
                        <VerifiedBadge status={temple.verificationStatus} compact />
                    </div>
                )}

                {/* Yatra Plan Toggle */}
                {onToggleYatraPlan && (
                    <button
                        onClick={handleToggleYatra}
                        className={`absolute top-3 right-3 z-[5] p-2 rounded-full backdrop-blur-md shadow-lg transition-all duration-300 ${
                            isInYatraPlan
                                ? 'bg-primary text-white scale-110'
                                : 'bg-black/40 text-white/80 hover:bg-black/60 hover:text-white'
                        }`}
                        aria-label={isInYatraPlan ? `Remove ${temple.name} from Yatra Plan` : `Add ${temple.name} to Yatra Plan`}
                        title={isInYatraPlan ? 'Remove from Yatra Plan' : 'Add to Yatra Plan'}
                    >
                        <Icon name="map-pin" className="w-4 h-4" />
                    </button>
                )}

                {/* Temple Name Overlay */}
                <div className="absolute bottom-4 left-4 right-4 text-white pointer-events-auto">
                    <p className="text-[10px] uppercase tracking-widest font-bold opacity-70 mb-1 flex items-center gap-1.5">
                        <Icon name="om" className="w-3 h-3 opacity-60" />
                        {temple.deity}
                    </p>
                    <h3 className="text-xl font-serif font-bold leading-tight drop-shadow-lg">{temple.name}</h3>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-6 flex flex-col flex-grow bg-white/[0.04] backdrop-blur-md">
                {/* High Crowd Alternative Suggestion Banner */}
                {isHighCrowd && alternativeTemple && (
                    <div className="mb-3.5 p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/30 text-xs">
                        <div className="flex items-center gap-1.5 text-orange-400 font-bold mb-1">
                            <Icon name="alert-triangle" className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                            <span>High Crowd — Alternative Nearby:</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="font-medium text-stone-300 truncate">{alternativeTemple.name}</span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectAlternative?.(alternativeTemple);
                                }}
                                className="text-[10px] font-bold px-2 py-1 rounded bg-orange-500 text-white hover:bg-orange-600 transition-colors flex-shrink-0"
                            >
                                Switch Shrine
                            </button>
                        </div>
                    </div>
                )}

                {/* Location, Timings & Distance */}
                <div className="flex flex-col gap-2 mb-4">
                    <div className="flex items-center gap-2 text-stone-400 text-sm">
                        <Icon name="map-pin" className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        <span className="truncate">{temple.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-stone-400 text-sm">
                        <Icon name="clock" className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        <span className="truncate">{temple.darshanTimings}</span>
                    </div>
                    {temple.distance !== undefined && temple.distance !== null && (
                        <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 w-fit">
                            <Icon name="compass" className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                            <span>{temple.distance} km away from your location</span>
                        </div>
                    )}
                </div>

                {/* Tags */}
                {temple.tags && temple.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {temple.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-[10px] uppercase tracking-widest font-semibold text-primary/90 bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-auto space-y-3">
                    <button
                        onClick={handleBookDarshan}
                        className="btn-primary w-full text-[10px] uppercase tracking-widest py-3 rounded-xl shadow-sm flex items-center justify-center gap-2"
                    >
                        <Icon name="temple" className="w-3.5 h-3.5" />
                        {t.bookDarshan}
                    </button>

                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={handleVirtualDarshan}
                            className="bg-white/[0.05] text-primary font-bold text-[9px] uppercase tracking-widest py-2.5 rounded-xl hover:bg-white/[0.1] transition-all border border-primary/20 flex flex-col items-center justify-center gap-1 shadow-sm"
                            aria-label={`Virtual Darshan of ${temple.name}`}
                            title="VR Darshan"
                        >
                            <Icon name="eye" className="w-3.5 h-3.5" />
                            <span>VR</span>
                        </button>
                        <button
                            onClick={handleSetTask}
                            className="bg-white/[0.05] text-primary font-bold text-[9px] uppercase tracking-widest py-2.5 rounded-xl hover:bg-white/[0.1] transition-all border border-primary/20 flex flex-col items-center justify-center gap-1 shadow-sm"
                            title={t.setTask}
                        >
                            <Icon name="clock" className="w-3.5 h-3.5" />
                            <span>{t.setTask}</span>
                        </button>
                        <button
                            onClick={handleAskGuru}
                            className="bg-white/[0.05] text-primary font-bold text-[9px] uppercase tracking-widest py-2.5 rounded-xl hover:bg-white/[0.1] transition-all border border-primary/20 flex flex-col items-center justify-center gap-1 shadow-sm"
                            aria-label={`Ask Guru about ${temple.name}`}
                            title="Ask Guru"
                        >
                            <Icon name="cosmic-logo" className="w-3.5 h-3.5" />
                            <span>Guru</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});
