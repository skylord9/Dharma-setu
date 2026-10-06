
import React, { useState, useEffect } from 'react';
import { ModalType, I18nContent, Temple, Language, View } from '../types';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
import { motion, AnimatePresence } from 'motion/react';
import { getTemples } from '../services/apiService';
import { useToast } from '../contexts/ToastContext';

interface RestorationSanctuaryProps {
    t: I18nContent;
    language: Language;
    onNavigate: (view: View, props?: any) => void;
    onDonate: (temple: Temple) => void;
    openModal: (type: ModalType, props?: any) => void;
}

export const RestorationSanctuary = ({ t, language, onNavigate, onDonate, openModal }: RestorationSanctuaryProps) => {
    const [restorationTemples, setRestorationTemples] = useState<Temple[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        const loadData = async () => {
            try {
                const data = await getTemples(language);
                const destroyed = data.filter(temple => !!temple.isDestroyed);
                setRestorationTemples(destroyed);
            } catch (error) {
                addToast('Failed to load restoration temples', 'error');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [language]);

    if (loading) {
        return (
            <div className="min-h-0 bg-[#FAF5ED] flex items-center justify-center py-24">
                <DharmaLoader text="Connecting to Restoration Sanctuary..." subtext="पुनरुद्धार सेवा..." />
            </div>
        );
    }

    return (
        <div className="min-h-0 bg-[#FAF5ED] text-[#3B0F0F] p-6 md:p-12 font-serif pt-12 pb-24">
            <div className="max-w-7xl mx-auto space-y-12">

                {/* Hero Header */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-[#E8DFC9] pb-8">
                    <div className="space-y-3">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] font-serif font-bold tracking-wider uppercase text-xs shadow-sm"
                        >
                            <span>🪷</span> {t.navRestorationSanctuary}
                        </motion.div>
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#3B0F0F]">
                            {t.restorationSanctuaryTitle}
                        </h1>
                        <p className="text-base sm:text-lg text-[#5C3A21] max-w-2xl font-serif">
                            Restoring forgotten shrines to their former glory. Help us identify lost temples and contribute to their physical and spiritual revival.
                        </p>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onNavigate('restorationSubmission')}
                        className="px-6 py-3 bg-[#6B1717] hover:bg-[#851D1D] text-white rounded-full font-serif font-semibold text-xs tracking-wider transition-all flex items-center gap-2 shadow-md cursor-pointer whitespace-nowrap"
                    >
                        <Icon name="plus" className="w-4 h-4" />
                        Submit Forgotten Site
                    </motion.button>
                </header>

                {/* Restoration Grid */}
                <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {restorationTemples.map(temple => (
                        <RestorationCard key={temple.id} temple={temple} onDonate={() => onDonate(temple)} />
                    ))}
                </section>

                <footer className="mt-14 p-8 md:p-10 rounded-3xl bg-[#FFFDF9] border border-[#E8DFC9] text-center shadow-sm">
                    <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#3B0F0F] mb-3">Every Stone is a Sacred Prayer</h2>
                    <p className="text-[#5C3A21] max-w-2xl mx-auto text-sm sm:text-base font-serif leading-relaxed">
                        Funds are allocated to archaeological clearance, structural stabilization, and skilled artisans specializing in ancient Shastra-compliant architecture.
                    </p>
                </footer>
            </div>
        </div>
    );
};

const RestorationCard = ({ temple, onDonate }: { temple: Temple; onDonate: () => void }) => {
    const progress = temple.restorationProgress || 0;
    const bricks = temple.restorationBricks || 1000;
    const brickCost = temple.costPerBrick || 250;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group rounded-3xl bg-[#FFFDF9] border border-[#E8DFC9] overflow-hidden hover:border-[#D4AF37]/60 transition-all shadow-sm hover:shadow-md"
        >
            <div className="flex flex-col md:flex-row h-full">
                <div className="w-full md:w-2/5 h-64 md:h-auto relative overflow-hidden bg-stone-100">
                    <img src={temple.imageUrl} alt={temple.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700" />
                    <div className="absolute bottom-4 left-4">
                        <div className="bg-[#6B1717] text-white text-[10px] font-serif font-bold px-2.5 py-1 rounded-md flex items-center gap-1 shadow-md">
                            <Icon name="info" className="w-3 h-3 text-[#D4AF37]" /> JIRNODHARANA
                        </div>
                    </div>
                </div>

                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between items-start">
                            <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors">{temple.name}</h3>
                        </div>
                        <p className="text-xs text-[#7A5B43] flex items-center gap-1 font-serif">
                            <Icon name="map-pin" className="w-3.5 h-3.5 text-[#6B1717]" /> {temple.location}
                        </p>
                        <p className="text-xs text-[#5C3A21] line-clamp-3 italic font-serif">"{temple.history}"</p>
                    </div>

                    <div className="space-y-5">
                        <div className="space-y-2">
                            <div className="flex justify-between text-[10px] font-serif font-bold uppercase tracking-widest text-[#7A5B43]">
                                <span>Restoration Status</span>
                                <span className="text-[#6B1717]">{progress}% Secured</span>
                            </div>
                            <div className="h-2 w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    whileInView={{ width: `${progress}%` }}
                                    className="h-full bg-gradient-to-r from-[#6B1717] to-[#D4AF37]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pb-2">
                            <div className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9]">
                                <p className="text-[10px] text-[#7A5B43] font-serif font-bold uppercase">Heritage Goal</p>
                                <p className="text-lg font-serif font-bold text-[#3B0F0F]">₹{temple.restorationGoal?.toLocaleString()}</p>
                            </div>
                            <div className="p-3 rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9]">
                                <p className="text-[10px] text-[#7A5B43] font-serif font-bold uppercase">Raised So Far</p>
                                <p className="text-lg font-serif font-bold text-[#6B1717]">₹{temple.restorationReceived?.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <button
                                onClick={onDonate}
                                className="flex-1 py-3 bg-[#6B1717] hover:bg-[#851D1D] text-white font-serif font-semibold text-xs rounded-full transition-all shadow-md cursor-pointer"
                            >
                                Contribute Fund
                            </button>
                            <button
                                onClick={onDonate}
                                className="flex-1 py-3 bg-[#FAF5ED] hover:bg-[#F2E8D8] border border-[#E8DFC9] text-[#3B0F0F] font-serif font-semibold text-xs rounded-full transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                            >
                                <Icon name="plus" className="w-3.5 h-3.5 text-[#6B1717]" />
                                Adopt a Brick (₹{brickCost})
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
