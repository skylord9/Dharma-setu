import React from 'react';
import { MajorEvent, I18nContent } from '../types';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { Icon } from './Icon';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { useToast } from '../contexts/ToastContext';
import { useModal } from '../contexts/ModalContext';

interface EventCardProps {
    event: MajorEvent;
    t: I18nContent;
    onSelectEvent: () => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onViewImage: () => void;
}

export const EventCard = React.memo(({ event, t, onSelectEvent, isAdmin, onEdit, onDelete, onViewImage }: EventCardProps) => {
    const fallbackImg = getItemFallbackImage(event.name, 'event');
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(event.imageUrl, fallbackImg);
    const { addToast } = useToast();
    const { openModal } = useModal();

    const handleEdit = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); onEdit?.(); };
    const handleDelete = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); onDelete?.(); };
    const handleImageClick = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); onViewImage(); };
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectEvent(); }
    };
    const handleSubscribe = (e: React.MouseEvent) => {
        e.stopPropagation();
        addToast(`Subscribed to updates for ${event.name}`, 'success');
    };

    return (
        <div
            onClick={onSelectEvent}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`View details for ${event.name}`}
            className="group flex flex-col md:flex-row cursor-pointer h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717] rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 overflow-hidden"
        >
            {/* Image Column */}
            <div className="md:w-5/12 relative overflow-hidden h-52 md:h-auto bg-[#2D0B0E] rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none flex-shrink-0">
                {status === 'loading' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Icon name="lotus" className="w-8 h-8 text-[#D4AF37] animate-spin" />
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={event.name}
                    onLoad={onLoad}
                    onError={onError}
                    onClick={handleImageClick}
                    className={`w-full h-full object-cover transform group-hover:scale-105 transition-all duration-500 ease-out cursor-pointer ${status === 'loading' ? 'opacity-0' : 'opacity-100'}`}
                    referrerPolicy="no-referrer"
                />
                {/* Multi-direction gradient for text legibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E]/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-[#2D0B0E]/40 pointer-events-none" />

                {/* Zoom button */}
                <button
                    onClick={handleImageClick}
                    aria-label={`View image for ${event.name}`}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/30 pointer-events-auto cursor-pointer"
                >
                    <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center">
                        <Icon name="zoom-in" className="w-5 h-5 text-white" />
                    </div>
                </button>

                {/* Admin buttons */}
                {isAdmin && (
                    <div className="absolute top-3 right-3 flex gap-2 z-10 pointer-events-auto">
                        <button onClick={handleEdit} className="bg-[#6B1717]/90 text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-lg" aria-label={`Edit ${event.name}`}>
                            <Icon name="edit" className="w-4 h-4" />
                        </button>
                        <button onClick={handleDelete} className="bg-red-600/90 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg" aria-label={`Delete ${event.name}`}>
                            <Icon name="trash" className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>

            {/* Content Column */}
            <div className="md:w-7/12 p-6 flex flex-col bg-[#FFFDF9]">
                <h3 className="text-xl md:text-2xl font-serif font-bold text-[#3B0F0F] mb-3 leading-tight">{event.name}</h3>

                <div className="flex flex-col gap-2 mb-3">
                    <div className="flex items-center text-xs text-[#6D4C41]">
                        <Icon name="calendar" className="w-4 h-4 mr-2 text-[#6B1717] flex-shrink-0" />
                        <span className="whitespace-normal break-words">{event.dates}</span>
                    </div>
                    <div className="flex items-center text-xs text-[#6D4C41]">
                        <Icon name="map-pin" className="w-4 h-4 mr-2 text-[#6B1717] flex-shrink-0" />
                        <span className="whitespace-normal break-words">{event.location}</span>
                    </div>
                </div>

                <p className="text-[#5D4037] text-xs mb-4 flex-grow line-clamp-3 leading-relaxed">{event.description}</p>

                <div className="mt-auto pt-4 border-t border-[#E8DFC9] flex items-center justify-between gap-4">
                    <CrowdLevelIndicator level={event.crowdLevel} size="small" />
                    <div className="flex items-center gap-2">
                        <button
                            onClick={(e) => { e.stopPropagation(); openModal('task', { item: event, itemType: 'Event', t }); }}
                            className="text-[#6D4C41] hover:text-[#6B1717] transition-colors p-2 rounded-full hover:bg-[#FAF5ED]"
                            title={t.setTask}
                            aria-label={t.setTask}
                        >
                            <Icon name="clock" className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleSubscribe}
                            className="text-[#6D4C41] hover:text-[#6B1717] transition-colors p-2 rounded-full hover:bg-[#FAF5ED]"
                            title="Subscribe for Updates"
                            aria-label="Subscribe for updates"
                        >
                            <Icon name="bell" className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-[#6B1717] text-xs hover:text-[#8B2500] transition-colors whitespace-nowrap group-hover:translate-x-1 transition-transform flex items-center gap-1">
                            {t.readMore} →
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
});
