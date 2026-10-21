import React, { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { useModal } from '../contexts/ModalContext';
import { Icon } from './Icon';
import type { I18nContent } from '../types';

interface ExploreViewProps {
  t: I18nContent;
}

const staggerContainer = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.1,
    },
  },
};

const cardVariant = {
  hidden: { opacity: 0, y: 32, scale: 0.94, filter: 'blur(4px)' },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring' as const, stiffness: 300, damping: 24 },
  },
};

interface ExploreItem {
  title: string;
  description: string;
  icon: string;
  path?: string;
  action?: () => void;
  colorClass: string;
  bgFrom: string;
  bgTo: string;
  borderColor: string;
  glowColor: string;
  emoji: string;
}

export const ExploreView: React.FC<ExploreViewProps> = ({ t }) => {
  const { openModal } = useModal();
  const navigateHash = (path: string) => {
    window.location.hash = path;
  };
  const gridRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const isGridVisible = useInView(gridRef, { once: true, amount: 0.1 });
  const isHeaderVisible = useInView(headerRef, { once: true, amount: 0.5 });

  const items: ExploreItem[] = [
    {
      title: 'Teertha Yatra',
      description: 'Explore the 12 Jyotirlingas, state sanctuaries, and plan holy pilgrimages.',
      icon: 'compass',
      path: '/yatras',
      colorClass: 'text-blue-700',
      bgFrom: '#EFF6FF',
      bgTo: '#EEF2FF',
      borderColor: 'rgba(147,197,253,0.5)',
      glowColor: 'rgba(59,130,246,0.15)',
      emoji: '🗺️',
    },
    {
      title: 'Dharma Gurukul',
      description: 'Read the ancient scriptures, Vedas, and consult the AI Guru.',
      icon: 'book-open',
      path: '/knowledge',
      colorClass: 'text-orange-700',
      bgFrom: '#FFF7ED',
      bgTo: '#FFFBEB',
      borderColor: 'rgba(253,186,116,0.5)',
      glowColor: 'rgba(234,88,12,0.15)',
      emoji: '📖',
    },
    {
      title: 'Mantra Yoga & Japa',
      description: 'Chant divine mantras with Japa mala tracking, streaks & punya points.',
      icon: 'om',
      path: '/chantingZone',
      colorClass: 'text-amber-700',
      bgFrom: '#FFFBEB',
      bgTo: '#FEF9C3',
      borderColor: 'rgba(252,211,77,0.5)',
      glowColor: 'rgba(234,179,8,0.15)',
      emoji: '📿',
    },
    {
      title: 'Chakra Sanctuary',
      description: 'Balance your life energy centers with specialized chakra meditations.',
      icon: 'lotus',
      path: '/chakraSanctuary',
      colorClass: 'text-emerald-700',
      bgFrom: '#F0FDF4',
      bgTo: '#ECFDF5',
      borderColor: 'rgba(110,231,183,0.5)',
      glowColor: 'rgba(16,185,129,0.15)',
      emoji: '🧘',
    },
    {
      title: 'Satsang Community',
      description: 'Discuss spiritual paths, ask questions, and share sacred thoughts.',
      icon: 'users',
      path: '/satsang',
      colorClass: 'text-rose-700',
      bgFrom: '#FFF1F2',
      bgTo: '#FDF2F8',
      borderColor: 'rgba(251,207,232,0.6)',
      glowColor: 'rgba(225,29,72,0.12)',
      emoji: '🙏',
    },
    {
      title: 'Dharma Mart',
      description: 'Procure pure, lab-tested, temple-sourced pooja essentials.',
      icon: 'shopping-bag',
      path: '/mart',
      colorClass: 'text-teal-700',
      bgFrom: '#F0FDFA',
      bgTo: '#ECFEFF',
      borderColor: 'rgba(94,234,212,0.5)',
      glowColor: 'rgba(13,148,136,0.15)',
      emoji: '🪔',
    },
    {
      title: 'Divya Marga',
      description: 'Embark on specialized spiritual growth and activity tracks.',
      icon: 'star',
      path: '/divyaMarga',
      colorClass: 'text-indigo-700',
      bgFrom: '#EEF2FF',
      bgTo: '#F5F3FF',
      borderColor: 'rgba(165,180,252,0.5)',
      glowColor: 'rgba(99,102,241,0.15)',
      emoji: '✨',
    },
    {
      title: 'Dharma Uddhar',
      description: 'Participate in rebuilding or restoring historical, neglected temples.',
      icon: 'heart-hand',
      path: '/restorationSanctuary',
      colorClass: 'text-violet-700',
      bgFrom: '#F5F3FF',
      bgTo: '#FDF4FF',
      borderColor: 'rgba(196,181,253,0.5)',
      glowColor: 'rgba(124,58,237,0.15)',
      emoji: '🏛️',
    },
  ];

  return (
    <div
      className="min-h-screen py-10 px-4 md:px-8 relative"
      style={{
        background: 'linear-gradient(160deg, #FFFBF5 0%, #FBF7F0 50%, #F7F3EC 100%)',
        backgroundImage: `
          radial-gradient(circle at 20% 20%, rgba(212,168,83,0.06) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, rgba(200,89,10,0.05) 0%, transparent 50%)
        `,
      }}
    >
      {/* Subtle kolam background */}
      <div className="absolute inset-0 bg-kolam opacity-40 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          ref={headerRef}
          className="mb-12 text-center md:text-left"
          initial={{ opacity: 0, y: 24 }}
          animate={isHeaderVisible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-3 justify-center md:justify-start mb-3">
            {/* Decorative Om */}
            <motion.span
              className="text-2xl"
              style={{
                background: 'linear-gradient(135deg, #c8590a, #d4a853)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              ॐ
            </motion.span>
            <h1
              className="text-3xl md:text-5xl font-bold font-heading text-stone-800"
              style={{ letterSpacing: '-0.02em' }}
            >
              Explore Dharma Setu
            </h1>
          </div>
          <p className="text-stone-500 mt-1 max-w-xl mx-auto md:mx-0 leading-relaxed">
            Access the wider spiritual infrastructure — chants, scriptures, communities, and sacred commerce.
          </p>
          {/* Decorative line */}
          <motion.div
            className="mt-5 h-px rounded-full mx-auto md:mx-0"
            style={{
              background: 'linear-gradient(90deg, rgba(200,89,10,0.4), rgba(212,168,83,0.2), transparent)',
              maxWidth: 300,
            }}
            initial={{ width: 0 }}
            animate={isHeaderVisible ? { width: '100%' } : {}}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
          />
        </motion.div>

        {/* Grid */}
        <motion.div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          variants={staggerContainer}
          initial="hidden"
          animate={isGridVisible ? 'show' : 'hidden'}
        >
          {items.map((item) => (
            <ExploreCard
              key={item.title}
              item={item}
              onClick={() => item.action ? item.action() : item.path && navigateHash(item.path)}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
};

/* ─── Individual Explore Card ─────────────────────────────────────────── */

const ExploreCard = ({
  item,
  onClick,
}: { item: ExploreItem; onClick: () => void }) => {
  return (
    <motion.div
      variants={cardVariant}
      onClick={onClick}
      className="relative rounded-2xl overflow-hidden cursor-pointer group"
      style={{
        background: `linear-gradient(145deg, ${item.bgFrom} 0%, ${item.bgTo} 100%)`,
        border: `1.5px solid ${item.borderColor}`,
        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        minHeight: 180,
      }}
      whileHover={{
        y: -6,
        scale: 1.02,
        boxShadow: `0 20px 50px ${item.glowColor}, 0 4px 16px rgba(0,0,0,0.06)`,
        borderColor: item.borderColor.replace('0.5', '0.9'),
      }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
    >
      {/* Hover shimmer sweep */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 pointer-events-none"
        initial={{ x: '-150%' }}
        whileHover={{ x: '250%' }}
        transition={{ duration: 0.6, ease: 'easeInOut' }}
      />

      {/* Glow spot on hover */}
      <motion.div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        style={{
          background: `radial-gradient(circle at 30% 30%, ${item.glowColor}, transparent 60%)`,
        }}
        transition={{ duration: 0.3 }}
      />

      <div className="relative z-10 p-6 flex flex-col h-full">
        {/* Icon */}
        <motion.div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center bg-white/80 shadow-sm mb-4 ${item.colorClass}`}
          style={{ border: `1.5px solid ${item.borderColor}` }}
          whileHover={{ scale: 1.12, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
        >
          <Icon name={item.icon as any} className="w-5 h-5" />
        </motion.div>

        {/* Title */}
        <h3 className="text-lg font-bold font-serif text-stone-800 leading-tight mb-2">
          {item.title}
        </h3>

        {/* Description */}
        <p className="text-[13px] text-stone-500 leading-relaxed line-clamp-2 flex-1">
          {item.description}
        </p>

        {/* Enter arrow */}
        <motion.div
          className={`flex items-center gap-1.5 mt-4 text-xs font-bold uppercase tracking-wider ${item.colorClass}`}
          initial={{ x: 0 }}
          whileHover={{ x: 4 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        >
          <span>Enter</span>
          <motion.div
            animate={{ x: [0, 3, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Icon name="chevron-right" className="w-3.5 h-3.5" />
          </motion.div>
        </motion.div>
      </div>

      {/* Large emoji watermark */}
      <motion.span
        className="absolute bottom-2 right-3 text-4xl opacity-[0.06] pointer-events-none select-none group-hover:opacity-[0.12] transition-opacity duration-500"
        style={{ filter: 'grayscale(1)' }}
      >
        {item.emoji}
      </motion.span>
    </motion.div>
  );
};
