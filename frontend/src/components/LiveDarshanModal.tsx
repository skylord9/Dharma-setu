
import React, { useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface LiveDarshanModalProps {
    onClose: () => void;
}

export const LiveDarshanModal = ({ onClose }: LiveDarshanModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);

    return (
        <div 
            className="fixed inset-0 bg-[#2D0B0E]/75 backdrop-blur-md z-[60] flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="live-darshan-title"
                className="bg-[#2D0B0E] border-2 border-[#D4AF37]/50 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden p-2 relative flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-4 flex justify-between items-center bg-[#3B0F0F]/60 rounded-t-2xl border-b border-[#D4AF37]/20">
                     <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                        <h2 id="live-darshan-title" className="text-xl font-serif font-bold text-[#FFFDF9]">Live Darshan: Ganga Aarti, Varanasi</h2>
                        <span className="text-sm text-[#D4AF37]">ॐ</span>
                     </div>
                     <button 
                        onClick={onClose} 
                        aria-label="Close"
                        className="w-8 h-8 rounded-full bg-black/40 text-white hover:bg-[#6B1717] transition-colors flex items-center justify-center text-xl font-bold"
                     >&times;</button>
                </div>
                <div className="aspect-video w-full rounded-b-2xl overflow-hidden">
                    {/* Embed a relevant live stream or video */}
                    <iframe 
                        width="100%" 
                        height="100%" 
                        src="https://www.youtube.com/embed/fORHAO1i2aI?autoplay=1&mute=1&rel=0"
                        title="YouTube video player - Ganga Aarti" 
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                    ></iframe>
                </div>
            </div>
        </div>
    );
};
