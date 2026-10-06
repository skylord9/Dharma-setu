import React from 'react';
import { motion } from 'motion/react';

export interface DharmaLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  customSize?: number;
  showGlow?: boolean;
  animate?: boolean;
  className?: string;
  onClick?: () => void;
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
}) => {
  const pixelSize = customSize || sizeMap[size] || 44;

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
            background: 'radial-gradient(circle, rgba(212, 168, 83, 0.7) 0%, rgba(184, 51, 42, 0.3) 60%, transparent 80%)',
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

      {/* Main Core Disc with Deep Royal Maroon Gradient & Sacred Golden Bezel */}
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

        {/* 4 Cardinal Sacred Bindu Dots */}
        <circle cx="50" cy="22" r="1.5" fill="#F9E498" />
        <circle cx="50" cy="78" r="1.5" fill="#F9E498" />
        <circle cx="22" cy="50" r="1.5" fill="#F9E498" />
        <circle cx="78" cy="50" r="1.5" fill="#F9E498" />

        {/* Exquisite Sacred Lotus (Padma) Petals in Gold */}
        <g transform="translate(50, 52) scale(0.95)" textAnchor="middle">
          {/* Base Calyx */}
          <path
            d="M -14 6 C -10 12, 10 12, 14 6 C 8 10, -8 10, -14 6 Z"
            fill="#D4AF37"
            opacity="0.85"
          />

          {/* Left Outer Petal */}
          <path
            d="M 0 5 C -18 3, -22 -10, -11 -16 C -7 -10, -3 0, 0 5 Z"
            fill="url(#dharmaGoldGrad)"
            opacity="0.9"
          />

          {/* Right Outer Petal */}
          <path
            d="M 0 5 C 18 3, 22 -10, 11 -16 C 7 -10, 3 0, 0 5 Z"
            fill="url(#dharmaGoldGrad)"
            opacity="0.9"
          />

          {/* Left Inner Petal */}
          <path
            d="M 0 5 C -11 0, -14 -15, -5 -21 C -2 -14, -1 -3, 0 5 Z"
            fill="#F9E498"
            opacity="0.95"
          />

          {/* Right Inner Petal */}
          <path
            d="M 0 5 C 11 0, 14 -15, 5 -21 C 2 -14, 1 -3, 0 5 Z"
            fill="#F9E498"
            opacity="0.95"
          />

          {/* Central Supreme Petal / Flame (Jyoti) */}
          <path
            d="M 0 5 C -7 -4, -6 -23, 0 -27 C 6 -23, 7 -4, 0 5 Z"
            fill="#FFF5C2"
          />

          {/* Central Sacred Divine Bindu / Spark */}
          <circle cx="0" cy="-28.5" r="2.2" fill="#FFE17D" />
          <circle cx="0" cy="-28.5" r="1.2" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};
