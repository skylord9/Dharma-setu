import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'motion/react';

const DESKTOP_PARTICLE_COUNT = 16;
const MOBILE_PARTICLE_COUNT = 6;

const DESKTOP_ORBS = [
  { size: '60%', x: '-15%', y: '-15%', color1: 'rgba(212,175,55,0.08)', color2: 'rgba(234,88,12,0.04)', delay: 0, dur: 22 },
  { size: '70%', x: '45%',  y: '25%',  color1: 'rgba(184,134,11,0.06)', color2: 'rgba(212,175,55,0.04)', delay: 4, dur: 28 },
  { size: '50%', x: '15%',  y: '65%',  color1: 'rgba(107,23,23,0.04)',  color2: 'rgba(212,175,55,0.05)', delay: 8, dur: 25 },
];

const MOBILE_ORBS = [
  { size: '75%', x: '-10%', y: '-10%', color1: 'rgba(212,175,55,0.06)', color2: 'rgba(234,88,12,0.03)', delay: 0, dur: 30 },
];

export const AnimatedBackground = () => {
  const [isDesktop, setIsDesktop] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const desktopMedia = window.matchMedia('(min-width: 768px)');
    const motionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');

    setIsDesktop(desktopMedia.matches);
    setPrefersReducedMotion(motionMedia.matches);

    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    desktopMedia.addEventListener('change', onDesktopChange);
    motionMedia.addEventListener('change', onMotionChange);

    if (!desktopMedia.matches || motionMedia.matches) {
      return () => {
        desktopMedia.removeEventListener('change', onDesktopChange);
        motionMedia.removeEventListener('change', onMotionChange);
      };
    }

    let raf: number;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setMouse({
          x: (e.clientX / window.innerWidth - 0.5) * 16,
          y: (e.clientY / window.innerHeight - 0.5) * 16,
        });
      });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      desktopMedia.removeEventListener('change', onDesktopChange);
      motionMedia.removeEventListener('change', onMotionChange);
      cancelAnimationFrame(raf);
    };
  }, []);

  const particleCount = prefersReducedMotion ? 0 : (isDesktop ? DESKTOP_PARTICLE_COUNT : MOBILE_PARTICLE_COUNT);

  const particles = useMemo(
    () =>
      Array.from({ length: particleCount }, (_, i) => ({
        i,
        size: Math.random() * 2.5 + 1,
        dur: Math.random() * 18 + 14,
        delay: -(Math.random() * 18),
        left: Math.random() * 100,
        type: Math.random(),
        opacity: Math.random() * 0.45 + 0.15,
      })),
    [particleCount]
  );

  const activeOrbs = isDesktop ? DESKTOP_ORBS : MOBILE_ORBS;

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
      style={{
        background: 'radial-gradient(ellipse at 50% 0%, #FFFDF9 0%, #FAF5ED 50%, #F5ECE0 100%)',
        contain: 'strict',
      }}
    >
      {/* Sacred geometry grid — subtle yantra wireframe pattern */}
      <div
        className="absolute inset-0 opacity-100"
        style={{
          backgroundImage:
            `linear-gradient(rgba(184,134,11,0.03) 1px, transparent 1px),
             linear-gradient(90deg, rgba(184,134,11,0.03) 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      />

      {/* Slow-rotating sacred geometry SVG overlay */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.035]">
        <svg viewBox="0 0 200 200" className="w-[120%] h-[120%] animate-slow-spin" style={{ animationDuration: '120s' }}>
          <circle cx="100" cy="100" r="95" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-amber-800" />
          <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="0.2" className="text-amber-800" strokeDasharray="2 4" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeWidth="0.2" className="text-amber-700" />
          <polygon points="100,20 180,140 20,140" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-amber-800" />
          <polygon points="100,180 20,60 180,60" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-amber-700" />
          <line x1="100" y1="5" x2="100" y2="195" stroke="currentColor" strokeWidth="0.1" className="text-amber-800" opacity="0.5" />
          <line x1="5" y1="100" x2="195" y2="100" stroke="currentColor" strokeWidth="0.1" className="text-amber-800" opacity="0.5" />
        </svg>
      </div>

      {/* Nebula-colored Plasma Orbs */}
      {activeOrbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: orb.size,
            height: orb.size,
            left: orb.x,
            top: orb.y,
            background: `radial-gradient(circle, ${orb.color1} 0%, ${orb.color2} 40%, transparent 70%)`,
            filter: isDesktop ? 'blur(80px)' : 'blur(40px)',
            willChange: prefersReducedMotion ? 'auto' : 'transform, opacity',
          }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.6 }
              : {
                  x: isDesktop ? [0, 25 + i * 8, 0] : 0,
                  y: isDesktop ? [0, -(20 + i * 6), 0] : 0,
                  scale: [1, 1.06, 1],
                  opacity: [0.5, 0.8, 0.5],
                }
          }
          transition={{
            duration: orb.dur,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: orb.delay,
          }}
        />
      ))}

      {/* Star Constellation Particle Field */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={isDesktop ? { x: mouse.x * -0.15, y: mouse.y * -0.15 } : {}}
        transition={{ type: 'spring', stiffness: 25, damping: 25 }}
      >
        {particles.map(({ i, size, dur, delay, left, type, opacity }) => {
          const isGold = type > 0.4;
          const isSaffron = type > 0.15 && type <= 0.4;
          const color = isGold
            ? `rgba(212,175,55,${opacity * 0.7})`
            : isSaffron
              ? `rgba(234,88,12,${opacity * 0.6})`
              : `rgba(107,23,23,${opacity * 0.4})`;
          const glowColor = isGold
            ? `rgba(212,175,55,${opacity * 0.4})`
            : isSaffron
              ? `rgba(234,88,12,${opacity * 0.3})`
              : `rgba(107,23,23,${opacity * 0.2})`;

          return (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: size,
                height: size,
                left: `${left}%`,
                top: '105%',
                background: `radial-gradient(circle, ${color} 0%, transparent 100%)`,
                boxShadow: `0 0 ${size * 3}px ${glowColor}`,
                willChange: 'transform, opacity',
              }}
              animate={{
                y: ['0vh', '-115vh'],
                x: [0, (i % 2 === 0 ? 20 : -20), 0],
                opacity: [0, opacity * 2, opacity * 1.5, 0],
              }}
              transition={{
                duration: dur,
                repeat: Infinity,
                ease: 'linear',
                delay,
              }}
            />
          );
        })}
      </motion.div>

      {/* Holographic mouse-reactive sheen (desktop only) */}
      {isDesktop && (
        <motion.div
          className="absolute pointer-events-none rounded-full"
          style={{
            width: '40vw',
            height: '40vw',
            background: 'radial-gradient(circle, rgba(245,158,11,0.02) 0%, transparent 60%)',
            filter: 'blur(40px)',
          }}
          animate={{
            x: `calc(${50 + mouse.x * 2}vw - 20vw)`,
            y: `calc(${50 + mouse.y * 2}vh - 20vw)`,
          }}
          transition={{ type: 'spring', stiffness: 20, damping: 30 }}
        />
      )}

      {/* Top subtle vignette */}
      <div
        className="absolute inset-x-0 top-0 h-28 pointer-events-none"
        style={{ background: 'linear-gradient(to bottom, rgba(8,8,16,0.5), transparent)' }}
      />

      {/* Bottom vignette */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(8,8,16,0.5), transparent)' }}
      />
    </div>
  );
};
