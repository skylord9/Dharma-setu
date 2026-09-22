import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { IconName } from '../types';

export interface NavagrahaNode {
  id: string;
  name: string;
  sanskrit: string;
  deity: string;
  feature: string;
  icon: IconName;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  path?: string;
  action?: () => void;
}

export const NAVAGRAHA_NODES: NavagrahaNode[] = [
  {
    id: 'surya',
    name: 'Surya',
    sanskrit: 'सूर्य (Sun)',
    deity: 'Lord Surya',
    feature: 'Daily Sacred Darshan',
    icon: 'sun',
    color: '#F59E0B',
    bgColor: 'rgba(245,158,11,0.15)',
    borderColor: 'rgba(245,158,11,0.4)',
    description: 'Vitality, enlightenment, and daily morning slokas.',
    path: '/temples',
  },
  {
    id: 'chandra',
    name: 'Chandra',
    sanskrit: 'चन्द्र (Moon)',
    deity: 'Lord Chandra',
    feature: 'Meditation & Peace',
    icon: 'moon',
    color: '#38BDF8',
    bgColor: 'rgba(56,189,248,0.15)',
    borderColor: 'rgba(56,189,248,0.4)',
    description: 'Inner tranquility, mind mastery, and guided Dhyana.',
    path: '/meditationZone',
  },
  {
    id: 'mangal',
    name: 'Mangal',
    sanskrit: 'मंगल (Mars)',
    deity: 'Lord Hanuman',
    feature: 'Remote Pooja & Seva',
    icon: 'flame',
    color: '#EF4444',
    bgColor: 'rgba(239,68,68,0.15)',
    borderColor: 'rgba(239,68,68,0.4)',
    description: 'Strength, protection, and geotagged Vedic Sevas.',
    path: '/poojas',
  },
  {
    id: 'budh',
    name: 'Budh',
    sanskrit: 'बुध (Mercury)',
    deity: 'Lord Vishnu',
    feature: 'Sacred Knowledge & Books',
    icon: 'book-open',
    color: '#10B981',
    bgColor: 'rgba(16,185,129,0.15)',
    borderColor: 'rgba(16,185,129,0.4)',
    description: '190+ holy scriptures, Vedas, Gita, and Upanishads.',
    path: '/knowledge',
  },
  {
    id: 'guru',
    name: 'Guru',
    sanskrit: 'गुरु (Jupiter)',
    deity: 'Lord Brihaspati',
    feature: 'AI Guru & Pandits',
    icon: 'user-edit',
    color: '#FBBF24',
    bgColor: 'rgba(251,191,36,0.15)',
    borderColor: 'rgba(251,191,36,0.4)',
    description: 'Vedic astrology, AI guidance, and verified Pandits.',
    path: '/ai-guru',
  },
  {
    id: 'shukra',
    name: 'Shukra',
    sanskrit: 'शुक्र (Venus)',
    deity: 'Goddess Lakshmi',
    feature: 'Dharma Mart & Prasad',
    icon: 'shopping-bag',
    color: '#EC4899',
    bgColor: 'rgba(236,72,153,0.15)',
    borderColor: 'rgba(236,72,153,0.4)',
    description: 'Authentic temple prasad, brass murtis, and samagri.',
    path: '/mart',
  },
  {
    id: 'shani',
    name: 'Shani',
    sanskrit: 'शनि (Saturn)',
    deity: 'Lord Shani',
    feature: 'Yatra & Pilgrimage Planner',
    icon: 'compass',
    color: '#8B5CF6',
    bgColor: 'rgba(139,92,246,0.15)',
    borderColor: 'rgba(139,92,246,0.4)',
    description: 'Karma realignment, Char Dham, and custom Yatra routes.',
    path: '/yatraPlanner',
  },
  {
    id: 'rahu',
    name: 'Rahu',
    sanskrit: 'राहु (Eco-Sanatan)',
    deity: 'Prithvi & Prakriti',
    feature: 'Eco-Sanatan Innovation',
    icon: 'leaf',
    color: '#059669',
    bgColor: 'rgba(5,150,105,0.15)',
    borderColor: 'rgba(5,150,105,0.4)',
    description: 'Floral waste recycling, eco-diyas, and green temple hub.',
  },
  {
    id: 'ketu',
    name: 'Ketu',
    sanskrit: 'केतु (Moksha)',
    deity: 'Lord Ganesha',
    feature: 'Divya Jaap Chanting',
    icon: 'om',
    color: '#F97316',
    bgColor: 'rgba(249,115,22,0.15)',
    borderColor: 'rgba(249,115,22,0.4)',
    description: 'Mantra sadhana, 108 bead counter, and spiritual XP.',
    path: '/chantingZone',
  },
];

interface NavagrahaOrbitWheelProps {
  onNavigate: (path: string) => void;
}

