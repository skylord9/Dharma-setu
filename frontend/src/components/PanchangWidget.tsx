import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';
import { calculateDaySignificance } from '../utils/vedicCalendar';

const formatTimeFromMinutes = (totalMin: number): string => {
    const h = Math.floor(totalMin / 60);
    const m = totalMin % 60;
    const period = h >= 12 ? 'PM' : 'AM';
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${h12.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} ${period}`;
};

const getPanchangData = (date: Date) => {
    const sig = calculateDaySignificance(date);
    
    // Traditional Yama Ganda Muhurat slots per weekday (Sunday to Saturday)
    const yamaGandaSlots = [
        { start: 13 * 60 + 30, dur: 90 }, // Sun
        { start: 10 * 60 + 30, dur: 90 }, // Mon
        { start: 9 * 60, dur: 90 },       // Tue
        { start: 7 * 60 + 30, dur: 90 },  // Wed
        { start: 6 * 60, dur: 90 },       // Thu
        { start: 15 * 60, dur: 90 },      // Fri
        { start: 16 * 60 + 30, dur: 90 }, // Sat
    ];
    const yg = yamaGandaSlots[date.getDay()];
    const yamaGanda = `${formatTimeFromMinutes(yg.start)} - ${formatTimeFromMinutes(yg.start + yg.dur)}`;

    return {
        tithi: `${sig.tithiName} - ${sig.paksha}`,
        nakshatra: sig.nakshatra,
        sunrise: sig.muhurats.sunrise,
        sunset: sig.muhurats.sunset,
        rahuKaal: sig.muhurats.rahuKaal,
        yamaGanda
    };
};

export const PanchangWidget = () => {
    const [panchang, setPanchang] = useState(() => getPanchangData(new Date()));
    const [currentDate, setCurrentDate] = useState('');
    const [currentTime, setCurrentTime] = useState('');

    useEffect(() => {
        const updateWidget = () => {
            const d = new Date();
            const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            const timeOptions: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
            
            setCurrentDate(d.toLocaleDateString('en-IN', dateOptions));
            setCurrentTime(d.toLocaleTimeString('en-IN', timeOptions));
            setPanchang(getPanchangData(d));
        };

        // Initial call
        updateWidget();
        
        // Update every second for real-time feel
        const timer = setInterval(updateWidget, 1000);
        
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="bg-gradient-to-br from-white via-amber-50/60 to-orange-50/40 rounded-[2rem] p-6 lg:p-8 border border-amber-200/50 shadow-[0_8px_30px_rgba(180,83,9,0.06)] relative overflow-hidden group hover:border-amber-400/40 transition-colors duration-500">
            {/* Ambient warm glows */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-200/15 rounded-full blur-[80px] group-hover:bg-amber-200/25 transition-all duration-700 pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-200/10 rounded-full blur-[60px] pointer-events-none"></div>
            
            <div className="relative z-10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-amber-200/40 pb-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="p-2 bg-amber-100 rounded-xl border border-amber-200/80 shadow-sm">
                                <Icon name="sun" className="w-6 h-6 text-amber-600" />
                            </span>
                            <h2 className="text-2xl font-serif font-bold text-stone-800 tracking-widest">Daily Panchang</h2>
                        </div>
                        <p className="text-amber-700/70 text-sm tracking-widest uppercase font-medium">
                            {currentDate} <span className="mx-2 opacity-40">|</span> <span className="text-amber-600 font-bold">{currentTime}</span>
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-4 bg-amber-50 rounded-2xl p-3 border border-amber-200/60">
                        <div className="text-center px-4 border-r border-amber-200/40">
                            <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">Sunrise</p>
                            <p className="text-amber-600 font-bold tracking-wider text-sm">{panchang.sunrise}</p>
                        </div>
                        <div className="text-center px-4">
                            <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">Sunset</p>
                            <p className="text-orange-600 font-bold tracking-wider text-sm">{panchang.sunset}</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-amber-50/60 rounded-2xl p-5 border border-amber-200/40 hover:bg-amber-50 transition-colors flex items-start gap-4">
                        <div className="bg-amber-100 p-3 rounded-full shrink-0 border border-amber-200/60">
                            <Icon name="moon" className="w-5 h-5 text-amber-700" />
                        </div>
                        <div>
                            <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">Tithi (Lunar Day)</p>
                            <p className="text-stone-800 font-medium text-lg leading-snug">{panchang.tithi}</p>
                        </div>
                    </div>
                    
                    <div className="bg-amber-50/60 rounded-2xl p-5 border border-amber-200/40 hover:bg-amber-50 transition-colors flex items-start gap-4">
                        <div className="bg-amber-100 p-3 rounded-full shrink-0 border border-amber-200/60">
                            <Icon name="star" className="w-5 h-5 text-amber-700" />
                        </div>
                        <div>
                            <p className="text-[10px] text-stone-500 uppercase tracking-widest mb-1">Nakshatra (Constellation)</p>
                            <p className="text-stone-800 font-medium text-lg leading-snug">{panchang.nakshatra}</p>
                        </div>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-red-50 rounded-2xl p-4 border border-red-200/50 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] text-red-500 uppercase tracking-widest mb-1 flex items-center gap-1"><Icon name="alert-circle" className="w-3 h-3" /> Rahu Kaal</p>
                            <p className="text-red-700 font-bold tracking-wider text-sm">{panchang.rahuKaal}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-red-100 text-red-600 rounded uppercase tracking-widest border border-red-200/60 font-medium">Inauspicious</span>
                    </div>

                    <div className="bg-orange-50 rounded-2xl p-4 border border-orange-200/50 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] text-orange-500 uppercase tracking-widest mb-1 flex items-center gap-1"><Icon name="clock" className="w-3 h-3" /> Yama Ganda</p>
                            <p className="text-orange-700 font-bold tracking-wider text-sm">{panchang.yamaGanda}</p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-orange-100 text-orange-600 rounded uppercase tracking-widest border border-orange-200/60 font-medium">Avoid strictly</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
