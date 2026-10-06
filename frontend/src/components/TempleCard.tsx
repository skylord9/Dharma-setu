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
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(temple.imageUrl, fallbackImg, temple.name, 'temple');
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
            className={`group flex flex-col h-full relative overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717] hover:-translate-y-1.5 transition-all duration-300 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md ${temple.verificationStatus === 'verified' ? 'card-verified' : ''}`}
        >
            {/* Admin Controls */}
            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-10">
                    <button
                        onClick={handleEdit}
                        className="bg-[#6B1717]/90 text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Edit ${temple.name}`}
                    >
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="bg-red-600/90 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Delete ${temple.name}`}
                    >
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Image Section */}
            <div className="relative h-52 bg-[#2D0B0E] overflow-hidden">
                {status === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="lotus" className="w-8 h-8 text-[#D4AF37] animate-spin" />
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={temple.name}
                    onLoad={onLoad}
                    onError={onError}
                    onClick={handleImageClick}
                    className={`w-full h-full object-cover transition-all duration-700 group-hover:scale-105 cursor-pointer ${status === 'loading' ? 'opacity-0' : 'opacity-100'}`}
                    referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E]/90 via-[#2D0B0E]/20 to-transparent pointer-events-none" />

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
                                ? 'bg-[#6B1717] text-white scale-110 border border-[#D4AF37]'
                                : 'bg-[#2D0B0E]/70 text-[#FFFDF9]/90 hover:bg-[#2D0B0E] hover:text-white border border-[#D4AF37]/30'
                        }`}
                        aria-label={isInYatraPlan ? `Remove ${temple.name} from Yatra Plan` : `Add ${temple.name} to Yatra Plan`}
                        title={isInYatraPlan ? 'Remove from Yatra Plan' : 'Add to Yatra Plan'}
                    >
                        <Icon name="map-pin" className="w-4 h-4" />
                    </button>
                )}

                {/* Temple Name Overlay */}
                <div className="absolute bottom-4 left-4 right-4 text-[#FFFDF9] pointer-events-auto">
                    <p className="text-[10px] uppercase tracking-widest font-bold text-[#F5E6C8] opacity-90 mb-1 flex items-center gap-1.5">
                        <Icon name="om" className="w-3 h-3 text-[#D4AF37]" />
                        {temple.deity}
                    </p>
                    <h3 className="text-xl font-serif font-bold leading-tight drop-shadow-md text-[#FFFDF9]">{temple.name}</h3>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5 flex flex-col flex-grow bg-[#FFFDF9]">
                {/* High Crowd Alternative Suggestion Banner */}
                {isHighCrowd && alternativeTemple && (
                    <div className="mb-3.5 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                        <div className="flex items-center gap-1.5 text-amber-900 font-bold mb-1">
                            <Icon name="alert-triangle" className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
                            <span>High Crowd — Alternative Nearby:</span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-1">
                            <span className="font-medium text-[#3B0F0F] truncate">{alternativeTemple.name}</span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectAlternative?.(alternativeTemple);
                                }}
                                className="text-[10px] font-bold px-2 py-1 rounded bg-[#6B1717] text-white hover:bg-[#8B2500] transition-colors flex-shrink-0"
                            >
                                Switch Shrine
                            </button>
                        </div>
                    </div>
                )}

                {/* Location, Timings & Distance */}
                <div className="flex flex-col gap-2 mb-4">
                    <div className="flex items-center gap-2 text-[#6D4C41] text-xs">
                        <Icon name="map-pin" className="w-3.5 h-3.5 text-[#6B1717] flex-shrink-0" />
                        <span className="truncate">{temple.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#6D4C41] text-xs">
                        <Icon name="clock" className="w-3.5 h-3.5 text-[#6B1717] flex-shrink-0" />
                        <span className="truncate">{temple.darshanTimings}</span>
                    </div>
                    {temple.distance !== undefined && temple.distance !== null && (
                        <div className="flex items-center gap-2 text-[#8B2500] font-semibold text-xs bg-[#FAF5ED] px-2.5 py-1 rounded-lg border border-[#E8DFC9] w-fit">
                            <Icon name="compass" className="w-3.5 h-3.5 text-[#8B2500] flex-shrink-0" />
                            <span>{temple.distance} km away from your location</span>
                        </div>
                    )}
                </div>

                {/* Tags */}
                {temple.tags && temple.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {temple.tags.slice(0, 3).map((tag, i) => (
                            <span key={i} className="text-[10px] uppercase tracking-wider font-semibold text-[#6B1717] bg-[#FAF5ED] px-2.5 py-1 rounded-full border border-[#D4AF37]/30">
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="mt-auto space-y-2.5">
                    <button
                        onClick={handleBookDarshan}
                        className="btn-primary w-full text-[10px] uppercase tracking-widest py-2.5 rounded-full shadow-sm flex items-center justify-center gap-2"
                    >
                        <Icon name="temple" className="w-3.5 h-3.5" />
                        {t.bookDarshan}
                    </button>

                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={handleVirtualDarshan}
                            className="bg-[#FAF5ED] text-[#6B1717] font-bold text-[9px] uppercase tracking-widest py-2 rounded-xl hover:bg-[#6B1717] hover:text-white transition-all border border-[#E8DFC9] hover:border-[#6B1717] flex flex-col items-center justify-center gap-1 shadow-xs"
                            aria-label={`Virtual Darshan of ${temple.name}`}
                            title="VR Darshan"
                        >
                            <Icon name="eye" className="w-3.5 h-3.5" />
                            <span>VR</span>
                        </button>
                        <button
                            onClick={handleSetTask}
                            className="bg-[#FAF5ED] text-[#6B1717] font-bold text-[9px] uppercase tracking-widest py-2 rounded-xl hover:bg-[#6B1717] hover:text-white transition-all border border-[#E8DFC9] hover:border-[#6B1717] flex flex-col items-center justify-center gap-1 shadow-xs"
                            title={t.setTask}
                        >
                            <Icon name="clock" className="w-3.5 h-3.5" />
                            <span>{t.setTask}</span>
                        </button>
                        <button
                            onClick={handleAskGuru}
                            className="bg-[#FAF5ED] text-[#6B1717] font-bold text-[9px] uppercase tracking-widest py-2 rounded-xl hover:bg-[#6B1717] hover:text-white transition-all border border-[#E8DFC9] hover:border-[#6B1717] flex flex-col items-center justify-center gap-1 shadow-xs"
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
