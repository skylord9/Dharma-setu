import React from 'react';

/**
 * Heritage SVG Icons — temple architecture-inspired iconography
 * These replace generic Lucide icons in navigation and sacred contexts.
 * Designed to feel like temple carvings, not flat UI icons.
 */

interface HeritageIconProps {
  className?: string;
  size?: number;
}

/** Gopuram — temple tower silhouette, used for "Temples" nav */
export const GopuramIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Base */}
    <rect x="4" y="19" width="16" height="3" rx="0.5" />
    {/* Temple body */}
    <rect x="6" y="13" width="12" height="6" rx="0.5" />
    {/* Middle tier */}
    <rect x="7" y="9" width="10" height="4" rx="0.5" />
    {/* Upper tier */}
    <rect x="8" y="6" width="8" height="3" rx="0.5" />
    {/* Shikhara (crown) */}
    <path d="M10 6 L12 2 L14 6" />
    {/* Kalash on top */}
    <circle cx="12" cy="2" r="0.8" fill="currentColor" />
    {/* Door */}
    <path d="M10 22 L10 17 Q12 15.5 14 17 L14 22" />
  </svg>
);

/** Deepam — oil lamp, used for "Poojas" / sacred actions */
export const DeepamIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Flame */}
    <path d="M12 3 Q14 6 13 8 Q14 7 14.5 8.5 Q14 10.5 12 11 Q10 10.5 9.5 8.5 Q10 7 11 8 Q10 6 12 3Z" fill="currentColor" opacity="0.9" stroke="none" />
    {/* Lamp body */}
    <path d="M8 14 Q8 11 12 11 Q16 11 16 14" />
    {/* Oil reservoir */}
    <ellipse cx="12" cy="14" rx="5" ry="1.5" />
    {/* Stand */}
    <path d="M10 15.5 L10 18 Q10 19 12 19 Q14 19 14 18 L14 15.5" />
    {/* Base */}
    <ellipse cx="12" cy="19" rx="3.5" ry="1" />
    {/* Wick glow */}
    <circle cx="12" cy="7" r="2.5" fill="currentColor" opacity="0.08" stroke="none" />
  </svg>
);

/** Kalash — sacred water pot, used for "Bookings" / auspicious actions */
export const KalashIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Coconut on top */}
    <circle cx="12" cy="5" r="2.5" />
    {/* Mango leaves */}
    <path d="M9.5 5.5 Q7 3 6 5" />
    <path d="M14.5 5.5 Q17 3 18 5" />
    {/* Pot mouth */}
    <ellipse cx="12" cy="8" rx="3.5" ry="0.8" />
    {/* Pot neck */}
    <path d="M8.5 8 Q8 9 8.5 10" />
    <path d="M15.5 8 Q16 9 15.5 10" />
    {/* Pot body */}
    <path d="M8.5 10 Q7 13 7.5 16 Q8 19 12 20 Q16 19 16.5 16 Q17 13 15.5 10" />
    {/* Decorative band */}
    <path d="M8.8 13 Q12 14 15.2 13" />
  </svg>
);

/** Shankh — conch shell, used for notifications / alerts */
export const ShankhIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M15 4 Q20 6 19 12 Q18 16 14 18 Q12 19 10 18.5 Q7 17 6 14 Q5 11 7 8 Q9 5 12 5 Q14 5 15 4Z" />
    {/* Spiral inside */}
    <path d="M14 7 Q16 8 15.5 11 Q15 13 13 14 Q11 14.5 10 13.5 Q9 12 10 10 Q11 9 12 9.5" />
    {/* Opening */}
    <path d="M10 18.5 L9 21 Q10 22 12 21.5 L14 18" />
  </svg>
);

