
import React from 'react';
import type { Pandit, I18nContent } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { Icon } from './Icon';

interface PanditCardProps {
    pandit: Pandit;
    t: I18nContent;
    onBook?: (pandit: Pandit) => void;
    isAdmin?: boolean;
    onEdit?: (pandit: Pandit) => void;
    onDelete?: (id: number) => void;
}

export const PanditCard = React.memo(({ pandit, t, onBook, isAdmin, onEdit, onDelete }: PanditCardProps) => {
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(pandit.imageUrl, PLACEHOLDER_IMAGE_URL, pandit.name, 'general');

    return (
        <div className="group flex flex-col h-full relative overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md hover:-translate-y-1.5 transition-all duration-300">
            <div className="relative h-52 bg-[#2D0B0E] overflow-hidden">
                {status !== 'loaded' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        {status === 'loading' && <Icon name="lotus" className="w-8 h-8 text-[#D4AF37] animate-spin" />}
                        {status === 'error' && <Icon name="alert-triangle" className="w-8 h-8 text-red-400" />}
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={pandit.name}
                    loading="lazy"
                    onLoad={onLoad}
                    onError={onError}
                    className={`w-full h-full object-cover transform group-hover:scale-105 transition-all duration-700 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E]/90 via-[#2D0B0E]/20 to-transparent pointer-events-none" />
                <div className={`absolute top-3 right-3 bg-[#FAF5ED] text-[#8B2500] border border-[#D4AF37]/50 px-3 py-1 text-xs font-bold rounded-full shadow-sm flex items-center transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}>
                    <Icon name="star" className="w-3.5 h-3.5 mr-1 text-[#D4AF37]" />
                    {pandit.rating.toFixed(1)}
                </div>
                {isAdmin && (
                    <div className="absolute top-3 left-3 flex gap-2 z-10">
                        <button onClick={() => onEdit && onEdit(pandit)} className="bg-[#6B1717]/90 backdrop-blur-md text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-lg">
                            <Icon name="edit" className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDelete && onDelete(pandit.id)} className="bg-red-600/90 backdrop-blur-md text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg">
                            <Icon name="trash" className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            <div className="p-5 flex flex-col flex-grow bg-[#FFFDF9]">
                <h3 className="text-xl font-serif font-bold text-[#3B0F0F]">{pandit.name}</h3>
                <p className="text-xs text-[#7D5A50] mb-2">{pandit.specialization}</p>
                <p className="text-xs font-semibold text-[#8B2500] mb-4 flex items-center gap-1.5">
                    <Icon name="shield-check" className="w-3.5 h-3.5 text-[#6B1717]" />
                    <span>{pandit.experience} years of Vedic experience</span>
                </p>

                <div className="mt-auto pt-4 border-t border-[#E8DFC9] flex items-center justify-between">
                    <div>
                        <p className="text-[9px] uppercase tracking-widest text-[#7D5A50] font-bold">Dakshina</p>
                        <p className="text-xl font-serif font-bold text-[#3B0F0F]">₹{pandit.cost.toLocaleString()}</p>
                    </div>
                    <button
                        onClick={() => onBook && onBook(pandit)}
                        className="btn-primary py-2.5 px-5 text-[10px] uppercase tracking-widest rounded-full"
                    >
                        {t.bookPandit}
                    </button>
                </div>
            </div>
        </div>
    );
});
