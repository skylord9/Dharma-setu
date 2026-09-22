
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
        <div className="card-spiritual group flex flex-col h-full relative overflow-hidden hover:shadow-[0_0_30px_rgba(245,158,11,0.2)] hover:-translate-y-2 transition-all duration-500 border border-transparent hover:border-primary/30">
            <div className="relative h-56 bg-stone-900 overflow-hidden">
                {status !== 'loaded' && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        {status === 'loading' && <Icon name="lotus" className="w-8 h-8 text-primary/40 animate-spin" />}
                        {status === 'error' && <Icon name="alert-triangle" className="w-8 h-8 text-red-400" />}
                    </div>
                )}
                <img
                    src={imgSrc}
                    alt={pandit.name}
                    loading="lazy"
                    onLoad={onLoad}
                    onError={onError}
                    className={`w-full h-full object-cover transform group-hover:scale-110 transition-all duration-700 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-transparent to-transparent pointer-events-none" />
                <div className={`absolute top-3 right-3 bg-amber-500/90 backdrop-blur-md text-stone-950 px-3 py-1 text-xs font-bold rounded-full shadow-[0_0_10px_rgba(245,158,11,0.4)] flex items-center transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}>
                    <Icon name="star" className="w-3.5 h-3.5 mr-1" />
                    {pandit.rating.toFixed(1)}
                </div>
                {isAdmin && (
                    <div className="absolute top-3 left-3 flex gap-2 z-10">
                        <button onClick={() => onEdit && onEdit(pandit)} className="bg-primary/80 backdrop-blur-md text-white p-2 rounded-full hover:bg-primary transition-colors shadow-lg">
                            <Icon name="edit" className="w-4 h-4" />
                        </button>
                        <button onClick={() => onDelete && onDelete(pandit.id)} className="bg-red-500/80 backdrop-blur-md text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg">
                            <Icon name="trash" className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
            <div className="p-6 flex flex-col flex-grow bg-white/[0.04] backdrop-blur-md">
                <h3 className="text-xl font-serif font-bold text-white">{pandit.name}</h3>
                <p className="text-sm text-stone-400 mb-2">{pandit.specialization}</p>
                <p className="text-xs font-semibold text-primary/90 mb-4 flex items-center gap-1.5">
                    <Icon name="shield-check" className="w-3.5 h-3.5" />
                    <span>{pandit.experience} years of Vedic experience</span>
                </p>

                <div className="mt-auto pt-4 border-t border-white/[0.08] flex items-center justify-between">
                    <div>
                        <p className="text-[9px] uppercase tracking-widest text-stone-400 font-bold">Dakshina</p>
                        <p className="text-xl font-serif font-bold text-white">₹{pandit.cost.toLocaleString()}</p>
                    </div>
                    <button
                        onClick={() => onBook && onBook(pandit)}
                        className="btn-primary py-2.5 px-5 text-xs uppercase tracking-widest"
                    >
                        {t.bookPandit}
                    </button>
                </div>
            </div>
        </div>
    );
});
