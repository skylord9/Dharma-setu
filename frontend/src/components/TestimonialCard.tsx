
import React from 'react';
import { Testimonial } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { SacredImage } from './SacredImage';

interface TestimonialCardProps {
    testimonial: Testimonial;
}

export const TestimonialCard = React.memo(({ testimonial }: TestimonialCardProps) => {
    return (
        <div className="card-spiritual p-6 rounded-3xl flex flex-col items-center text-center relative overflow-hidden group hover:border-[#D4AF37]/60 hover:shadow-[0_12px_40px_rgba(140,109,53,0.12)] transition-all duration-500">
            <div className="relative w-20 h-20 mb-4 rounded-full overflow-hidden border-2 border-amber-300/80 shadow-md">
                <SacredImage 
                    src={testimonial.avatarUrl} 
                    alt={testimonial.name} 
                    fallbackSrc={PLACEHOLDER_IMAGE_URL}
                    className="w-20 h-20 rounded-full object-cover"
                    containerClassName="w-full h-full"
                />
            </div>
            <p className="text-[#6D4C41] italic font-serif flex-grow text-sm leading-relaxed mb-4">"{testimonial.quote}"</p>
            <div className="mt-auto pt-3 border-t border-[#E8DFC9] w-full">
                <p className="font-serif font-bold text-[#3B0F0F] text-base">{testimonial.name}</p>
                <p className="text-xs text-[#8C6D35] uppercase tracking-wider font-medium">{testimonial.location}</p>
            </div>
        </div>
    );
});

TestimonialCard.displayName = 'TestimonialCard';
