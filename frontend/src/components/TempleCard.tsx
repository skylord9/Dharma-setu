import React from 'react';
import type { Temple, I18nContent } from '../types';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useModal } from '../contexts/ModalContext';
import { VerifiedBadge } from './VerifiedBadge';
import { SacredImage } from './SacredImage';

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
    onChangeImage?: (temple: Temple) => void;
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
    onChangeImage,
}: TempleCardProps) => {
    const templeName = temple?.name || 'Sacred Temple';
    const fallbackImg = getItemFallbackImage(templeName, 'temple');
    const { openModal } = useModal();

    const handleChangePhoto = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (onChangeImage) {
            onChangeImage(temple);
        } else {
            openModal('changeTempleImage', { temple });
        }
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
        // Prevent key activation from bubbling up when user interacts with child buttons
        if (e.target !== e.currentTarget) return;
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
            className="group flex flex-col h-full relative rounded-3xl bg-gradient-to-b from-[#FFFDF9] via-[#FAF5EC] to-[#F5EFE3] border border-[#EAE0CD]/80 hover:border-[#D4AF37]/70 shadow-[0_4px_24px_-4px_rgba(45,11,14,0.06)] hover:shadow-[0_20px_40px_-8px_rgba(107,23,23,0.18)] hover:-translate-y-2 transition-all duration-300 ease-out cursor-pointer overflow-hidden"
        >
            {/* Top Golden Light Accent */}
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37]/70 to-transparent z-10 opacity-60 group-hover:opacity-100 transition-opacity" />

            {/* Admin Controls */}
            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-20">
                    <button
                        onClick={handleEdit}
                        className="bg-[#6B1717]/90 text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Edit ${temple.name}`}
                    >
                        <Icon name="edit" className="w-3.5 h-3.5" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="bg-red-600/90 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Delete ${temple.name}`}
                    >
                        <Icon name="trash" className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* Heroic Image Section */}
            <div className="relative h-60 overflow-hidden bg-[#1F070A]">
                <SacredImage
                    src={temple.imageUrl}
                    fallbackSrc={fallbackImg}
                    alt={templeName}
                    itemName={templeName}
                    itemType="temple"
                    onClick={handleImageClick}
                    className="cursor-pointer group-hover:scale-[1.06] transition-transform duration-700 ease-out"
                    containerClassName="w-full h-full"
                >
                    {/* Atmospheric Multi-stop Gradient Scrim */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F070A] via-[#1F070A]/40 via-45% to-black/20 pointer-events-none" />

                    {/* Top Row: Crowd Indicator, Photo Edit & Yatra Pin */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between z-[5] pointer-events-none">
                        <div className="pointer-events-auto">
                            <CrowdLevelIndicator level={temple.crowdLevel} size="small" />
                        </div>
                        <div className="flex items-center gap-1.5 pointer-events-auto">
                            <button
                                onClick={handleChangePhoto}
                                className="p-2 rounded-full backdrop-blur-md shadow-md bg-[#1F070A]/60 text-[#FFE8A3] hover:bg-[#6B1717] hover:text-white border border-[#D4AF37]/50 hover:border-[#D4AF37] transition-all duration-200 hover:scale-105"
                                aria-label={`Change photo for ${templeName}`}
                                title="Change photo / Customize image"
                            >
                                <Icon name="camera" className="w-3.5 h-3.5" />
                            </button>
                            {onToggleYatraPlan && (
                                <button
                                    onClick={handleToggleYatra}
                                    className={`p-2 rounded-full backdrop-blur-md shadow-md transition-all duration-300 ${
                                        isInYatraPlan
                                            ? 'bg-[#6B1717] text-white scale-110 border border-[#D4AF37]'
                                            : 'bg-[#1F070A]/60 text-[#FFFDF9]/90 hover:bg-[#1F070A] hover:text-white border border-[#D4AF37]/30'
                                    }`}
                                    aria-label={isInYatraPlan ? `Remove ${templeName} from Yatra Plan` : `Add ${templeName} to Yatra Plan`}
                                    title={isInYatraPlan ? 'Remove from Yatra Plan' : 'Add to Yatra Plan'}
                                >
                                    <Icon name="map-pin" className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Verification Badge */}
                    {temple.verificationStatus && (
                        <div className="absolute bottom-16 left-4 z-[5]">
                            <VerifiedBadge status={temple.verificationStatus} compact />
                        </div>
                    )}
                </SacredImage>

                {/* Sacred Text Overlay on Image */}
                <div className="absolute bottom-3.5 left-4 right-4 text-[#FFFDF9] pointer-events-auto z-[6]">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#120406]/90 border border-[#D4AF37]/50 text-[10px] uppercase tracking-wider font-bold text-[#FFE8A3] mb-1.5 shadow-sm">
                        <Icon name="om" className="w-2.5 h-2.5 text-[#D4AF37]" />
                        <span>{temple.deity || 'Sanatana Shrine'}</span>
                    </div>
                    <h3 className="text-xl font-serif font-bold text-white leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,0.95)] group-hover:text-amber-100 transition-colors">
                        {templeName}
                    </h3>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5 flex flex-col flex-grow justify-between gap-4">
                {/* Location, Timings & Distance */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[#2D0B0E] text-xs">
                        <Icon name="map-pin" className="w-3.5 h-3.5 text-[#8B2500] shrink-0" />
                        <span className="truncate font-semibold">{temple.location || 'Bharat'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#4E2B1E] text-xs">
                        <Icon name="clock" className="w-3.5 h-3.5 text-[#8B2500] shrink-0" />
                        <span className="truncate font-medium">{temple.darshanTimings || 'Timings available on arrival'}</span>
                    </div>
                    {temple.distance !== undefined && temple.distance !== null && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8B2500] bg-amber-500/15 px-2.5 py-0.5 rounded-full">
                            <Icon name="compass" className="w-3 h-3 text-[#8B2500] shrink-0" />
                            <span>
                                {typeof temple.distance === 'number'
                                    ? temple.distance < 10
                                        ? temple.distance.toFixed(1)
                                        : Math.round(temple.distance)
                                    : temple.distance} km away from your location
                            </span>
                        </div>
                    )}
                </div>

                {/* Tags */}
                {temple.tags && temple.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {temple.tags.slice(0, 3).map((tag, i) => (
                            <span
                                key={i}
                                className="text-[10px] uppercase tracking-wider font-medium text-[#6B1717] bg-[#F2EADB]/80 hover:bg-[#EBE0D2] px-2.5 py-0.5 rounded-full transition-colors"
                            >
                                #{tag}
                            </span>
                        ))}
                    </div>
                )}

                {/* Integrated Action Dock */}
                <div className="pt-2 border-t border-[#EAE0CD]/60 flex items-center gap-2 mt-auto">
                    <button
                        onClick={handleBookDarshan}
                        className="flex-1 bg-gradient-to-r from-[#6B1717] via-[#8B2500] to-[#6B1717] text-white hover:brightness-110 active:scale-[0.98] transition-all font-serif font-bold text-[11px] uppercase tracking-wider py-2.5 px-3 rounded-full shadow-xs flex items-center justify-center gap-1.5"
                    >
                        <Icon name="temple" className="w-3.5 h-3.5 text-amber-200" />
                        <span>{t?.bookDarshan || 'Book Darshan'}</span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            onClick={handleVirtualDarshan}
                            className="w-9 h-9 rounded-full bg-[#FAF5ED] hover:bg-[#6B1717] text-[#6B1717] hover:text-white border border-[#E8DFC9] hover:border-[#6B1717] transition-all flex items-center justify-center shadow-xs"
                            aria-label={`Virtual Darshan of ${templeName}`}
                            title="VR 360° Darshan"
                        >
                            <Icon name="eye" className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={handleSetTask}
                            className="w-9 h-9 rounded-full bg-[#FAF5ED] hover:bg-[#6B1717] text-[#6B1717] hover:text-white border border-[#E8DFC9] hover:border-[#6B1717] transition-all flex items-center justify-center shadow-xs"
                            title={t?.setTask || 'Daily Sadhana Task'}
                            aria-label={t?.setTask || 'Daily Sadhana Task'}
                        >
                            <Icon name="clock" className="w-3.5 h-3.5" />
                        </button>
                        <button
                            onClick={handleAskGuru}
                            className="w-9 h-9 rounded-full bg-[#FAF5ED] hover:bg-[#6B1717] text-[#6B1717] hover:text-white border border-[#E8DFC9] hover:border-[#6B1717] transition-all flex items-center justify-center shadow-xs"
                            aria-label={`Ask Guru about ${templeName}`}
                            title="Ask AI Guru"
                        >
                            <Icon name="cosmic-logo" className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
});

