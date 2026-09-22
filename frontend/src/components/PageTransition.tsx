import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

const luxuryEase = [0.16, 1, 0.3, 1] as [number, number, number, number];
const fastEase   = [0.4, 0, 1, 1]   as [number, number, number, number];

const variants = {
  initial: {
    opacity: 0,
    y: 14,
    scale: 0.992,
    filter: 'blur(3px)',
  },
  enter: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.38,
      ease: luxuryEase,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.996,
    filter: 'blur(2px)',
    transition: {
      duration: 0.22,
      ease: fastEase,
    },
  },
};

/**
 * PageTransition — wraps page content with a cinematic cross-fade+lift.
 * Drop it around your <Routes> content to get per-route transitions.
 */
export const PageTransition = ({ children }: PageTransitionProps) => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        variants={variants}
        initial="initial"
        animate="enter"
        exit="exit"
        className="w-full h-full"
        style={{ willChange: 'transform, opacity, filter' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

/* ─── Lighter variant — for sub-sections within a page ──────────────── */
export const SectionReveal = ({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1],
        delay,
      }}
    >
      {children}
    </motion.div>
  );
};
