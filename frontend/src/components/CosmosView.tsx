import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { I18nContent } from '../types';
import { Icon } from './Icon';

interface CosmosViewProps {
    t: I18nContent;
}

export const CosmosView = ({ t }: CosmosViewProps) => {
    const [loading, setLoading] = useState(true);
    const [showLegend, setShowLegend] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Fallback timer: auto-clear loading state after 2 seconds
    // to safeguard against browser cache loads bypassing React's onLoad listener
    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    // Toggle full screen mode for the iframe container
    const toggleFullscreen = () => {
        const iframeContainer = document.getElementById('cosmos-iframe-container');
        if (!iframeContainer) return;

        if (!document.fullscreenElement) {
            iframeContainer.requestFullscreen().then(() => {
                setIsFullscreen(true);
            }).catch((err) => {
                console.error(`Error attempting to enable fullscreen: ${err.message}`);
            });
        } else {
            document.exitFullscreen().then(() => {
                setIsFullscreen(false);
            });
        }
    };

    // Listen to fullscreen changes (e.g. user presses Esc key)
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // Sampradaya info cards details
    const sampradayas = [
        { name: "Advaita Vedanta", color: "#FF6F00", desc: "Non-dualism founded/popularized by Adi Shankara. Promotes 'Aham Brahmasmi' (I am Brahman)." },
        { name: "Vishishtadvaita", color: "#E040FB", desc: "Qualified non-dualism of Sri Ramanujacharya. Identifies Brahman as Vishnu with infinite attributes." },
        { name: "Dvaita Vedanta", color: "#29B6F6", desc: "Dualism of Sri Madhvacharya. Asserts strict separation between the Jivatma (soul) and Paramatma (God)." },
        { name: "Kashmir Shaivism", color: "#FF5252", desc: "Monistic tantric Shaivism. Realization of the self as identical to Lord Shiva through recognition (Pratyabhijna)." },
        { name: "Nath Sampradaya", color: "#FF9100", desc: "Hatha Yoga tradition founded by Matsyendranath and Gorakshanath, emphasizing physical-spiritual mastery." },
        { name: "Gaudiya Vaishnavism", color: "#FFD700", desc: "Chaitanya Mahaprabhu's tradition emphasizing loving devotion (Bhakti Yoga) to Radha and Krishna." },
        { name: "Shuddhadvaita", color: "#4CAF50", desc: "Pure non-dualism of Vallabhacharya. Asserts that the universe is a manifestation of Krishna without illusion." },
        { name: "Nimbarka Sampradaya", color: "#81C784", desc: "Dvaitadvaita (Dualistic non-dualism) asserting that individual souls are both identical to and distinct from God." },
        { name: "Srikanta Shaivism", color: "#00E676", desc: "Shaiva Vishishtadvaita, viewing Shiva as the supreme Brahman endowed with supreme qualities." },
        { name: "Modern Lineage", color: "#E0E0E0", desc: "Spiritual movements tracing from classic sages to modern pioneers like Ramakrishna Paramahamsa and Swami Vivekananda." }
    ];

    return (
        <div className="relative w-full h-full bg-[#03030c] text-[#e8dcc8] flex flex-col font-sans overflow-hidden select-none">
            {/* Immersive Cosmic Header background overlay */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#03030c] to-transparent z-10 pointer-events-none" />

            {/* Embedded Visualizer Iframe Container */}
            <div 
                id="cosmos-iframe-container" 
                className={`w-full h-full relative transition-all duration-500 overflow-hidden ${
                    isFullscreen ? 'h-screen w-screen fixed inset-0 z-[9999]' : ''
                }`}
            >
                {/* 3D Canvas Frame */}
                <iframe
                    src="/parampara-cosmos.html"
                    className="w-full h-full border-none block relative z-0 bg-[#03030c]"
                    title="Sanatana Dharma Parampara Cosmos"
                    onLoad={() => setLoading(false)}
                    allow="fullscreen"
                />

                {/* React HUD: Overlay Buttons */}
                <div className="absolute top-4 right-4 z-20 flex items-center gap-3">
                    {/* Legend Drawer Toggle Button */}
                    <button
                        onClick={() => setShowLegend(!showLegend)}
                        className={`p-3 rounded-xl border transition-all duration-300 flex items-center gap-2 font-medium backdrop-blur-md text-sm ${
                            showLegend 
                                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                                : 'bg-[#0a0a1e]/80 border-amber-500/20 text-[#e8dcc8] hover:border-amber-500/40 hover:bg-[#12122c]/90'
                        }`}
                        title="Toggle Sampradaya Legend"
                    >
                        <Icon name="info-circle" className="w-5 h-5 text-amber-400 animate-pulse" />
                        <span className="hidden md:inline">Lineages Legend</span>
                    </button>

                    {/* Full Screen Toggle Button */}
                    <button
                        onClick={toggleFullscreen}
                        className="p-3 rounded-xl bg-[#0a0a1e]/80 border border-amber-500/20 text-[#e8dcc8] hover:border-amber-500/40 hover:bg-[#12122c]/90 transition-all duration-300 flex items-center justify-center backdrop-blur-md"
                        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                    >
                        <Icon name={isFullscreen ? "chevrons-left-right" : "zoom-in"} className="w-5 h-5 text-amber-400" />
                    </button>
                </div>

                {/* Immersive Beautiful Loading Overlay */}
                <AnimatePresence>
                    {loading && (
                        <motion.div 
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, ease: "easeInOut" }}
                            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-radial-gradient from-[#0a0a1a] to-[#03030c]"
                        >
                            {/* Cosmic glowing effects */}
                            <div className="absolute w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none animate-pulse" />

                            <div className="relative flex flex-col items-center text-center max-w-lg px-6 z-10">
                                {/* Spinning Sudarshana Chakra */}
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                    className="mb-8 filter drop-shadow-[0_0_25px_rgba(218,165,32,0.45)]"
                                >
                                    <Icon name="sudarshana-chakra" className="w-24 h-24 text-amber-400" />
                                </motion.div>

                                <h2 className="text-3xl md:text-4xl font-bold tracking-[6px] text-amber-400 uppercase font-serif drop-shadow-md mb-3">
                                    Parampara Cosmos
                                </h2>
                                <p className="text-sm font-light text-[#8a8a9a] uppercase tracking-[3px] mb-8">
                                    Synchronizing Spiritual Lineages
                                </p>

                                {/* Aesthetic progress loader */}
                                <div className="w-64 h-1 bg-amber-500/10 rounded-full overflow-hidden relative">
                                    <motion.div 
                                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    />
                                </div>
                                <span className="text-[11px] text-amber-400/60 uppercase tracking-[2px] mt-3 animate-pulse">
                                    Loading cosmic 3D lineages...
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Sampradaya Info Drawer */}
                <AnimatePresence>
                    {showLegend && (
                        <motion.div
                            initial={{ x: 350, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: 350, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 260, damping: 25 }}
                            className="absolute top-20 right-4 bottom-4 w-[320px] md:w-[360px] bg-[#0a0a1e]/95 border border-amber-500/25 rounded-2xl p-5 backdrop-blur-xl shadow-[0_15px_40px_rgba(0,0,0,0.7)] z-30 overflow-y-auto flex flex-col custom-scrollbar"
                        >
                            <div className="flex items-center justify-between pb-3 border-b border-amber-500/15 mb-4">
                                <h3 className="text-lg font-bold text-amber-400 font-serif tracking-wider uppercase flex items-center gap-2">
                                    <Icon name="om" className="w-5 h-5 text-amber-400" />
                                    Sampradayas
                                </h3>
                                <button
                                    onClick={() => setShowLegend(false)}
                                    className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-colors"
                                    title="Close Legend"
                                >
                                    <Icon name="x" className="w-4 h-4" />
                                </button>
                            </div>

                            <p className="text-xs text-stone-400 leading-relaxed mb-4">
                                The Parampara Cosmos charts the sacred lineages (Guru-Shishya chains) across 10 traditional philosophical systems (Sampradayas). Toggle Sampradayas inside the menu or select individual Guru spheres to explore deep historical records.
                            </p>

                            <div className="space-y-4 flex-1">
                                {sampradayas.map((s) => (
                                    <div 
                                        key={s.name} 
                                        className="p-3 bg-[#11112b]/60 border border-white/5 rounded-xl hover:border-amber-500/20 hover:bg-[#11112b]/95 transition-all group"
                                    >
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span 
                                                className="w-3 h-3 rounded-full border border-white/10 flex-shrink-0"
                                                style={{ backgroundColor: s.color, boxShadow: `0 0 8px ${s.color}` }}
                                            />
                                            <h4 className="font-bold text-sm text-white group-hover:text-amber-300 transition-colors">
                                                {s.name}
                                            </h4>
                                        </div>
                                        <p className="text-xs text-stone-400 leading-relaxed pl-5">
                                            {s.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Bottom Left Dynamic Description Drawer */}
                <div className="absolute bottom-4 left-4 z-20 hidden md:block max-w-sm p-4 bg-[#0a0a1e]/80 border border-amber-500/10 rounded-2xl backdrop-blur-md pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1 text-amber-400 font-bold text-sm font-serif">
                        <Icon name="sparkles" className="w-4 h-4" />
                        <span>3D Cosmic Lineage Navigation</span>
                    </div>
                    <p className="text-[11px] text-[#8a8a9a] leading-relaxed">
                        Drag to rotate. Scroll to zoom. Left-click a guru's sphere to lock onto their information card, view their direct links, or trigger cosmic path highlights!
                    </p>
                </div>
            </div>
        </div>
    );
};
