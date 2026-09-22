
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
            {/* Hexagonal icon container with inner glow */}
            <div className="p-3 bg-primary/10 rounded-xl text-primary mr-4 shadow-[0_0_15px_rgba(245,158,11,0.1)] border border-primary/20 relative overflow-hidden">
              {icon}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
            </div>
            <div>
              <h2 className="text-3xl md:text-5xl font-bold text-ink tracking-tight leading-none" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>{title}</h2>
              {/* Animated neon beam underline */}
              <div className="flex items-center gap-2 mt-3">
                <div className="h-[2px] w-12 bg-gradient-to-r from-primary to-accent rounded-full shadow-[0_0_10px_rgba(245,158,11,0.4)]" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary/60 shadow-[0_0_6px_rgba(245,158,11,0.3)]" />
                <div className="h-[1px] w-8 bg-gradient-to-r from-accent/40 to-transparent rounded-full" />
              </div>
            </div>
          </div>
          {onViewAll && viewAllText && (
            <button
              onClick={onViewAll}
              className="group flex items-center gap-2 text-text-muted font-medium hover:text-primary transition-colors text-sm md:text-base"
            >
              <span className="border-b border-white/10 group-hover:border-primary/50 pb-0.5 transition-colors">{viewAllText}</span>
              <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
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
