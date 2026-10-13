import React from 'react';
import type { Pooja, I18nContent } from '../types';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { SacredImage } from './SacredImage';


interface PoojaCardProps {
    pooja: Pooja;
    t: I18nContent;
    onBook: (pooja: Pooja) => void;
    onViewImage: () => void;
    onAskGuru: (pooja: Pooja) => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    panditCount?: number;
    onChangeImage?: (pooja: Pooja) => void;
}

export const PoojaCard = React.memo(({ pooja, t, onBook, onViewImage, onAskGuru, isAdmin, onEdit, onDelete, panditCount, onChangeImage }: PoojaCardProps) => {
    const poojaName = pooja?.name || 'Sacred Pooja';
    const fallbackImg = getItemFallbackImage(poojaName, 'pooja');
    const { openModal } = useModal();

    const handleChangePhoto = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        if (onChangeImage) {
            onChangeImage(pooja);
        } else {
            openModal('changePoojaImage', { pooja });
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

    const handleSetTask = (e: React.MouseEvent) => {
        e.stopPropagation();
        openModal('task', { item: pooja, itemType: 'Pooja', t });
    };

    return (
        <div className="group flex flex-col h-full relative overflow-hidden rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-sm hover:shadow-md hover:-translate-y-1.5 transition-all duration-300">
            {/* Direct Image Change Access */}
            <div className="absolute top-3 left-3 z-20">
                <button
                    onClick={handleChangePhoto}
                    className="p-2 rounded-full backdrop-blur-md shadow-md bg-[#1F070A]/70 text-[#FFE8A3] hover:bg-[#6B1717] hover:text-white border border-[#D4AF37]/50 hover:border-[#D4AF37] transition-all duration-200 hover:scale-105"
                    aria-label={`Change photo for ${poojaName}`}
                    title="Change photo / Customize image"
                >
                    <Icon name="camera" className="w-3.5 h-3.5" />
                </button>
            </div>

            {isAdmin && (
                <div className="absolute top-3 right-3 flex gap-2 z-10">
                    <button
                        onClick={handleEdit}
                        className="bg-[#6B1717]/90 text-white p-2 rounded-full hover:bg-[#6B1717] transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Edit ${pooja.name}`}
                    >
                        <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                        onClick={handleDelete}
                        className="bg-red-600/90 text-white p-2 rounded-full hover:bg-red-700 transition-colors shadow-lg backdrop-blur-md"
                        aria-label={`Delete ${pooja.name}`}
                    >
                        <Icon name="trash" className="w-4 h-4" />
                    </button>
                </div>
            )}
            <div className="relative h-52 overflow-hidden">
                <SacredImage
                    src={pooja.imageUrl}
                    fallbackSrc={fallbackImg}
                    alt={pooja.name}
                    itemName={pooja.name}
                    itemType="pooja"
                    onClick={onViewImage}
                    className="cursor-pointer group-hover:scale-105"
                    containerClassName="w-full h-full"
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E]/90 via-[#2D0B0E]/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-[#FFFDF9] pointer-events-auto">
                        <p className="text-[10px] uppercase tracking-widest font-bold text-[#F5E6C8] opacity-90 mb-1">{pooja.duration}</p>
                        <h3 className="text-xl font-serif font-bold leading-tight drop-shadow-md text-[#FFFDF9]">{pooja.name}</h3>
                    </div>
                </SacredImage>
            </div>
            <div className="p-5 flex flex-col flex-grow bg-[#FFFDF9]">
                <p className="text-[#5D4037] text-xs mb-5 line-clamp-3 flex-grow leading-relaxed mt-1">{pooja.description}</p>
                <div className="mt-auto space-y-3.5">
                    <div className="flex justify-between items-center">
                        <p className="text-2xl font-serif font-bold text-[#6B1717]">₹{(pooja.cost ?? 0).toLocaleString()}</p>
                        {panditCount !== undefined && panditCount > 0 && (
                            <div className="text-[10px] uppercase tracking-widest font-bold text-[#2D4739] bg-[#E8F3E8] px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-[#C5D8B8]">
                                <Icon name="users" className="w-3 h-3 text-[#2D4739]" />
                                <span>{panditCount} Pandits</span>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                        <button
                            onClick={() => onBook(pooja)}
                            className="btn-primary w-full text-[10px] uppercase tracking-widest py-2.5 rounded-full shadow-sm flex items-center justify-center gap-2"
                        >
                            <Icon name="bell" className="w-3 h-3" />
                            {t?.bookNow || 'Book Now'}
                        </button>

                        <div className="grid grid-cols-2 gap-2">
                            <button
                                onClick={handleSetTask}
                                className="bg-[#FAF5ED] text-[#6B1717] font-bold text-[9px] uppercase tracking-widest py-2 rounded-xl hover:bg-[#6B1717] hover:text-white transition-all border border-[#E8DFC9] hover:border-[#6B1717] flex items-center justify-center gap-1.5 shadow-xs"
                                title={t?.setTask || 'Daily Sadhana Task'}
                            >
                                <Icon name="clock" className="w-3 h-3" />
                                {t?.setTask || 'Daily Sadhana Task'}
                            </button>
                            <button
                                onClick={() => onAskGuru(pooja)}
                                className="bg-[#FAF5ED] text-[#6B1717] font-bold text-[9px] uppercase tracking-widest py-2 rounded-xl hover:bg-[#6B1717] hover:text-white transition-all border border-[#E8DFC9] hover:border-[#6B1717] flex items-center justify-center gap-1.5 shadow-xs"
                                title={`Ask Guru about ${poojaName}`}
                            >
                                <Icon name="cosmic-logo" className="w-3 h-3" />
                                Ask Guru
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
});
