import React, { useState } from 'react';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import type { ItemImageType } from '../hooks/useItemImage';
import { Icon } from './Icon';

interface SacredImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  itemName?: string;
  itemType?: ItemImageType;
  className?: string;
  containerClassName?: string;
  onClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
  loading?: 'lazy' | 'eager';
  children?: React.ReactNode;
}

export const SacredImage: React.FC<SacredImageProps> = ({
  src,
  fallbackSrc = '',
  alt,
  itemName = 'Sacred Item',
  itemType = 'temple',
  className = '',
  containerClassName = '',
  onClick,
  loading = 'lazy',
  children,
}) => {
  const { imgSrc, status, onLoad, onError } = useImageWithFallback(src, fallbackSrc, itemName, itemType);
  const [isRendered, setIsRendered] = useState(false);

  const handleLoaded = () => {
    onLoad();
    setIsRendered(true);
  };

  const isLoaded = status === 'loaded' && isRendered;

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#1A080A] via-[#2A0E12] to-[#150608] select-none ${containerClassName}`}>
      {/* ── Sacred Shimmer Placeholder (Visible while loading) ── */}
      {!isLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-[1] pointer-events-none">
          {/* Moving golden light beam */}
          <div className="absolute inset-0 sacred-image-shimmer" />

          {/* Gentle breathing sacred emblem with golden aura (NO fast spinning) */}
          <div className="relative flex items-center justify-center">
            <div className="absolute w-14 h-14 rounded-full bg-amber-400/10 blur-md sacred-aura-pulse" />
            <div className="relative p-2.5 rounded-full bg-[#3B1216]/60 border border-amber-400/30 backdrop-blur-sm shadow-[0_0_15px_rgba(212,175,55,0.2)] sacred-emblem-breathe">
              <Icon name="lotus" className="w-6 h-6 text-[#E5B842]" />
            </div>
          </div>
        </div>
      )}

      {/* ── Actual Image with silky fade-in & scale reveal ── */}
      <img
        src={imgSrc}
        alt={alt}
        loading={loading}
        onLoad={handleLoaded}
        onError={onError}
        onClick={onClick}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover transition-all duration-700 ease-out ${
          isLoaded ? 'opacity-100 scale-100 filter-none' : 'opacity-0 scale-[1.03] blur-[2px]'
        } ${className}`}
      />

      {/* Children overlays (badges, tags, gradients, controls) */}
      {children}
    </div>
  );
};

export default SacredImage;