/** Chakra — Sudarshana Chakra / wheel, used for "Explore" / progress */
export const ChakraIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    {/* Spokes */}
    <line x1="12" y1="3" x2="12" y2="8" />
    <line x1="12" y1="16" x2="12" y2="21" />
    <line x1="3" y1="12" x2="8" y2="12" />
    <line x1="16" y1="12" x2="21" y2="12" />
    <line x1="5.6" y1="5.6" x2="9.2" y2="9.2" />
    <line x1="14.8" y1="14.8" x2="18.4" y2="18.4" />
    <line x1="5.6" y1="18.4" x2="9.2" y2="14.8" />
    <line x1="14.8" y1="9.2" x2="18.4" y2="5.6" />
  </svg>
);

/** Trishul — trident, used for spiritual power / deity actions */
export const TrishulIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Center prong */}
    <line x1="12" y1="2" x2="12" y2="22" />
    {/* Left prong */}
    <path d="M12 8 Q8 6 7 3" />
    {/* Right prong */}
    <path d="M12 8 Q16 6 17 3" />
    {/* Prong tips */}
    <circle cx="7" cy="3" r="0.6" fill="currentColor" />
    <circle cx="12" cy="2" r="0.6" fill="currentColor" />
    <circle cx="17" cy="3" r="0.6" fill="currentColor" />
    {/* Decorative band */}
    <path d="M10.5 10 Q12 11 13.5 10" />
  </svg>
);

/** Verified Seal — wax-seal motif with temple silhouette for trust badges */
export const VerifiedSealIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    {/* Outer scalloped seal border */}
    <path
      d="M12 1 L13.5 3.5 L16.2 2.5 L16.5 5.3 L19.3 5.7 L18.4 8.4 L21 10 L19.2 12 L21 14 L18.4 15.6 L19.3 18.3 L16.5 18.7 L16.2 21.5 L13.5 20.5 L12 23 L10.5 20.5 L7.8 21.5 L7.5 18.7 L4.7 18.3 L5.6 15.6 L3 14 L4.8 12 L3 10 L5.6 8.4 L4.7 5.7 L7.5 5.3 L7.8 2.5 L10.5 3.5 Z"
      fill="currentColor"
      opacity="0.12"
      stroke="currentColor"
      strokeWidth="0.8"
    />
    {/* Inner circle */}
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1" fill="none" />
    {/* Checkmark */}
    <path d="M9 12 L11 14 L15.5 9.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Home — simplified temple front for home nav */
export const HomeTempleIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Roof */}
    <path d="M3 12 L12 4 L21 12" />
    {/* Walls */}
    <path d="M5 12 L5 20 L19 20 L19 12" />
    {/* Door arch */}
    <path d="M10 20 L10 15 Q12 13 14 15 L14 20" />
    {/* Small kalash on roof peak */}
    <circle cx="12" cy="3.5" r="0.8" fill="currentColor" />
  </svg>
);

/** User / Devotee — simplified profile icon */
export const DevoteeIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M5 20 Q5 15 12 15 Q19 15 19 20" />
    {/* Tilak mark */}
    <line x1="12" y1="5" x2="12" y2="6.5" strokeWidth="1" opacity="0.5" />
  </svg>
);

/** Swastik — Sacred Vedic Swastika icon with 4 bindu dots */
export const SwastikIcon = ({ className = '', size = 24 }: HeritageIconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Center cross */}
    <line x1="12" y1="4" x2="12" y2="20" />
    <line x1="4" y1="12" x2="20" y2="12" />
    {/* Clockwise arms */}
    <line x1="12" y1="4" x2="17" y2="4" />
    <line x1="20" y1="12" x2="20" y2="17" />
    <line x1="12" y1="20" x2="7" y2="20" />
    <line x1="4" y1="12" x2="4" y2="7" />
    {/* 4 Sacred Bindu Dots */}
    <circle cx="8" cy="8" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="16" cy="8" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="16" cy="16" r="0.8" fill="currentColor" stroke="none" />
    <circle cx="8" cy="16" r="0.8" fill="currentColor" stroke="none" />
  </svg>
);