export const NavagrahaOrbitWheel: React.FC<NavagrahaOrbitWheelProps> = ({ onNavigate }) => {
  const [selectedNode, setSelectedNode] = useState<NavagrahaNode>(NAVAGRAHA_NODES[0]);
  const [winWidth, setWinWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 640);
  const { openModal } = useModal();

  useEffect(() => {
    const handleResize = () => setWinWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNodeClick = (node: NavagrahaNode) => {
    setSelectedNode(node);
    if (node.id === 'rahu') {
      openModal('ecoInnovation');
    } else if (node.id === 'guru' && !node.path) {
      openModal('aiGuruChat');
    } else if (node.path) {
      onNavigate(node.path);
    }
  };

  const getRadius = () => {
    if (winWidth < 380) return 115;
    if (winWidth < 640) return 135;
    return 190;
  };

  const radius = getRadius();

  return (
    <section className="w-full py-10 sm:py-14 px-3 sm:px-4 bg-gradient-to-b from-[#090806] via-[#120d09] to-[#090806] text-white overflow-hidden relative select-none">
      {/* Background Radial Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(212,168,83,0.12)_0%,transparent_70%)] pointer-events-none" />

      <div className="container mx-auto max-w-5xl text-center relative z-10">
        {/* Section Header */}
        <div className="mb-6 sm:mb-8 px-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2 sm:mb-3">
            <span>🌌</span> Navagraha Cosmic Sanctuary Ring
          </span>
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500">
            Navagraha Feature Wheel & Eco-Sanatan
          </h2>
          <p className="text-stone-400 text-xs sm:text-sm mt-1.5 max-w-lg mx-auto leading-relaxed">
            Tap any of the 9 celestial orbit nodes to access Sanatana features, Eco-Sanatan initiatives, and divine sadhana.
          </p>
        </div>

        {/* Mobile Horizontal Quick Planet Selector Ribbon */}
        <div className="flex sm:hidden overflow-x-auto gap-2 pb-4 mb-4 no-scrollbar -mx-3 px-3">
          {NAVAGRAHA_NODES.map((node) => {
            const isSelected = selectedNode.id === node.id;
            return (
              <button
                key={node.id}
                onClick={() => setSelectedNode(node)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all ${
                  isSelected
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-md scale-105'
                    : 'bg-stone-900/60 border-stone-800 text-stone-400'
                }`}
              >
                <Icon name={node.icon} className="w-3.5 h-3.5" />
                <span>{node.name}</span>
              </button>
            );
          })}
        </div>

        {/* Orbit Wheel Container */}
        <div className="relative w-[290px] h-[290px] sm:w-[450px] sm:h-[450px] mx-auto flex items-center justify-center mb-6 sm:mb-8">
          {/* Orbital Rings */}
          <div className="absolute inset-0 rounded-full border border-amber-500/20 animate-spin" style={{ animationDuration: '60s' }} />
          <div className="absolute inset-8 sm:inset-14 rounded-full border border-dashed border-amber-400/15 animate-spin" style={{ animationDuration: '90s', animationDirection: 'reverse' }} />

          {/* Center Sun/Om Node */}
          <div className="relative z-20 w-20 h-20 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-amber-500/30 via-orange-600/40 to-amber-950/80 border-2 border-amber-400/60 shadow-[0_0_35px_rgba(245,158,11,0.5)] flex flex-col items-center justify-center p-2 sm:p-3 text-center backdrop-blur-md">
            <span className="text-xl sm:text-3xl font-serif font-bold text-amber-200">ॐ</span>
            <span className="text-[9px] sm:text-xs font-bold text-amber-300 uppercase tracking-widest mt-0.5 line-clamp-1">
              {selectedNode.name}
            </span>
          </div>

          {/* 9 Navagraha Nodes in Radial Orbit Circle */}
          {NAVAGRAHA_NODES.map((node, idx) => {
            const angle = (idx * 360) / 9 - 90;
            const isSelected = selectedNode.id === node.id;

            const x = Math.cos((angle * Math.PI) / 180) * radius;
            const y = Math.sin((angle * Math.PI) / 180) * radius;

            return (
              <button
                key={node.id}
                onClick={() => handleNodeClick(node)}
                className={`absolute z-30 w-9 h-9 sm:w-13 sm:h-13 rounded-xl sm:rounded-2xl flex items-center justify-center border transition-all duration-300 group cursor-pointer ${
                  isSelected
                    ? 'scale-125 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.7)]'
                    : 'border-white/20 hover:border-amber-400/50 hover:scale-110'
                }`}
                style={{
                  background: node.bgColor,
                  borderColor: isSelected ? '#F59E0B' : node.borderColor,
                  transform: `translate(${x}px, ${y}px)`,
                }}
                title={`${node.name} — ${node.feature}`}
              >
                <Icon name={node.icon} className="w-4 h-4 sm:w-5 sm:h-5 text-white group-hover:scale-110 transition-transform" />
              </button>
            );
          })}
        </div>

        {/* Selected Node Details Card */}
        <div className="max-w-md mx-auto p-4 sm:p-5 rounded-2xl bg-black/60 border border-amber-500/30 backdrop-blur-xl shadow-xl text-left">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] sm:text-xs font-bold font-mono text-amber-400 uppercase tracking-wider">
              {selectedNode.sanskrit}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
              {selectedNode.deity}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-serif font-bold text-white mb-1">{selectedNode.feature}</h3>
          <p className="text-xs text-stone-300 mb-4 leading-relaxed">{selectedNode.description}</p>

          <button
            onClick={() => handleNodeClick(selectedNode)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 font-bold text-xs hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <span>Open {selectedNode.feature}</span>
            <Icon name="chevron-right" className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
