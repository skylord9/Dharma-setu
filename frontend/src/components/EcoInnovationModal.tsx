import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { I18nContent } from '../types';
import { useToast } from '../contexts/ToastContext';
import DOMPurify from 'dompurify';

interface EcoInnovationModalProps {
    onClose: () => void;
    t: I18nContent;
}

type Page = 'floral' | 'bricks' | 'hub';

export const EcoInnovationModal = ({ onClose, t }: EcoInnovationModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const { addToast } = useToast();
    const [activePage, setActivePage] = useState<Page>('floral');

    // Page 1: Floral States
    const [flowerWeight, setFlowerWeight] = useState<number>(0);

    // Page 2: Brick States
    const [brickCount, setBrickCount] = useState<number>(100);
    const [laborType, setLaborType] = useState<'standard' | 'skilled'>('skilled');
    const [hasSigned, setHasSigned] = useState(false);

    // Page 3: Hub States
    const [innovationName, setInnovationName] = useState('');
    const [innovationDesc, setInnovationDesc] = useState('');

    useFocusTrap(modalRef);

    // Calculations
    const exchangeRate = 0.2;
    const organicProduct = (flowerWeight * exchangeRate).toFixed(2);

    const brickPrice = 501;
    const laborRate = laborType === 'skilled' ? 150 : 80;
    const totalCost = (brickCount * brickPrice) + (brickCount * laborRate);

    const navItems: { id: Page; label: string; icon: string }[] = [
        { id: 'floral', label: t.ecoFloralExchange, icon: 'leaf' },
        { id: 'bricks', label: t.ecoPoojaGadi, icon: 'temple' },
        { id: 'hub', label: t.ecoInnovationPortal, icon: 'plus' }
    ];

    return (
        <div
            className="fixed inset-0 bg-[#2D0B0E]/60 backdrop-blur-sm z-[60] flex items-center justify-center p-0 md:p-4 overflow-hidden"
            onClick={onClose}
        >
            <motion.div
                ref={modalRef}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                role="dialog"
                aria-modal="true"
                className="bg-[#FFFDF9] border border-[#E8DFC9] w-full max-w-5xl h-full md:h-[85vh] md:rounded-3xl shadow-2xl relative flex flex-col overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Section */}
                <div className="relative z-10 px-6 py-5 border-b border-[#E8DFC9] flex justify-between items-center bg-[#FAF5ED]">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#3B0F0F] flex items-center gap-2">
                            <span>{t.ecoInnovationHub}</span>
                            <span className="text-base text-[#D4AF37]">🪷</span>
                        </h2>
                        <p className="text-xs text-[#2D5A27] font-semibold tracking-wider uppercase mt-1">{t.ecoSustainableDharma}</p>
                    </div>

                    <button
                        onClick={onClose}
                        className="p-2 text-[#7A6B58] hover:text-[#3B0F0F] hover:bg-[#E8DFC9]/40 rounded-full transition-colors"
                    >
                        <Icon name="x" className="w-5 h-5" />
                    </button>
                </div>

                {/* Main Navigation */}
                <div className="relative z-10 px-6 pt-3 flex gap-3 overflow-x-auto no-scrollbar pb-3 border-b border-[#E8DFC9] bg-[#FAF5ED]/50">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActivePage(item.id)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-full transition-all whitespace-nowrap text-sm font-serif font-bold ${activePage === item.id
                                ? 'bg-[#6B1717] text-white shadow-md'
                                : 'text-[#7A6B58] hover:text-[#3B0F0F] hover:bg-[#E8DFC9]/40 border border-transparent'
                                }`}
                        >
                            <Icon name={item.icon as any} className="w-4 h-4" />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>

                {/* Content Area */}
                <div className="relative z-10 flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8 bg-[#FAF5ED]/30">
                    <AnimatePresence mode="wait">
                        {activePage === 'floral' && (
                            <motion.div
                                key="floral"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="grid lg:grid-cols-2 gap-8"
                            >
                                <div className="space-y-5">
                                    <div className="inline-block p-3 bg-[#2D5A27]/10 rounded-2xl border border-[#2D5A27]/20">
                                        <Icon name="leaf" className="w-8 h-8 text-[#2D5A27]" />
                                    </div>
                                    <h3 className="text-3xl font-serif font-bold text-[#3B0F0F] leading-tight">
                                        {t.ecoFloralWasteTitle.split('Exchange')[0]} <br /><span className="text-[#2D5A27]">Exchange Program</span>
                                    </h3>
                                    <p className="text-[#5D4037] leading-relaxed text-base">
                                        {t.ecoFloralWasteDesc}
                                    </p>
                                    <ul className="space-y-3">
                                        {[t.ecoPureCompost, t.ecoChemicalFreeIncense, t.ecoWaterPreservation].map((text) => (
                                            <li key={text} className="flex items-center gap-3 text-[#3B0F0F] text-sm">
                                                <div className="w-5 h-5 rounded-full bg-[#2D5A27]/15 flex items-center justify-center flex-shrink-0">
                                                    <Icon name="check" className="w-3.5 h-3.5 text-[#2D5A27]" />
                                                </div>
                                                {text}
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-6 md:p-8 shadow-md relative overflow-hidden">
                                    <div className="relative z-10 space-y-6">
                                        <div className="space-y-3">
                                            <label className="block text-xs font-bold uppercase tracking-wider text-[#6B1717]">{t.ecoInputWeightKg}</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={flowerWeight || ''}
                                                    onChange={(e) => setFlowerWeight(Number(e.target.value))}
                                                    placeholder="0.00"
                                                    className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-2xl px-6 py-4 text-3xl font-serif font-bold text-[#3B0F0F] focus:border-[#6B1717] outline-none transition-all placeholder:text-[#8C7A6B]"
                                                />
                                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-xl font-bold text-[#8C7A6B]">KG</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-5 p-5 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC9]">
                                            <div className="p-3 bg-[#2D5A27]/15 rounded-xl">
                                                <Icon name="package" className="w-7 h-7 text-[#2D5A27]" />
                                            </div>
                                            <div>
                                                <div className="text-2xl font-serif font-bold text-[#3B0F0F]">{organicProduct} kg</div>
                                                <div className="text-xs font-bold text-[#2D5A27] uppercase tracking-wider">{t.ecoOrganicReturn}</div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => {
                                                addToast('Pickup scheduled! Our sacred seva team will contact you shortly.', 'success');
                                                setFlowerWeight(0);
                                            }}
                                            disabled={!flowerWeight}
                                            className="w-full py-4 bg-[#6B1717] hover:bg-[#8B2500] disabled:opacity-40 rounded-full font-serif font-bold text-white text-base tracking-wide shadow-md transition-all transform hover:-translate-y-0.5"
                                        >
                                            {t.ecoSchedulePickup}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activePage === 'bricks' && (
                            <motion.div
                                key="bricks"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-8"
                            >
                                <div className="text-center max-w-2xl mx-auto space-y-2">
                                    <h3 className="text-3xl md:text-4xl font-serif font-bold text-[#3B0F0F]">{t.ecoPoojaGadiTitle.split('Construction')[0]} <span className="text-[#8B2500]">Construction</span></h3>
                                    <p className="text-[#5D4037] text-sm">{t.ecoPoojaGadiDesc}</p>
                                </div>

                                <div className="grid lg:grid-cols-3 gap-6">
                                    {/* Costing Card */}
                                    <div className="lg:col-span-2 bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-6 md:p-8 space-y-6 shadow-sm">
                                        <div className="grid sm:grid-cols-2 gap-6">
                                            <div className="space-y-3">
                                                <label className="block text-xs font-bold uppercase text-[#6B1717] tracking-wider">{t.ecoBrickQuantity}</label>
                                                <input
                                                    type="number"
                                                    value={brickCount}
                                                    onChange={(e) => setBrickCount(Number(e.target.value))}
                                                    className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl px-5 py-3 text-xl font-bold text-[#3B0F0F] focus:border-[#6B1717] outline-none transition-all"
                                                />
                                                <div className="text-xs text-[#7A6B58]">Unit Price: <span className="text-[#8B2500] font-bold">₹501</span></div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="block text-xs font-bold uppercase text-[#6B1717] tracking-wider">{t.ecoCraftsmanshipLevel}</label>
                                                <div className="flex gap-2 p-1 bg-[#FAF5ED] rounded-xl border border-[#E8DFC9]">
                                                    <button
                                                        onClick={() => setLaborType('standard')}
                                                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-serif font-bold transition-all ${laborType === 'standard' ? 'bg-[#6B1717] text-white shadow-xs' : 'text-[#7A6B58] hover:text-[#3B0F0F]'}`}
                                                    >
                                                        {t.ecoStandard}
                                                    </button>
                                                    <button
                                                        onClick={() => setLaborType('skilled')}
                                                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-serif font-bold transition-all ${laborType === 'skilled' ? 'bg-[#6B1717] text-white shadow-xs' : 'text-[#7A6B58] hover:text-[#3B0F0F]'}`}
                                                    >
                                                        {t.ecoSkilledVedic}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-6 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC9]">
                                            <div className="flex justify-between items-center mb-4">
                                                <span className="text-[#7A6B58] text-sm font-serif">{t.ecoTotalEstimate}</span>
                                                <span className="text-3xl font-serif font-bold text-[#3B0F0F]">₹{totalCost.toLocaleString()}</span>
                                            </div>
                                            <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-[#E8DFC9]">
                                                <div className="flex justify-between text-[#7A6B58]">
                                                    <span>Bricks ({brickCount}):</span>
                                                    <span className="font-semibold text-[#3B0F0F]">₹{(brickCount * brickPrice).toLocaleString()}</span>
                                                </div>
                                                <div className="flex justify-between text-[#7A6B58]">
                                                    <span>Labour ({laborType}):</span>
                                                    <span className="font-semibold text-[#3B0F0F]">₹{(brickCount * laborRate).toLocaleString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Legal Card */}
                                    <div className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-6 flex flex-col shadow-sm">
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 bg-[#6B1717]/10 rounded-lg">
                                                <Icon name="shield" className="w-4 h-4 text-[#6B1717]" />
                                            </div>
                                            <h4 className="font-serif font-bold text-[#3B0F0F] text-sm">{t.ecoLegalAgreement}</h4>
                                        </div>

                                        <div className="flex-1 overflow-y-auto text-xs text-[#5D4037] leading-relaxed pr-2 custom-scrollbar bg-[#FAF5ED] p-3 rounded-xl mb-4 border border-[#E8DFC9]">
                                            <p className="font-bold text-[#6B1717] mb-1 uppercase text-[10px]">{t.ecoStrictCompliance}</p>
                                            {t.ecoLegalBody}
                                        </div>

                                        <label className="flex items-start gap-2.5 cursor-pointer group mb-5">
                                            <input
                                                type="checkbox"
                                                checked={hasSigned}
                                                onChange={(e) => setHasSigned(e.target.checked)}
                                                className="mt-1 w-4 h-4 accent-[#6B1717] rounded border-[#E8DFC9]"
                                            />
                                            <div className="text-xs font-semibold text-[#3B0F0F]">
                                                {t.ecoLegalPledge}
                                            </div>
                                        </label>

                                        <button
                                            disabled={!hasSigned}
                                            onClick={() => {
                                                addToast('Order placed successfully! The construction team has been assigned.', 'success');
                                            }}
                                            className="w-full py-3 bg-[#6B1717] hover:bg-[#8B2500] disabled:opacity-40 rounded-full font-serif font-bold text-white text-sm shadow-md transition-all"
                                        >
                                            {t.ecoConfirmBook}
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {activePage === 'hub' && (
                            <motion.div
                                key="hub"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="max-w-2xl mx-auto space-y-8"
                            >
                                <div className="text-center space-y-2">
                                    <div className="inline-block px-4 py-1 bg-[#D4AF37]/15 border border-[#D4AF37]/30 rounded-full text-xs font-serif font-bold text-[#8B2500] tracking-wider uppercase mb-2">
                                        Sacred Open Source Dharma
                                    </div>
                                    <h3 className="text-3xl font-serif font-bold text-[#3B0F0F]">{t.ecoPortalTitle.split(' ')[0]} <span className="text-[#6B1717] italic">{t.ecoPortalTitle.split(' ')[1]}</span></h3>
                                    <p className="text-[#5D4037] text-sm">{t.ecoPortalDesc}</p>
                                </div>

                                <div className="bg-[#FFFDF9] p-6 md:p-8 rounded-3xl border border-[#E8DFC9] space-y-6 shadow-sm">
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-[#6B1717] uppercase tracking-wider">{t.ecoInnovationName}</label>
                                            <input
                                                type="text"
                                                value={innovationName}
                                                onChange={(e) => setInnovationName(e.target.value)}
                                                placeholder="e.g. Solar Powered Diya System"
                                                className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl px-4 py-3 text-[#3B0F0F] placeholder:text-[#8C7A6B] focus:border-[#6B1717] outline-none transition-all text-sm"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-[#6B1717] uppercase tracking-wider">{t.ecoCoreVision}</label>
                                            <textarea
                                                value={innovationDesc}
                                                onChange={(e) => setInnovationDesc(e.target.value)}
                                                placeholder="Explain how it saves the environment while upholding Vedic practices..."
                                                rows={4}
                                                className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl px-4 py-3 text-[#3B0F0F] placeholder:text-[#8C7A6B] focus:border-[#6B1717] outline-none transition-all resize-none text-sm"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => {
                                            const cleanName = DOMPurify.sanitize(innovationName);
                                            const cleanDesc = DOMPurify.sanitize(innovationDesc);

                                            if (cleanName.length < 3 || cleanDesc.length < 10) {
                                                addToast('Please provide a more detailed innovation proposal.', 'error');
                                                return;
                                            }

                                            addToast('Innovation submitted! Our Vedic Engineers will review it within 48 hours.', 'success');
                                            setInnovationName('');
                                            setInnovationDesc('');
                                        }}
                                        disabled={!innovationName || !innovationDesc}
                                        className="w-full py-3.5 bg-[#6B1717] hover:bg-[#8B2500] text-white rounded-full font-serif font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-40 shadow-md"
                                    >
                                        <Icon name="upload" className="w-4 h-4" />
                                        {t.ecoSubmitReview}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};
