import React, { useRef, useState, useEffect, useCallback } from 'react';

interface CarouselSliderProps {
    children: React.ReactNode[];
    itemClassName?: string;
    showArrows?: boolean;
    showDots?: boolean;
    ariaLabel?: string;
    gapClassName?: string;
}

export const CarouselSlider: React.FC<CarouselSliderProps> = ({
    children,
    itemClassName = 'w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[350px] shrink-0 snap-start',
    showArrows = true,
    showDots = true,
    ariaLabel = 'Carousel slider',
    gapClassName = 'gap-5 sm:gap-6',
}) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const updateScrollState = useCallback(() => {
        const el = scrollContainerRef.current;
        if (!el) return;

        const { scrollLeft, scrollWidth, clientWidth } = el;
        // Tolerances for fractional pixel rendering
        const atStart = scrollLeft <= 4;
        const atEnd = scrollLeft + clientWidth >= scrollWidth - 6;

        setCanScrollLeft(!atStart);
        setCanScrollRight(!atEnd);

        // Approximate active index based on child elements
        if (el.children.length > 0) {
            const childWidth = (el.children[0] as HTMLElement).offsetWidth || 300;
            const newIndex = Math.min(
                Math.round(scrollLeft / childWidth),
                children.length - 1
            );
            setActiveIndex(Math.max(0, newIndex));
        }
    }, [children.length]);

    useEffect(() => {
        updateScrollState();
        const el = scrollContainerRef.current;
        if (!el) return;

        el.addEventListener('scroll', updateScrollState, { passive: true });
        window.addEventListener('resize', updateScrollState);

        // Check again after fonts or images might have loaded
        const timer = setTimeout(updateScrollState, 400);

        return () => {
            el.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
            clearTimeout(timer);
        };
    }, [updateScrollState]);

    const scroll = (direction: 'left' | 'right') => {
        const el = scrollContainerRef.current;
        if (!el) return;

        const scrollAmount = el.clientWidth * 0.78;
        el.scrollBy({
            left: direction === 'left' ? -scrollAmount : scrollAmount,
            behavior: 'smooth',
        });
    };

    const scrollToIndex = (index: number) => {
        const el = scrollContainerRef.current;
        if (!el || !el.children[index]) return;

        const targetChild = el.children[index] as HTMLElement;
        el.scrollTo({
            left: targetChild.offsetLeft - el.offsetLeft,
            behavior: 'smooth',
        });
        setActiveIndex(index);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowLeft') {
            scroll('left');
        } else if (e.key === 'ArrowRight') {
            scroll('right');
        }
    };

    if (!children || children.length === 0) return null;

    return (
        <div 
            className="relative group w-full"
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="region"
            aria-label={ariaLabel}
        >
            {/* Smooth Left Start Fade Mask */}
            <div
                className={`pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-16 z-10 bg-gradient-to-r from-[#FAF5ED] via-[#FAF5ED]/80 to-transparent transition-opacity duration-300 ${
                    canScrollLeft ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
            />

            {/* Smooth Right End Fade Mask */}
            <div
                className={`pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-16 z-10 bg-gradient-to-l from-[#FAF5ED] via-[#FAF5ED]/80 to-transparent transition-opacity duration-300 ${
                    canScrollRight ? 'opacity-100' : 'opacity-0'
                }`}
                aria-hidden="true"
            />

            {/* Previous Slide Floating Arrow Button */}
            {showArrows && (
                <button
                    type="button"
                    onClick={() => scroll('left')}
                    disabled={!canScrollLeft}
                    aria-label="Previous slide"
                    className={`absolute -left-2 sm:-left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#D4AF37]/50 shadow-md text-[#6B1717] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 hover:bg-[#FAF5ED] hover:border-[#D4AF37] hover:shadow-xl cursor-pointer ${
                        canScrollLeft ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
            )}

            {/* Next Slide Floating Arrow Button */}
            {showArrows && (
                <button
                    type="button"
                    onClick={() => scroll('right')}
                    disabled={!canScrollRight}
                    aria-label="Next slide"
                    className={`absolute -right-2 sm:-right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 backdrop-blur-md border border-[#D4AF37]/50 shadow-md text-[#6B1717] flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 hover:bg-[#FAF5ED] hover:border-[#D4AF37] hover:shadow-xl cursor-pointer ${
                        canScrollRight ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                    </svg>
                </button>
            )}

            {/* The Horizontal Slide Track */}
            <div
                ref={scrollContainerRef}
                className={`flex ${gapClassName} overflow-x-auto pb-4 pt-1 px-2 sm:px-4 snap-x snap-mandatory scroll-smooth hide-scrollbar`}
                style={{
                    WebkitOverflowScrolling: 'touch',
                }}
            >
                {children.map((child, index) => (
                    <div 
                        key={index} 
                        className={itemClassName}
                    >
                        {child}
                    </div>
                ))}
                {/* Trailing spacer to ensure the last card has generous right breathing room */}
                <div className="w-4 sm:w-6 shrink-0 pointer-events-none" aria-hidden="true" />
            </div>

            {/* Pagination Dots Indicator */}
            {showDots && children.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 mt-4 sm:mt-6">
                    {children.map((_, i) => (
                        <button
                            key={i}
                            type="button"
                            onClick={() => scrollToIndex(i)}
                            aria-label={`Go to slide ${i + 1}`}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                                activeIndex === i
                                    ? 'w-6 sm:w-8 bg-[#6B1717] shadow-xs'
                                    : 'w-2 bg-[#D4AF37]/40 hover:bg-[#D4AF37]'
                            }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
