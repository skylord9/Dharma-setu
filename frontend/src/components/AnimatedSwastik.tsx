import React from 'react';
import { motion } from 'motion/react';

interface AnimatedSwastikProps {
  size?: number;
}

/**
 * AnimatedSwastik — Ultra-visible, vibrant Vedic Swastika (卐)
 * Uses direct solid gold hex colors (#F59E0B / #FCD34D) to guarantee 100% visibility
 * across all browsers without SVG gradient ID lookup failures.
 */
const drawEase = [0.16, 1, 0.3, 1] as const;

export const AnimatedSwastik: React.FC<AnimatedSwastikProps> = ({ size = 140 }) => {
  return (
    <div className="relative flex items-center justify-center select-none w-48 h-48 sm:w-56 sm:h-56">
      {/* ── Layer 1: Vivid Golden Glow Backlight ── */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size * 1.4,
          height: size * 1.4,
          background:
            'radial-gradient(circle, rgba(245,158,11,0.6) 0%, rgba(217,119,6,0.3) 50%, transparent 75%)',
          filter: 'blur(16px)',
        }}
        animate={{
          scale: [0.92, 1.15, 0.92],
          opacity: [0.7, 1, 0.7],
        }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* ── Layer 2: Outer Rotating Mandala Circle ── */}
      <motion.svg
        className="absolute pointer-events-none"
        width={size * 1.5}
        height={size * 1.5}
        viewBox="0 0 200 200"
        fill="none"
        animate={{ rotate: 360 }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      >
        <circle cx="100" cy="100" r="90" stroke="#F59E0B" strokeWidth="2" strokeOpacity="0.4" strokeDasharray="6 8" />
        <circle cx="100" cy="100" r="75" stroke="#FCD34D" strokeWidth="1" strokeOpacity="0.5" />
      </motion.svg>

      {/* ── Layer 3: Main Swastika SVG with Ritualistic Sacred Drawing ── */}
      <motion.svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        className="relative z-20 drop-shadow-[0_0_20px_rgba(245,158,11,0.9)]"
        animate={{ scale: [1, 1.025, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1.4 }}
      >
        {/* Vertical Axis (Drawn first) */}
        <motion.line
          x1="50" y1="10" x2="50" y2="90"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: drawEase }}
        />
        <motion.line
          x1="50" y1="10" x2="50" y2="90"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: drawEase }}
        />

        {/* Horizontal Axis */}
        <motion.line
          x1="10" y1="50" x2="90" y2="50"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: drawEase }}
        />
        <motion.line
          x1="10" y1="50" x2="90" y2="50"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, ease: drawEase }}
        />

        {/* Top-Right Clockwise Arm */}
        <motion.line
          x1="50" y1="10" x2="86" y2="10"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.45, ease: drawEase }}
        />
        <motion.line
          x1="50" y1="10" x2="86" y2="10"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.45, ease: drawEase }}
        />

        {/* Bottom-Right Clockwise Arm */}
        <motion.line
          x1="90" y1="50" x2="90" y2="86"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.6, ease: drawEase }}
        />
        <motion.line
          x1="90" y1="50" x2="90" y2="86"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.6, ease: drawEase }}
        />

        {/* Bottom-Left Clockwise Arm */}
        <motion.line
          x1="50" y1="90" x2="14" y2="90"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.75, ease: drawEase }}
        />
        <motion.line
          x1="50" y1="90" x2="14" y2="90"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.75, ease: drawEase }}
        />

        {/* Top-Left Clockwise Arm */}
        <motion.line
          x1="10" y1="50" x2="10" y2="14"
          stroke="#F59E0B" strokeWidth="9" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.9, ease: drawEase }}
        />
        <motion.line
          x1="10" y1="50" x2="10" y2="14"
          stroke="#FFFBEB" strokeWidth="4" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.9, ease: drawEase }}
        />

        {/* 4 Sacred Bindu Dots (Bloom into existence with spring scale) */}
        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 1.05 }}
          style={{ transformOrigin: '30px 30px' }}
        >
          <circle cx="30" cy="30" r="5" fill="#F59E0B" />
          <circle cx="30" cy="30" r="3" fill="#FFFBEB" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 1.15 }}
          style={{ transformOrigin: '70px 30px' }}
        >
          <circle cx="70" cy="30" r="5" fill="#F59E0B" />
          <circle cx="70" cy="30" r="3" fill="#FFFBEB" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 1.25 }}
          style={{ transformOrigin: '70px 70px' }}
        >
          <circle cx="70" cy="70" r="5" fill="#F59E0B" />
          <circle cx="70" cy="70" r="3" fill="#FFFBEB" />
        </motion.g>

        <motion.g
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 1.35 }}
          style={{ transformOrigin: '30px 70px' }}
        >
          <circle cx="30" cy="70" r="5" fill="#F59E0B" />
          <circle cx="30" cy="70" r="3" fill="#FFFBEB" />
        </motion.g>
      </motion.svg>
    </div>
  );
};
