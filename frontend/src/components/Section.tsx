
import React, { useRef } from 'react';
import { useInView } from '../hooks/useInView';

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  id: string;
  onViewAll?: () => void;
  viewAllText?: string;
}

export const Section = ({ title, icon, children, id, onViewAll, viewAllText }: SectionProps) => {
  const titleRef = useRef<HTMLDivElement>(null);
  const isVisible = useInView(titleRef as React.RefObject<Element>, { once: true, threshold: 0.5 });

  return (
    <section id={id} className="py-16 md:py-24 relative">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div
            ref={titleRef}
            className={`flex items-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            {/* Sacred round medallion icon container */}
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#801C1C] to-[#4A0E0E] text-amber-300 mr-4 shadow-md border border-amber-400/40 flex items-center justify-center flex-shrink-0">
              {icon}
            </div>
            <div>
              <h2 className="font-cormorant text-3xl md:text-5xl font-bold text-[#3B0F0F] tracking-tight leading-none">{title}</h2>
              {/* Sacred Golden Lotus Filigree Divider */}
              <div className="flex items-center gap-2 mt-2.5">
                <div className="h-px w-12 bg-gradient-to-r from-amber-600 to-amber-400" />
                <span className="text-[10px] text-amber-700">🪷</span>
                <div className="h-px w-8 bg-gradient-to-r from-amber-400 to-transparent" />
              </div>
            </div>
          </div>
          {onViewAll && viewAllText && (
            <button
              onClick={onViewAll}
              className="group flex items-center gap-2 text-[#6B1717] hover:text-[#801C1C] font-serif font-semibold transition-colors text-sm md:text-base pb-1 cursor-pointer"
            >
              <span className="border-b border-[#B8860B]/40 group-hover:border-[#6B1717] pb-0.5 transition-colors">{viewAllText}</span>
              <span className="text-amber-700 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
            </button>
          )}
        </div>
        <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {children}
        </div>
      </div>
    </section>
  );
};
