import React, { useRef } from 'react';
import { I18nContent, Temple, Book, Pooja } from '../types';
import { AIGuru } from './AIGuru';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';

interface AIGuruModalProps {
    onClose: () => void;
    t: I18nContent;
    temple?: Temple;
    book?: Book;
    pooja?: Pooja;
    pillar?: any;
}

export const AIGuruModal = ({ onClose, t, temple, book, pooja, pillar }: AIGuruModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    const { openModal } = useModal();
    const { currentUser } = useAuth();


    let title = "Ask Deva-GPT";
    if (temple) title = `Ask about ${temple.name}`;
    if (book) title = `Ask about ${book.name}`;
    if (pooja) title = `Ask about ${pooja.name}`;
    if (pillar) title = pillar.title;

    const handlePoojaBooking = (poojaToBook: Pooja) => {
        if (!currentUser) {
            openModal('login');
        } else {
            // Close the current AI modal before opening the new one
            onClose();
            // Need a slight delay to allow the state to update properly
            setTimeout(() => {
                openModal('poojaBooking', { pooja: poojaToBook });
            }, 100);
        }
    };


    const handleBuyItem = () => {
        window.location.hash = '/mart';
    };

    return (
        <div 
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div 
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-guru-modal-title"
                className="bg-[#0a0b10] border border-white/[0.08] rounded-3xl shadow-[0_0_50px_rgba(234,88,12,0.15)] w-full max-w-2xl h-[90vh] p-6 relative flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Background ambient lighting */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
                
                <button 
                    onClick={onClose} 
                    aria-label="Close"
                    className="absolute top-4 right-4 text-stone-500 hover:text-primary transition-colors text-2xl font-bold z-20 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/[0.05]"
                >&times;</button>
                 <div className="text-center mb-4 flex-shrink-0 relative z-10">
                    <Icon name="cosmic-logo" className="h-10 w-10 text-primary mx-auto mb-2 drop-shadow-[0_0_15px_rgba(234,88,12,0.4)]" />
                    <h2 id="ai-guru-modal-title" className="text-2xl font-bold text-white font-serif tracking-wide">
                        {title}
                    </h2>
                </div>
                <div className="flex-grow overflow-hidden relative z-10">
                   <AIGuru t={t} temple={temple} book={book} pooja={pooja} pillar={pillar} onBookPooja={handlePoojaBooking} onBuyItem={handleBuyItem} />
                </div>
            </div>
        </div>
    );
};
