import React, { useRef, useEffect, useState, useMemo } from 'react';
import { I18nContent, Language, IconName } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { getDailySloka, getDailyPanchang } from '../services/aiService';
import { calculateDayDetails } from '../utils/vedicCalendar';

interface PanchangModalProps {
    onClose: () => void;
    t: I18nContent;
    language: Language;
}

export const PanchangModal = ({ onClose, t, language }: PanchangModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    const [sloka, setSloka] = useState<any>(null);
    const [loadingSloka, setLoadingSloka] = useState(true);

    const [panchangData, setPanchangData] = useState<any>(null);
    const [loadingPanchang, setLoadingPanchang] = useState(true);

    const todayDetails = useMemo(() => {
        return calculateDayDetails(new Date());
    }, []);

    useEffect(() => {
        // Fetch Daily Sloka
        getDailySloka(language).then(data => {
            setSloka(data);
            setLoadingSloka(false);
        }).catch(() => setLoadingSloka(false));

        // Fetch AI Generated Panchang
        getDailyPanchang(language).then(data => {
            setPanchangData(data);
            setLoadingPanchang(false);
        }).catch(() => setLoadingPanchang(false));
    }, [language]);

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto" onClick={onClose}>
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="panchang-modal-title"
                className="bg-[#FFFDF9] rounded-3xl shadow-2xl w-full max-w-xl p-6 md:p-8 relative border border-[#E8DFC9] my-8 overflow-hidden max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />

                <button
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute top-4 right-4 text-[#8C6D35] hover:text-[#6B1717] transition-colors text-2xl font-bold z-10 w-9 h-9 rounded-full bg-[#FAF5ED] flex items-center justify-center border border-[#E8DFC9]"
                >
                    &times;
                </button>

                {/* Header */}
                <div className="text-center mb-6 relative z-10">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-300/40 flex items-center justify-center mx-auto mb-3 shadow-md">
                        <Icon name="sun" className="w-8 h-8 text-[#B45309] animate-spin-slow" />
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5ED] text-[#8C6D35] text-[10px] font-bold uppercase tracking-widest border border-amber-300/40 mb-2 shadow-xs">
                        <span>🕉️</span>
                        <span>{todayDetails.weekdaySanskrit} • दैनिक पञ्चाङ्ग</span>
                    </div>
                    <h2 id="panchang-modal-title" className="text-2xl md:text-3xl font-cormorant font-bold text-[#3B0F0F]">
                        Daily Vedic Panchang & Auspicious Times
                    </h2>
                    <p className="text-xs text-[#795548] font-serif mt-1">
                        {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                {/* SPECIAL HIGHLIGHT: WHY TODAY IS SPECIAL */}
                <div className="mb-6 p-4 md:p-5 rounded-2xl bg-gradient-to-br from-amber-50 via-[#FAF5ED] to-amber-100/40 border border-amber-300/60 shadow-xs relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                            <span className="text-lg">🪔</span>
                            <h4 className="font-serif font-bold text-xs uppercase tracking-widest text-[#6B1717]">
                                Why Today is Special (आज का विशेष महत्व)
                            </h4>
                        </div>
                        {todayDetails.isSpecialVrata && (
                            <span className="text-[9px] font-bold uppercase tracking-wider text-white bg-[#6B1717] px-2 py-0.5 rounded-full shadow-2xs">
                                {todayDetails.vrataBadge || 'Special Vrata'}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/90 border border-amber-200/80 mb-3">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm flex-shrink-0"
                            style={{ backgroundColor: todayDetails.deityColor }}
                        >
                            <Icon name={todayDetails.deityIcon as IconName} className="w-5 h-5" />
                        </div>
                        <div>
                            <span className="text-[9px] uppercase font-bold text-[#8C6D35] block">Ruling Divine Energy</span>
                            <span className="font-serif font-bold text-sm text-[#3B0F0F]">{todayDetails.rulingDeity}</span>
                            <span className="text-[11px] text-[#6D4C41] block">{todayDetails.rulingDeityTitle}</span>
                        </div>
                    </div>

                    <p className="text-xs text-[#3E1212] leading-relaxed mb-2 font-medium">
                        {todayDetails.whySpecial}
                    </p>
                    <p className="text-[11px] text-[#795548] italic leading-relaxed">
                        {todayDetails.spiritualSignificanceHindi}
                    </p>

                    {/* Prescribed Mantra */}
                    <div className="mt-3 pt-3 border-t border-amber-200/60">
                        <span className="text-[9px] uppercase font-bold text-[#8C6D35] block">Prescribed Mantra of the Day</span>
                        <p className="font-scripture text-sm text-[#6B1717] font-bold mt-0.5">
                            {todayDetails.recommendedSadhana.mantra}
                        </p>
                        <p className="text-[10px] text-[#7D5A50] italic">
                            &ldquo;{todayDetails.recommendedSadhana.mantraMeaning}&rdquo;
                        </p>
                    </div>
                </div>

                {/* Panchang Core Metrics */}
                <div className="grid grid-cols-2 gap-3 mb-6 relative z-10 text-xs">
                    <div className="bg-[#FAF5ED] p-3.5 rounded-2xl border border-[#E8DFC9] shadow-2xs">
                        <div className="text-[10px] font-bold text-[#8C6D35] uppercase mb-1 flex items-center gap-1">
                            <Icon name="moon" className="w-3.5 h-3.5 text-amber-700" />
                            <span>Tithi & Paksha</span>
                        </div>
                        <div className="font-bold text-sm text-[#3B0F0F]">{todayDetails.tithiName}</div>
                        <div className="text-[10px] text-[#6D4C41]">{todayDetails.paksha}</div>
                    </div>

                    <div className="bg-[#FAF5ED] p-3.5 rounded-2xl border border-[#E8DFC9] shadow-2xs">
                        <div className="text-[10px] font-bold text-[#8C6D35] uppercase mb-1 flex items-center gap-1">
                            <Icon name="star" className="w-3.5 h-3.5 text-amber-700" />
                            <span>Nakshatra</span>
                        </div>
                        <div className="font-bold text-sm text-[#3B0F0F]">{todayDetails.nakshatra}</div>
                        <div className="text-[10px] text-[#6D4C41]">Cosmic Constellation</div>
                    </div>

                    <div className="bg-[#FAF5ED] p-3.5 rounded-2xl border border-[#E8DFC9] shadow-2xs">
                        <div className="text-[10px] font-bold text-emerald-800 uppercase mb-1 flex items-center gap-1">
                            <Icon name="sun" className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Brahma & Abhijit</span>
                        </div>
                        <div className="font-bold text-xs text-[#2E7D32]">Abhijit: {todayDetails.muhurats.abhijitMuhurat}</div>
                        <div className="text-[10px] text-[#556B2F]">Brahma: {todayDetails.muhurats.brahmaMuhurta}</div>
                    </div>

                    <div className="bg-[#FAF5ED] p-3.5 rounded-2xl border border-[#E8DFC9] shadow-2xs">
                        <div className="text-[10px] font-bold text-red-700 uppercase mb-1 flex items-center gap-1">
                            <Icon name="clock" className="w-3.5 h-3.5 text-red-600" />
                            <span>Rahu Kaalam (अशुभ)</span>
                        </div>
                        <div className="font-bold text-xs text-red-600">{todayDetails.muhurats.rahuKaal}</div>
                        <div className="text-[10px] text-[#7D5A50]">Avoid starting key tasks</div>
                    </div>
                </div>

                {/* Daily Sloka Section */}
                <div className="bg-[#FAF5ED] p-4 md:p-5 rounded-2xl border border-[#E8DFC9] relative z-10">
                    <h3 className="font-serif font-bold text-xs uppercase tracking-widest text-[#6B1717] mb-2 flex items-center gap-2">
                        <Icon name="book-open" className="w-4 h-4 text-amber-700" />
                        <span>Daily Sloka of Wisdom</span>
                    </h3>
                    {loadingSloka ? (
                        <div className="flex justify-center py-4"><Icon name="lotus" className="w-6 h-6 sacred-emblem-breathe text-amber-600" /></div>
                    ) : sloka ? (
                        <div className="space-y-2 text-center">
                            <p className="font-scripture text-base sm:text-lg text-[#3B0F0F] font-bold leading-relaxed">{sloka.sloka_devanagari}</p>
                            <p className="text-xs italic text-[#795548]">{sloka.sloka_transliteration}</p>
                            <div className="h-px bg-amber-300/40 w-1/2 mx-auto my-1.5" />
                            <p className="text-xs text-[#5D4037] leading-relaxed">{sloka.meaning}</p>
                        </div>
                    ) : (
                        <p className="text-center text-xs text-amber-700">Daily scripture contemplation.</p>
                    )}
                </div>

                {/* Action Footer */}
                <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-[#E8DFC9]">
                    <button
                        onClick={onClose}
                        className="btn-primary py-2.5 px-6 text-xs uppercase tracking-widest rounded-full"
                    >
                        Understood • Pranam 🙏
                    </button>
                </div>
            </div>
        </div>
    );
};
