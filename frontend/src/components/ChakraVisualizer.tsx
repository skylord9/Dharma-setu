import React from 'react';
import { motion } from 'motion/react';

export const FloatingLotus = ({ delay: d }: { delay: number }) => (
    <motion.div
        className="absolute text-2xl opacity-30 pointer-events-none select-none"
        initial={{ x: Math.random() * 100 + '%', y: '110%', rotate: 0, scale: 0.5 + Math.random() * 0.5 }}
        animate={{ y: '-10%', rotate: 360 * (Math.random() > 0.5 ? 1 : -1), opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 15 + Math.random() * 10, delay: d, repeat: Infinity, ease: 'linear' }}
    >
        ??
    </motion.div>
);

export const BreathingOrb = () => (
    <motion.div
        className="absolute w-48 h-48 rounded-full bg-gradient-to-br from-amber-400/10 to-orange-500/5 blur-3xl"
        animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ top: '20%', left: '50%', transform: 'translateX(-50%)' }}
    />
);
