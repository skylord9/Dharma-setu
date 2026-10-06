import React, { useState } from 'react';
import { motion } from 'motion/react';

export interface DharmaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  customSize?: number;
  showGlow?: boolean;
  animate?: boolean;
  className?: string;
  onClick?: () => void;
  variant?: 'official' | 'vector';
}

const sizeMap = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 56,
  xl: 72,
};

export const DharmaLogo: React.FC<DharmaLogoProps> = ({
  size = 'md',
  customSize,
  showGlow = true,
  animate = true,
  className = '',
  onClick,
  variant = 'official',
}) => {
  const [imageError, setImageError] = useState(false);
  const pixelSize = customSize || sizeMap[size] || 44;

  const showOfficialImage = variant === 'official' && !imageError;

  return (
    <div
      onClick={onClick}
      style={{ width: pixelSize, height: pixelSize }}
      className={`relative inline-flex items-center justify-center flex-shrink-0 select-none group ${
        onClick ? 'cursor-pointer' : ''
      } ${className}`}
    >
      {/* Sacred Corona Radiance Glow */}
      {showGlow && (
        <div
          className="absolute inset-0 rounded-full pointer-events-none filter blur-md opacity-40 group-hover:opacity-75 transition-opacity duration-700"
          style={{
            background:
              'radial-gradient(circle, rgba(212, 168, 83, 0.7) 0%, rgba(184, 51, 42, 0.3) 60%, transparent 80%)',
            transform: 'scale(1.35)',
          }}
        />
      )}

      {/* Rotating Outer Celestial Rays (Chakra / Sunburst) */}
      <motion.svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full pointer-events-none text-[#D4AF37] opacity-65 group-hover:opacity-100 transition-opacity"
        animate={animate ? { rotate: 360 } : undefined}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
      >
        <defs>
          <linearGradient id="dharmaGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9E498" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#AA7A1E" />
          </linearGradient>
          <linearGradient id="dharmaCoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#801C1C" />
            <stop offset="60%" stopColor="#4A0E0E" />
            <stop offset="100%" stopColor="#2A0505" />
          </linearGradient>
        </defs>

        {/* 12 Outer Celestial Rays */}
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="50"
            y1="5"
            x2="50"
            y2="12"
            stroke="url(#dharmaGoldGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}

        {/* Outer Fine Dotted Ring */}
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          stroke="url(#dharmaGoldGrad)"
          strokeWidth="1.2"
          strokeDasharray="2.5 3.5"
          opacity="0.8"
        />
      </motion.svg>

      {/* Official Emblem: Features the Temple, Crystal Lotus, and Sacred Swastik */}
      {showOfficialImage ? (
        <div
          className="relative w-[78%] h-[78%] rounded-full overflow-hidden border border-[#D4AF37]/80 shadow-md bg-[#161616] flex items-center justify-center transform transition-transform duration-500 group-hover:scale-105"
        >
          <img
            src="/logo-premium.jpg"
            alt="Dharma Setu Emblem"
            className="w-full h-full object-cover transform scale-110"
            onError={() => setImageError(true)}
            loading="eager"
          />
        </div>
      ) : (
        /* Vector Medallion with Sacred Lotus & Authentic Vedic Swastik (卐) */
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full transform transition-transform duration-500 group-hover:scale-105"
        >
          {/* Core Base Disc */}
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="url(#dharmaCoreGrad)"
            stroke="url(#dharmaGoldGrad)"
            strokeWidth="2.5"
            className="shadow-inner"
          />

          {/* Inner Concentric Golden Ring */}
          <circle
            cx="50"
            cy="50"
            r="31"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="0.8"
            opacity="0.6"
          />

          {/* Sacred Lotus Petals Foundation */}
          <g transform="translate(50, 52) scale(0.92)" textAnchor="middle">
            {/* Base Calyx */}
            <path
              d="M -14 6 C -10 12, 10 12, 14 6 C 8 10, -8 10, -14 6 Z"
              fill="#D4AF37"
              opacity="0.85"
            />
            {/* Outer Petals */}
            <path
              d="M 0 5 C -18 3, -22 -10, -11 -16 C -7 -10, -3 0, 0 5 Z"
              fill="url(#dharmaGoldGrad)"
              opacity="0.9"
            />
            <path
              d="M 0 5 C 18 3, 22 -10, 11 -16 C 7 -10, 3 0, 0 5 Z"
              fill="url(#dharmaGoldGrad)"
              opacity="0.9"
            />
          </g>

          {/* Authentic Vedic Swastik (卐) with 4 Sacred Bindus at Center */}
          <g
            stroke="#FFF5DC"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            transform="translate(50, 48) scale(0.75)"
          >
            {/* Vertical & Horizontal Cross */}
            <path d="M 0 -15 L 0 15" />
            <path d="M -15 0 L 15 0" />
            {/* Clockwise Arms */}
            <path d="M 0 -15 L 12 -15" />
            <path d="M 15 0 L 15 12" />
            <path d="M 0 15 L -12 15" />
            <path d="M -15 0 L -15 -12" />

            {/* 4 Sacred Bindus */}
            <circle cx="7" cy="-7" r="1.8" fill="#FCE38A" stroke="none" />
            <circle cx="7" cy="7" r="1.8" fill="#FCE38A" stroke="none" />
            <circle cx="-7" cy="7" r="1.8" fill="#FCE38A" stroke="none" />
            <circle cx="-7" cy="-7" r="1.8" fill="#FCE38A" stroke="none" />
          </g>
        </svg>
      )}
    </div>
  );
};
