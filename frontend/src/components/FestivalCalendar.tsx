import React, { useState, useEffect, useMemo } from 'react';
import { Festival, I18nContent, Language, IconName } from '../types';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';
import { Icon } from './Icon';
import { calculateDayDetails, getMonthCalendar, DaySignificance } from '../utils/vedicCalendar';
import { motion, AnimatePresence } from 'motion/react';

interface FestivalCalendarProps {
    t: I18nContent;
    language?: Language;
    onBookPooja?: () => void;
    onStartChanting?: () => void;
}

const Countdown = ({ toDate }: { toDate: Date }) => {
    const calculateTimeLeft = () => {
        const difference = +new Date(toDate) - +new Date();
        let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };
        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };
    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);
    useEffect(() => {
        const timer = setTimeout(() => setTimeLeft(calculateTimeLeft()), 1000);
        return () => clearTimeout(timer);
    });
    return (
        <div className="flex justify-center gap-2 text-xs font-mono">
            <div className="bg-[#FAF5ED] px-2 py-1 rounded border border-[#E8DFC9]"><span className="font-bold text-base text-[#6B1717]">{timeLeft.days}</span>d</div>
            <div className="bg-[#FAF5ED] px-2 py-1 rounded border border-[#E8DFC9]"><span className="font-bold text-base text-[#6B1717]">{timeLeft.hours}</span>h</div>
            <div className="bg-[#FAF5ED] px-2 py-1 rounded border border-[#E8DFC9]"><span className="font-bold text-base text-[#6B1717]">{timeLeft.minutes}</span>m</div>
            <div className="bg-[#FAF5ED] px-2 py-1 rounded border border-[#E8DFC9]"><span className="font-bold text-base text-[#6B1717]">{timeLeft.seconds}</span>s</div>
        </div>
    );
};

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const HINDU_MASA_NAMES = [
    'Pausha / Magha', 'Magha / Phalguna', 'Phalguna / Chaitra', 'Chaitra / Vaishakha',
    'Vaishakha / Jyeshtha', 'Jyeshtha / Ashadha', 'Ashadha / Shravana', 'Shravana / Bhadrapada',
    'Bhadrapada / Ashwina', 'Ashwina / Kartika', 'Kartika / Margashirsha', 'Margashirsha / Pausha'
];

const WEEKDAY_HEADERS = [
    { en: 'Sun', hi: 'रवि', icon: '☀️' },
    { en: 'Mon', hi: 'सोम', icon: '🌙' },
    { en: 'Tue', hi: 'मंगल', icon: '🔥' },
    { en: 'Wed', hi: 'बुध', icon: '🌿' },
    { en: 'Thu', hi: 'गुरु', icon: '🔱' },
    { en: 'Fri', hi: 'शुक्र', icon: '🪷' },
    { en: 'Sat', hi: 'शनि', icon: '⚖️' },
];

