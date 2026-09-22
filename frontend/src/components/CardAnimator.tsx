import React, { useRef, useState, useCallback } from 'react';
import { useInView } from '../hooks/useInView';
import { motion, useSpring, useMotionValue, useTransform } from 'motion/react';

interface CardAnimatorProps {
  children: React.ReactNode;
  /** Stagger delay in seconds (set by parent for sequential reveals) */
  delay?: number;
  /** Disable 3D tilt (e.g. on touch-only devices) */
  noTilt?: boolean;
}

export const CardAnimator = ({ children, delay = 0, noTilt = false }: CardAnimatorProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isVisible = useInView(ref as React.RefObject<Element>, { once: true, threshold: 0.08 });
  const [isHovered, setIsHovered] = useState(false);

  /* ── spring motion values for tilt ── */
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springConfig = { stiffness: 260, damping: 22 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);

  /* ── derived transforms ── */
  const rotateX = useTransform(springY, [-0.5, 0.5], ['8deg', '-8deg']);
  const rotateY = useTransform(springX, [-0.5, 0.5], ['-8deg', '8deg']);

  /* Glare: radial that tracks cursor */
  const glareX = useTransform(springX, [-0.5, 0.5], ['80%', '20%']);
  const glareY = useTransform(springY, [-0.5, 0.5], ['80%', '20%']);
  const glareOpacity = useTransform(springX, [-0.5, 0.5], [0, noTilt ? 0 : 0.55]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (noTilt || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  }, [noTilt, rawX, rawY]);

  const handleMouseEnter = useCallback(() => setIsHovered(true), []);
  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <motion.div
      ref={ref}
      className="relative h-full text-left"
      style={{
        perspective: 1000,
        transformStyle: 'preserve-3d',
        rotateX: !noTilt && isHovered ? rotateX : 0,
        rotateY: !noTilt && isHovered ? rotateY : 0,
      }}
      /* Entrance */
      initial={{ opacity: 0, y: 28, scale: 0.95, filter: 'blur(4px)' }}
      animate={
        isVisible
          ? { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }
          : { opacity: 0, y: 28, scale: 0.95, filter: 'blur(4px)' }
      }
      transition={{
        opacity:  { duration: 0.5, ease: [0.16, 1, 0.3, 1], delay },
        y:        { type: 'spring', stiffness: 280, damping: 24, delay },
        scale:    { type: 'spring', stiffness: 280, damping: 24, delay },
        filter:   { duration: 0.45, delay },
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Card content lifted in Z */}
      <motion.div
        className="h-full w-full"
        animate={{ translateZ: isHovered && !noTilt ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}

        {/* ── Dynamic glare spot ── */}
        {!noTilt && (
          <motion.div
            className="absolute inset-0 pointer-events-none rounded-3xl overflow-hidden"
            style={{ zIndex: 50 }}
          >
            <motion.div
              className="absolute"
              style={{
                width: '220%',
                height: '220%',
                left: glareX,
                top: glareY,
                transform: 'translate(-50%, -50%)',
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.55) 0%, transparent 55%)',
                opacity: isHovered ? glareOpacity : 0,
                mixBlendMode: 'overlay',
                transition: 'opacity 0.25s ease',
              }}
            />
          </motion.div>
        )}

        {/* ── Edge highlight on hover ── */}
        <motion.div
          className="absolute inset-0 rounded-3xl pointer-events-none"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%)',
            opacity: isHovered ? 1 : 0,
            transition: 'opacity 0.3s ease',
            zIndex: 49,
          }}
        />
      </motion.div>
    </motion.div>
  );
};
