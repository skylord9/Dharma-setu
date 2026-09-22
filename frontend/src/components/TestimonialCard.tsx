
import React from 'react';
import { Testimonial } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { Icon } from './Icon';

interface TestimonialCardProps {
    testimonial: Testimonial;
}

export const TestimonialCard = React.memo(({ testimonial }: TestimonialCardProps) => {
    const { imgSrc, status, onLoad, onError } = useImageWithFallback(testimonial.avatarUrl, PLACEHOLDER_IMAGE_URL);

    return (
        <div className="card-spiritual p-6 rounded-2xl flex flex-col items-center text-center relative overflow-hidden group hover:border-primary/40 hover:shadow-[0_0_25px_rgba(245,158,11,0.15)] transition-all duration-500">
            <div className="relative w-20 h-20 mb-4">
                <div className="absolute inset-0 bg-primary/20 rounded-full flex items-center justify-center animate-pulse">
                    {status !== 'loaded' && <Icon name="lotus" className="w-6 h-6 text-primary animate-spin" />}
                </div>
                <img 
                    src={imgSrc} 
                    alt={testimonial.name} 
                    onLoad={onLoad}
                    onError={onError}
                    className={`w-20 h-20 rounded-full border-2 border-primary/50 shadow-[0_0_15px_rgba(245,158,11,0.3)] object-cover transition-opacity duration-300 ${status === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
                />
            </div>
            <p className="text-stone-300 italic flex-grow text-sm leading-relaxed mb-4">"{testimonial.quote}"</p>
            <div className="mt-auto pt-3 border-t border-white/[0.08] w-full">
                <p className="font-bold text-white text-sm" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>{testimonial.name}</p>
                <p className="text-xs text-primary/80 uppercase tracking-wider">{testimonial.location}</p>
            </div>
        </div>
    );
});

TestimonialCard.displayName = 'TestimonialCard';