export const FestivalCalendar = ({ t, language = Language.EN, onBookPooja, onStartChanting }: FestivalCalendarProps) => {
    const today = useMemo(() => new Date(), []);
    const [viewMode, setViewMode] = useState<'calendar' | 'festivals'>('calendar');
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth());
    const [selectedDate, setSelectedDate] = useState<Date>(today);
    
    // Festival list state
    const [festivals, setFestivals] = useState<Festival[]>([]);
    const [isLoadingFestivals, setIsLoadingFestivals] = useState(true);
    const [filterRange, setFilterRange] = useState<'month' | 'quarter' | 'all'>('month');
    const { addToast } = useToast();

    // Calculate details for the selected day
    const selectedDayDetails = useMemo(() => {
        return calculateDayDetails(selectedDate);
    }, [selectedDate]);

    // Calculate calendar matrix for current month
    const monthDays = useMemo(() => {
        return getMonthCalendar(currentYear, currentMonth);
    }, [currentYear, currentMonth]);

    // Leading empty days offset for calendar grid
    const firstDayOfWeek = useMemo(() => {
        return new Date(currentYear, currentMonth, 1).getDay();
    }, [currentYear, currentMonth]);

    // Fetch festival list
    const doFetchFestivals = async () => {
        setIsLoadingFestivals(true);
        try {
            const data = await api.getFestivals(language);
            const processedData = data.map(f => {
                let nextOccurrence: Date | undefined;
                try {
                    const parsed = new Date(f.date);
                    if (!isNaN(parsed.getTime())) {
                        nextOccurrence = parsed;
                    }
                } catch(e) { console.warn('Could not parse festival date:', f.date, e); }
                return { ...f, nextOccurrence };
            }).sort((a,b) => (a.nextOccurrence?.getTime() || Infinity) - (b.nextOccurrence?.getTime() || Infinity));

            setFestivals(processedData);
        } catch (err) {
            console.error('Error fetching festivals:', err);
        } finally {
            setIsLoadingFestivals(false);
        }
    };

    useEffect(() => {
        doFetchFestivals();
        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            if (customEvent.detail?.key === 'festivals') {
                doFetchFestivals();
            }
        };
        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        return () => window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
    }, []);

    const prevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(prev => prev - 1);
        } else {
            setCurrentMonth(prev => prev - 1);
        }
    };

    const nextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(prev => prev + 1);
        } else {
            setCurrentMonth(prev => prev + 1);
        }
    };

    const jumpToToday = () => {
        const now = new Date();
        setCurrentYear(now.getFullYear());
        setCurrentMonth(now.getMonth());
        setSelectedDate(now);
    };

    const filteredFestivals = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);

        if (filterRange === 'all') {
            return festivals.filter(f => f.nextOccurrence && f.nextOccurrence >= now);
        }
        if (filterRange === 'month') {
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
            endOfMonth.setHours(23, 59, 59, 999);
            return festivals.filter(f => f.nextOccurrence && f.nextOccurrence >= startOfMonth && f.nextOccurrence <= endOfMonth);
        }
        if (filterRange === 'quarter') {
            const endOfQuarter = new Date(now);
            endOfQuarter.setDate(now.getDate() + 90);
            endOfQuarter.setHours(23, 59, 59, 999);
            return festivals.filter(f => f.nextOccurrence && f.nextOccurrence >= now && f.nextOccurrence <= endOfQuarter);
        }
        return festivals;
    }, [festivals, filterRange]);

    const nextFestivalId = useMemo(() => {
        const upcoming = festivals.filter(f => f.nextOccurrence && f.nextOccurrence >= new Date());
        return upcoming.length > 0 ? upcoming[0].id : null;
    }, [festivals]);

    const handleSubscribe = () => {
        addToast("🔔 Subscribed to auspicious festival & vrata alerts!", 'success');
    };

    return (
        <div className="w-full">
            {/* View Mode Toggle: Interactive Vedic Calendar vs Major Festival List */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
                <div>
                    <h3 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F] flex items-center gap-2">
                        <span>🕉️</span>
                        <span>Vedic Dharma Calendar & Daily Significance</span>
                    </h3>
                    <p className="text-xs sm:text-sm text-[#795548] font-light mt-0.5">
                        Discover the ruling deities, planetary alignments, tithis, and divine reasons why each day is sacred.
                    </p>
                </div>

                <div className="flex items-center p-1 bg-[#FAF5ED] rounded-full border border-[#E8DFC9] shadow-xs">
                    <button
                        onClick={() => setViewMode('calendar')}
                        className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-serif font-bold transition-all ${
                            viewMode === 'calendar'
                                ? 'bg-[#6B1717] text-white shadow-md'
                                : 'text-[#5D4037] hover:text-[#6B1717]'
                        }`}
                    >
                        <Icon name="calendar" className="w-3.5 h-3.5" />
                        <span>Daily Calendar & Special Day</span>
                    </button>
                    <button
                        onClick={() => setViewMode('festivals')}
                        className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-serif font-bold transition-all ${
                            viewMode === 'festivals'
                                ? 'bg-[#6B1717] text-white shadow-md'
                                : 'text-[#5D4037] hover:text-[#6B1717]'
                        }`}
                    >
                        <Icon name="sparkles" className="w-3.5 h-3.5" />
                        <span>Major Utsavas & Festivals</span>
                    </button>
                </div>
            </div>

            {viewMode === 'calendar' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* LEFT / TOP: Interactive Monthly Calendar Grid (7 cols) */}
                    <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E8DFC9] rounded-3xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(140,109,53,0.08)]">
                        {/* Month Navigation Header */}
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8DFC9]">
                            <div>
                                <h4 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F]">
                                    {MONTH_NAMES[currentMonth]} {currentYear}
                                </h4>
                                <p className="text-[11px] font-serif font-semibold text-[#8C6D35] uppercase tracking-wider">
                                    Vedic Month: {HINDU_MASA_NAMES[currentMonth]}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={jumpToToday}
                                    className="px-3 py-1.5 text-xs font-serif font-bold bg-[#FAF5ED] text-[#6B1717] hover:bg-[#F2E8D5] border border-amber-300/40 rounded-full transition-all"
                                    title="Jump to Today"
                                >
                                    Today (आज)
                                </button>
                                <button
                                    onClick={prevMonth}
                                    className="w-8 h-8 rounded-full border border-[#E8DFC9] bg-[#FAF5ED] hover:bg-white text-[#3B0F0F] flex items-center justify-center transition-all shadow-xs"
                                    title="Previous Month"
                                    aria-label="Previous Month"
                                >
                                    &larr;
                                </button>
                                <button
                                    onClick={nextMonth}
                                    className="w-8 h-8 rounded-full border border-[#E8DFC9] bg-[#FAF5ED] hover:bg-white text-[#3B0F0F] flex items-center justify-center transition-all shadow-xs"
                                    title="Next Month"
                                    aria-label="Next Month"
                                >
                                    &rarr;
                                </button>
                            </div>
                        </div>

                        {/* Weekday Labels */}
                        <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                            {WEEKDAY_HEADERS.map((w, idx) => (
                                <div key={idx} className="py-1">
                                    <span className="text-[10px] text-amber-700 block">{w.icon}</span>
                                    <span className="text-xs font-serif font-bold text-[#3B0F0F] block">{w.en}</span>
                                    <span className="text-[9px] text-[#8C6D35] block font-light">{w.hi}</span>
                                </div>
                            ))}
                        </div>

                        {/* Calendar Day Cells */}
                        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                            {/* Empty offset cells */}
                            {[...Array(firstDayOfWeek)].map((_, i) => (
                                <div key={`empty-${i}`} className="min-h-[58px] sm:min-h-[70px] bg-transparent rounded-xl" />
                            ))}

                            {/* Actual day cells */}
                            {monthDays.map((day) => {
                                const isSelected = selectedDate.getFullYear() === day.date.getFullYear() &&
                                                   selectedDate.getMonth() === day.date.getMonth() &&
                                                   selectedDate.getDate() === day.date.getDate();

                                return (
                                    <button
                                        key={day.dayNumber}
                                        onClick={() => setSelectedDate(day.date)}
                                        className={`group relative min-h-[58px] sm:min-h-[70px] p-1.5 sm:p-2 rounded-xl text-left transition-all duration-200 flex flex-col justify-between border cursor-pointer hover:-translate-y-0.5 active:scale-95 ${
                                            isSelected
                                                ? 'bg-[#6B1717] text-white border-[#6B1717] shadow-lg scale-102 z-10'
                                                : day.isToday
                                                ? 'bg-amber-50/90 text-[#3B0F0F] border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.35)]'
                                                : 'bg-[#FAF5ED]/50 text-[#3B0F0F] border-[#E8DFC9]/70 hover:bg-[#FAF5ED] hover:border-amber-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span className={`text-sm sm:text-base font-bold font-serif leading-none ${isSelected ? 'text-amber-200' : ''}`}>
                                                {day.dayNumber}
                                            </span>
                                            {day.isToday && (
                                                <span className={`text-[8px] font-bold uppercase tracking-wider px-1 py-0.2 rounded-full ${
                                                    isSelected ? 'bg-amber-400 text-[#3E1212]' : 'bg-[#6B1717] text-white'
                                                }`}>
                                                    Today
                                                </span>
                                            )}
                                        </div>

                                        {/* Tithi name and Vrata badge */}
                                        <div className="mt-1">
                                            <p className={`text-[9px] line-clamp-1 leading-tight ${
                                                isSelected ? 'text-amber-100 font-medium' : 'text-[#7D5A50]'
                                            }`}>
                                                {day.tithiName.split(' ')[0]}
                                            </p>
                                            {day.isSpecialVrata && (
                                                <div className="flex items-center gap-0.5 mt-0.5">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                                    <span className={`text-[8px] font-bold line-clamp-1 ${
                                                        isSelected ? 'text-yellow-300' : 'text-amber-700'
                                                    }`}>
                                                        {day.vrataBadge?.split(' ')[1] || 'Vrata'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Calendar Legend */}
                        <div className="mt-6 pt-4 border-t border-[#E8DFC9] flex flex-wrap items-center justify-between gap-3 text-xs text-[#795548]">
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                                <span>Special Vrata (Ekadashi, Pradosham, Purnima, Amavasya)</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-2.5 h-2.5 rounded-full bg-[#6B1717]" />
                                <span>Selected Day</span>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: "Why This Day is Special" Sanctuary Spotlight (5 cols) */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedDate.toISOString()}
                            initial={{ opacity: 0, y: 14, scale: 0.985 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.985 }}
                            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                            className="lg:col-span-5 bg-gradient-to-b from-[#FFFDF9] via-[#FAF5ED] to-[#F5ECE0] border-2 border-amber-300/60 rounded-3xl p-6 sm:p-7 shadow-[0_12px_40px_rgba(140,109,53,0.12)] relative overflow-hidden"
                        >
                            {/* Decorative ambient corner glow */}
                            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

                            {/* Header: Special Day Badge & Date */}
                            <div className="flex items-center justify-between gap-2 mb-4">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6B1717] text-white text-[10px] font-bold uppercase tracking-widest shadow-sm">
                                    <span>🪔</span>
                                    <span>{selectedDayDetails.isToday ? "Today's Sacred Dossier" : "Sacred Day Dossier"}</span>
                                </div>
                                <span className="text-xs font-serif font-bold text-[#8C6D35]">
                                    {selectedDayDetails.weekdaySanskrit}
                                </span>
                            </div>

                            {/* Title of the Day */}
                            <h3 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F] mb-1 leading-tight">
                                {selectedDayDetails.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                            </h3>
                            <p className="text-xs font-serif text-[#6B1717] font-semibold mb-4">
                                {selectedDayDetails.tithiName} • {selectedDayDetails.paksha} • {selectedDayDetails.nakshatra} Nakshatra
                            </p>

                            {/* Special Vrata Alert Banner (if applicable) */}
                            {selectedDayDetails.isSpecialVrata && (
                                <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 via-amber-400/10 to-amber-500/20 border border-amber-400/50 flex items-start gap-3 shadow-xs">
                                    <span className="text-2xl flex-shrink-0">✨</span>
                                    <div>
                                        <h5 className="font-serif font-bold text-xs uppercase tracking-wide text-[#6B1717]">
                                            {selectedDayDetails.vrataName || selectedDayDetails.vrataBadge}
                                        </h5>
                                        <p className="text-xs text-[#5D4037] leading-relaxed mt-0.5">
                                            Auspicious day for intense devotion, fasting, sacred vows, and charitable deeds.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Presiding Deity & Energy Card */}
                            <div className="mb-5 p-4 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] shadow-xs flex items-center gap-4">
                                <div
                                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md flex-shrink-0"
                                    style={{ backgroundColor: selectedDayDetails.deityColor }}
                                >
                                    <Icon name={selectedDayDetails.deityIcon as IconName} className="w-6 h-6" />
                                </div>
                                <div>
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-[#8C6D35] block">
                                        Presiding Divine Energy
                                    </span>
                                    <h4 className="font-serif font-bold text-base text-[#3B0F0F] leading-tight">
                                        {selectedDayDetails.rulingDeity}
                                    </h4>
                                    <p className="text-[11px] text-[#6D4C41] mt-0.5 line-clamp-1">
                                        {selectedDayDetails.rulingDeityTitle}
                                    </p>
                                </div>
                            </div>

                            {/* WHY THIS DAY IS SPECIAL (Spiritual Significance Core Narrative) */}
                            <div className="mb-5">
                                <h4 className="text-xs font-serif font-bold uppercase tracking-widest text-[#6B1717] mb-2 flex items-center gap-1.5">
                                    <span>🔱</span>
                                    <span>Why This Day is Special (दिन का आध्यात्मिक महत्व)</span>
                                </h4>
                                <div className="p-4 rounded-2xl bg-[#FFFDF9]/90 border border-[#E8DFC9] text-[#3E1212] text-xs sm:text-sm leading-relaxed space-y-2 shadow-2xs font-light">
                                    <p className="font-medium text-[#6B1717]">
                                        {selectedDayDetails.whySpecial}
                                    </p>
                                    <p className="text-[#6D4C41] italic text-xs">
                                        {selectedDayDetails.spiritualSignificanceHindi}
                                    </p>
                                </div>
                            </div>

                            {/* RECOMMENDED DAILY SADHANA & RITUAL */}
                            <div className="mb-5 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-3">
                                <div className="flex items-center gap-2">
                                    <span className="text-base text-amber-700">🪔</span>
                                    <h5 className="font-serif font-bold text-xs uppercase tracking-wider text-[#6B1717]">
                                        Prescribed Sadhana & Offerings
                                    </h5>
                                </div>

                                <div>
                                    <span className="text-[10px] uppercase font-bold text-[#8C6D35] block mb-0.5">Mantra of the Day</span>
                                    <p className="font-scripture text-sm sm:text-base text-[#6B1717] font-semibold leading-relaxed">
                                        {selectedDayDetails.recommendedSadhana.mantra}
                                    </p>
                                    <p className="text-[11px] text-[#795548] italic mt-0.5">
                                        &ldquo;{selectedDayDetails.recommendedSadhana.mantraMeaning}&rdquo;
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-amber-200/60 text-xs">
                                    <div>
                                        <span className="text-[10px] font-bold text-[#8C6D35] uppercase block">Sacred Offering:</span>
                                        <span className="text-[#3B0F0F] text-[11px] font-medium">{selectedDayDetails.recommendedSadhana.sacredOffering}</span>
                                    </div>
                                    <div>
                                        <span className="text-[10px] font-bold text-[#8C6D35] uppercase block">Practice:</span>
                                        <span className="text-[#3B0F0F] text-[11px] font-medium">{selectedDayDetails.recommendedSadhana.spiritualPractice}</span>
                                    </div>
                                </div>
                            </div>

                            {/* AUSPICIOUS MUHURAT TIMINGS */}
                            <div className="mb-6">
                                <h5 className="text-[11px] font-serif font-bold uppercase tracking-wider text-[#8C6D35] mb-2 flex items-center gap-1.5">
                                    <Icon name="clock" className="w-3.5 h-3.5 text-[#6B1717]" />
                                    <span>Muhurats for {selectedDayDetails.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                </h5>

                                <div className="grid grid-cols-2 gap-2 text-[11px]">
                                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#E8DFC9]">
                                        <span className="text-[9px] uppercase font-bold text-emerald-800 block">Brahma Muhurta (ध्यान)</span>
                                        <span className="font-bold text-[#3B0F0F]">{selectedDayDetails.muhurats.brahmaMuhurta}</span>
                                    </div>
                                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#E8DFC9]">
                                        <span className="text-[9px] uppercase font-bold text-amber-800 block">Abhijit Muhurat (शुभ कार्य)</span>
                                        <span className="font-bold text-[#3B0F0F]">{selectedDayDetails.muhurats.abhijitMuhurat}</span>
                                    </div>
                                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#E8DFC9]">
                                        <span className="text-[9px] uppercase font-bold text-red-700 block">Rahu Kaalam (अशुभ)</span>
                                        <span className="font-bold text-red-600">{selectedDayDetails.muhurats.rahuKaal}</span>
                                    </div>
                                    <div className="p-2.5 rounded-xl bg-white/80 border border-[#E8DFC9]">
                                        <span className="text-[9px] uppercase font-bold text-[#8C6D35] block">Sunrise / Sunset</span>
                                        <span className="font-bold text-[#3B0F0F]">{selectedDayDetails.muhurats.sunrise} • {selectedDayDetails.muhurats.sunset}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Direct Call to Action */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => {
                                        window.location.hash = '/poojas';
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="btn-primary flex-1 py-3 text-xs uppercase tracking-widest rounded-full shadow-md"
                                >
                                    Offer Pooja Today 🙏
                                </button>
                                <button
                                    onClick={() => {
                                        window.location.hash = '/chantingZone';
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="bg-white hover:bg-[#FAF5ED] text-[#6B1717] border border-[#B8860B]/40 px-4 py-3 rounded-full text-xs font-serif font-bold uppercase tracking-wider transition-all"
                                >
                                    Chant Mantra
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            ) : (
                /* VIEW 2: CURATED MAJOR FESTIVALS & UTSAVAS */
                <div>
                    <div className="flex flex-wrap justify-center gap-2 mb-8">
                        {(['month', 'quarter', 'all'] as const).map(range => (
                            <button
                                key={range}
                                onClick={() => setFilterRange(range)}
                                className={`px-5 py-2 text-xs font-serif font-bold rounded-full transition-all duration-300 ${
                                    filterRange === range
                                        ? 'bg-[#6B1717] text-white shadow-md'
                                        : 'bg-white/80 text-[#5D4037] hover:bg-white border border-[#E8DFC9]'
                                }`}
                            >
                                {range === 'month' ? 'This Month' : range === 'quarter' ? 'Next 3 Months' : 'All Upcoming Festivals'}
                            </button>
                        ))}
                    </div>

                    {isLoadingFestivals ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="h-64 bg-white/80 rounded-2xl border border-[#E8DFC9] animate-pulse" />
                            ))}
                        </div>
                    ) : filteredFestivals.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredFestivals.map((festival) => {
                                const isNext = festival.id === nextFestivalId;
                                return (
                                    <div
                                        key={festival.id}
                                        className={`p-6 rounded-2xl bg-white/95 border transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-lg hover:-translate-y-1 ${
                                            isNext
                                                ? 'border-amber-400 shadow-[0_8px_30px_rgba(212,175,55,0.18)]'
                                                : 'border-[#E8DFC9] hover:border-amber-300'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C6D35] bg-[#FAF5ED] px-2.5 py-1 rounded-full border border-amber-300/40">
                                                    {festival.date}
                                                </span>
                                                {isNext && (
                                                    <span className="text-[9px] font-bold uppercase tracking-widest text-white bg-[#6B1717] px-2.5 py-1 rounded-full animate-pulse">
                                                        Next Utsava
                                                    </span>
                                                )}
                                            </div>

                                            <h4 className="font-cormorant text-2xl font-bold text-[#3B0F0F] mb-2">
                                                {festival.name}
                                            </h4>

                                            <p className="text-xs text-[#6D4C41] leading-relaxed mb-4 line-clamp-3">
                                                {festival.description}
                                            </p>
                                        </div>

                                        <div className="mt-auto pt-4 border-t border-[#E8DFC9]/70 space-y-3">
                                            {isNext && festival.nextOccurrence && (
                                                <div className="my-2 p-2 rounded-xl bg-amber-50/80 border border-amber-200">
                                                    <Countdown toDate={festival.nextOccurrence} />
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between">
                                                <button
                                                    onClick={handleSubscribe}
                                                    className="text-xs font-bold text-[#6B1717] hover:text-[#801C1C] transition-colors flex items-center gap-1.5"
                                                >
                                                    <Icon name="bell" className="w-3.5 h-3.5 text-amber-600" />
                                                    <span>Set Reminder</span>
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        window.location.hash = '/poojas';
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                    className="text-[11px] font-bold text-amber-800 hover:text-amber-900 border-b border-amber-400 pb-0.5"
                                                >
                                                    Book Special Seva &rarr;
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-white/60 rounded-3xl border border-[#E8DFC9] p-6 max-w-xl mx-auto">
                            <span className="text-3xl block mb-2">🪷</span>
                            <h4 className="font-cormorant text-xl font-bold text-[#3B0F0F] mb-1">
                                No Major Festivals in this specific filter window
                            </h4>
                            <p className="text-xs text-[#795548] mb-4">
                                Switch to "All Upcoming Festivals" or explore the Daily Vedic Calendar above to see the sacred spiritual significance of every single day.
                            </p>
                            <button
                                onClick={() => setFilterRange('all')}
                                className="btn-primary text-xs uppercase tracking-widest py-2 px-6 rounded-full"
                            >
                                View All Upcoming Festivals
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
