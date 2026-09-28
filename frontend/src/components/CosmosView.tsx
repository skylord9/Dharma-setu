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
                        className={`px-4 py-2.5 rounded-full border transition-all duration-300 flex items-center gap-2 font-serif font-bold backdrop-blur-md text-xs ${
                            showLegend 
                                ? 'bg-[#6B1717] border-[#D4AF37] text-white shadow-md'
                                : 'bg-[#2D0B0E]/90 border-[#D4AF37]/30 text-[#FFFDF9] hover:border-[#D4AF37]/60 hover:bg-[#3B0F0F]'
                        }`}
                        title="Toggle Sampradaya Legend"
                    >
                        <Icon name="info-circle" className="w-4 h-4 text-[#D4AF37] animate-pulse" />
                        <span className="hidden md:inline">Lineages Legend</span>
                    </button>

                    {/* Full Screen Toggle Button */}
                    <button
                        onClick={toggleFullscreen}
                        className="p-2.5 rounded-full bg-[#2D0B0E]/90 border border-[#D4AF37]/30 text-[#FFFDF9] hover:border-[#D4AF37]/60 hover:bg-[#3B0F0F] transition-all duration-300 flex items-center justify-center backdrop-blur-md shadow-sm"
                        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
                    >
                        <Icon name={isFullscreen ? "chevrons-left-right" : "zoom-in"} className="w-4 h-4 text-[#D4AF37]" />
                    </button>
                </div>

                {/* Immersive Beautiful Loading Overlay */}
                <AnimatePresence>
                    {loading && (
                        <motion.div 
                            initial={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, ease: "easeInOut" }}
                            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#2D0B0E]"
                        >
                            {/* Cosmic glowing effects */}
                            <div className="absolute w-[500px] h-[500px] bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none animate-pulse" />

                            <div className="relative flex flex-col items-center text-center max-w-lg px-6 z-10">
                                {/* Spinning Sudarshana Chakra */}
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                    className="mb-6 filter drop-shadow-[0_0_25px_rgba(212,175,55,0.5)]"
                                >
                                    <Icon name="sudarshana-chakra" className="w-20 h-20 text-[#D4AF37]" />
                                </motion.div>

                                <h2 className="text-3xl md:text-4xl font-serif font-bold tracking-widest text-[#FFFDF9] uppercase drop-shadow-md mb-2 flex items-center gap-2">
                                    <span>Parampara Cosmos</span>
                                    <span className="text-xl text-[#D4AF37]">ॐ</span>
                                </h2>
                                <p className="text-xs font-serif text-[#E8DFC9] uppercase tracking-wider mb-6">
                                    Synchronizing Spiritual Lineages & Sacred Traditions
                                </p>

                                {/* Aesthetic progress loader */}
                                <div className="w-64 h-1.5 bg-[#FFFDF9]/10 rounded-full overflow-hidden relative border border-[#D4AF37]/20">
                                    <motion.div 
                                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-[#D4AF37] to-[#FF8C00] rounded-full"
                                        initial={{ width: "0%" }}
                                        animate={{ width: "100%" }}
                                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                    />
                                </div>
                                <span className="text-xs font-serif text-[#D4AF37] uppercase tracking-wider mt-3 animate-pulse">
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
                            className="absolute top-20 right-4 bottom-4 w-[320px] md:w-[360px] bg-[#2D0B0E]/95 border border-[#D4AF37]/35 rounded-3xl p-5 backdrop-blur-xl shadow-2xl z-30 overflow-y-auto flex flex-col custom-scrollbar"
                        >
                            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/20 mb-4">
                                <h3 className="text-base font-serif font-bold text-[#FFFDF9] tracking-wider uppercase flex items-center gap-2">
                                    <Icon name="om" className="w-4 h-4 text-[#D4AF37]" />
                                    <span>Sampradayas</span>
                                </h3>
                                <button
                                    onClick={() => setShowLegend(false)}
                                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#E8DFC9] hover:text-white transition-colors"
                                    title="Close Legend"
                                >
                                    <Icon name="x" className="w-4 h-4" />
                                </button>
                            </div>

                            <p className="text-xs font-serif text-[#E8DFC9] leading-relaxed mb-4">
                                The Parampara Cosmos charts the sacred lineages (Guru-Shishya chains) across 10 traditional philosophical systems (Sampradayas). Toggle Sampradayas inside the menu or select individual Guru spheres to explore deep historical records.
                            </p>

                            <div className="space-y-3 flex-1">
                                {sampradayas.map((s) => (
                                    <div 
                                        key={s.name} 
                                        className="p-3 bg-[#3B0F0F]/80 border border-[#D4AF37]/20 rounded-2xl hover:border-[#D4AF37]/50 hover:bg-[#3B0F0F] transition-all group"
                                    >
                                        <div className="flex items-center gap-2 mb-1">
                                            <span 
                                                className="w-3 h-3 rounded-full border border-white/20 flex-shrink-0"
                                                style={{ backgroundColor: s.color, boxShadow: `0 0 8px ${s.color}` }}
                                            />
                                            <h4 className="font-serif font-bold text-sm text-[#FFFDF9] group-hover:text-[#D4AF37] transition-colors">
                                                {s.name}
                                            </h4>
                                        </div>
                                        <p className="text-xs text-[#E8DFC9] leading-relaxed pl-5 font-serif">
                                            {s.desc}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Bottom Left Dynamic Description Drawer */}
                <div className="absolute bottom-4 left-4 z-20 hidden md:block max-w-sm p-4 bg-[#2D0B0E]/90 border border-[#D4AF37]/30 rounded-2xl backdrop-blur-md pointer-events-auto shadow-lg">
                    <div className="flex items-center gap-2 mb-1 text-[#D4AF37] font-serif font-bold text-sm">
                        <Icon name="sparkles" className="w-4 h-4" />
                        <span>3D Cosmic Lineage Navigation</span>
                    </div>
                    <p className="text-xs text-[#E8DFC9] font-serif leading-relaxed">
                        Drag to rotate. Scroll to zoom. Left-click a guru's sphere to lock onto their information card, view their direct links, or trigger cosmic path highlights!
                    </p>
                </div>
            </div>
        </div>
    );
};
