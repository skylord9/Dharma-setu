import React, { useRef, useState, useEffect } from 'react';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { useImageWithFallback } from '../hooks/useImageWithFallback';

interface ImageDetailModalProps {
    imageUrl: string;
    altText: string;
    onClose: () => void;
}

export const ImageDetailModal = ({ imageUrl, altText, onClose }: ImageDetailModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(imageUrl, PLACEHOLDER_IMAGE_URL);
    
    const [isZoomed, setIsZoomed] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [wasDragged, setWasDragged] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    useEffect(() => {
        setIsZoomed(false);
        setIsDragging(false);
        setWasDragged(false);
    }, [imageUrl]);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (status !== 'loaded' || e.button !== 0) return;
        e.preventDefault();
        
        setIsDragging(true);
        setWasDragged(false);
        
        if (imageContainerRef.current) {
            dragStartRef.current = {
                x: e.clientX,
                y: e.clientY,
                scrollLeft: imageContainerRef.current.scrollLeft,
                scrollTop: imageContainerRef.current.scrollTop,
            };
        }
    };

    useEffect(() => {
        const handleGlobalMouseMove = (e: MouseEvent) => {
            if (!isDragging || !imageContainerRef.current) return;
            
            const dx = Math.abs(e.clientX - dragStartRef.current.x);
            const dy = Math.abs(e.clientY - dragStartRef.current.y);
            if (dx > 5 || dy > 5) {
                setWasDragged(true);
            }
            
            if (isZoomed) {
                const deltaX = e.clientX - dragStartRef.current.x;
                const deltaY = e.clientY - dragStartRef.current.y;
                imageContainerRef.current.scrollLeft = dragStartRef.current.scrollLeft - deltaX;
                imageContainerRef.current.scrollTop = dragStartRef.current.scrollTop - deltaY;
            }
        };

        const handleGlobalMouseUp = () => {
            if (!isDragging) return;

            if (status === 'loaded' && !wasDragged) {
                setIsZoomed(prev => !prev);
            }
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleGlobalMouseMove);
            window.addEventListener('mouseup', handleGlobalMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleGlobalMouseMove);
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [isDragging, status, isZoomed, wasDragged]);

    const getCursorClass = () => {
        if (status !== 'loaded') return 'cursor-default';
        if (isDragging) return 'cursor-grabbing';
        return isZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in';
    };

    return (
        <div 
            className="fixed inset-0 bg-[#2D0B0E]/80 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-label={altText}
                className="bg-[#2D0B0E] border-2 border-[#D4AF37]/50 rounded-3xl shadow-2xl w-full max-w-5xl h-[90vh] overflow-hidden p-2 relative flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <button 
                    onClick={onClose} 
                    aria-label="Close"
                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 text-white hover:bg-[#6B1717] transition-colors flex items-center justify-center text-2xl font-bold z-20 shadow-md"
                >&times;</button>
                <div 
                    ref={imageContainerRef}
                    className={`flex-grow flex items-center justify-center p-4 overflow-auto ${getCursorClass()}`}
                    onMouseDown={handleMouseDown}
                >
                    {status !== 'loaded' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            {status === 'loading' && (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="relative flex items-center justify-center w-20 h-20">
                                        <div className="absolute inset-0 rounded-full border border-dashed border-[#D4AF37]/50 animate-mandala-slow" />
                                        <div className="absolute inset-2 rounded-full border border-dotted border-[#D4AF37]/40 animate-mandala-reverse" />
                                        <Icon name="lotus" className="w-10 h-10 text-[#D4AF37] sacred-emblem-breathe relative z-10" />
                                    </div>
                                    <span className="text-xs font-serif text-[#D4AF37] tracking-widest uppercase">Revealing Darshan...</span>
                                </div>
                            )}
                            {status === 'error' && <Icon name="alert-triangle" className="w-12 h-12 text-red-500"/>}
                        </div>
                    )}
                    <img 
                        src={imgSrc} 
                        alt={altText}
                        onLoad={onLoad}
                        onError={onError} 
                        className={`
                            max-w-none max-h-none object-contain rounded-2xl transition-all duration-300 ease-in-out pointer-events-none shadow-2xl
                            ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}
                            ${isZoomed ? 'scale-150' : 'max-w-full max-h-full'}
                        `}
                        draggable="false"
                    />
                </div>
                 <div className="p-3 text-center text-[#FFFDF9] z-10 bg-[#3B0F0F]/80 rounded-b-2xl border-t border-[#D4AF37]/20 flex items-center justify-center gap-2">
                    <span className="text-xs text-[#D4AF37]">ॐ</span>
                    <p className="font-serif text-sm tracking-wide">{altText}</p>
                 </div>
            </div>
        </div>
    );
};
