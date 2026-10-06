import React, { useState } from 'react';
import { I18nContent, IconName } from '../types';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { CardAnimator } from './CardAnimator';

interface VedasViewProps {
  t: I18nContent;
}

const vedaDetails = {
    rigveda: {
        titleKey: 'rigvedaTitle',
        subtitleKey: 'rigvedaSubtitle',
        descKey: 'rigvedaDesc',
        kidDescKey: 'rigvedaKidDesc',
        topicsKey: 'rigvedaTopics',
        icon: 'flame' as IconName,
        color: '#fb8500',
        contentKey: 'rigveda'
    },
    samaveda: {
        titleKey: 'samavedaTitle',
        subtitleKey: 'samavedaSubtitle',
        descKey: 'samavedaDesc',
        kidDescKey: 'samavedaKidDesc',
        topicsKey: 'samavedaTopics',
        icon: 'om' as IconName,
        color: '#023047',
        contentKey: 'samaveda'
    },
    yajurveda: {
        titleKey: 'yajurvedaTitle',
        subtitleKey: 'yajurvedaSubtitle',
        descKey: 'yajurvedaDesc',
        kidDescKey: 'yajurvedaKidDesc',
        topicsKey: 'yajurvedaTopics',
        icon: 'diya' as IconName,
        color: '#219ebc',
        contentKey: 'yajurveda'
    },
    atharvaveda: {
        titleKey: 'atharvavedaTitle',
        subtitleKey: 'atharvavedaSubtitle',
        descKey: 'atharvavedaDesc',
        kidDescKey: 'atharvavedaKidDesc',
        topicsKey: 'atharvavedaTopics',
        icon: 'lotus' as IconName,
        color: '#8ecae6',
        contentKey: 'atharvaveda'
    }
};

export const VedasView = ({ t }: VedasViewProps) => {
    const [isKidFriendly, setIsKidFriendly] = useState(false);
    const { addToast } = useToast();
    const navigateTo = (path: string) => { window.location.hash = path; };

    return (
        <div className="min-h-full vedas-view-container p-4 sm:p-8 animate-fade-in">
            <div className="absolute top-4 right-4 z-10 flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <span className={`font-semibold ${isKidFriendly ? 'font-kid-friendly text-lg' : ''}`}>{t.kidFriendlyMode}</span>
                    <label className="toggle-switch-vedas">
                        <input type="checkbox" checked={isKidFriendly} onChange={() => setIsKidFriendly(!isKidFriendly)} />
                        <span className="slider-vedas"></span>
                    </label>
                </div>
            </div>

            <header className="text-center my-8">
                <div className="flex items-center justify-center gap-2 mb-2">
                    <span className="text-amber-700 text-xl">🪷</span>
                    <span className="text-xs font-serif font-bold uppercase tracking-[0.25em] text-[#8C6D35]">Sanatana Scriptures</span>
                    <span className="text-amber-700 text-xl">🪷</span>
                </div>
                <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold font-serif text-[#3B0F0F]">{t.vedasTitle}</h1>
                <p className="font-serif text-3xl md:text-5xl mt-2 text-[#6B1717] font-bold">वेदाः</p>
                <p className="mt-4 text-base sm:text-lg max-w-3xl mx-auto text-[#6D4C41] font-light leading-relaxed">{t.vedasSubtitle}</p>
            </header>

            <main className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                {Object.values(vedaDetails).map(veda => (
                    <CardAnimator key={veda.titleKey}>
                        <div className="veda-card-glow bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-3xl p-6 flex flex-col h-full shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:shadow-xl transition-all duration-300 group">
                            <div className="text-center mb-4">
                                <div className="inline-block p-4 bg-[#FAF5ED] rounded-full border border-[#E8DFC9] shadow-xs group-hover:scale-110 transition-transform" style={{ color: veda.color }}>
                                    <Icon name={veda.icon} className="w-12 h-12" />
                                </div>
                                <h2 className="text-2xl font-serif font-bold mt-3 text-[#3B0F0F]">{t[veda.titleKey as keyof I18nContent]}</h2>
                                <p className="text-sm font-serif font-semibold text-[#8C6D35] mt-0.5">{t[veda.subtitleKey as keyof I18nContent]}</p>
                            </div>
                            <div className={`p-4 rounded-2xl bg-[#FAF5ED]/80 border border-[#E8DFC9]/50 min-h-[160px] text-[#5D4037] leading-relaxed ${isKidFriendly ? 'font-serif text-lg' : 'text-sm'}`}>
                                <p>
                                    {isKidFriendly ? t[veda.kidDescKey as keyof I18nContent] : t[veda.descKey as keyof I18nContent]}
                                </p>
                            </div>
                            <div className="mt-auto pt-5">
                                <h4 className="font-serif font-bold text-sm text-[#3B0F0F] mb-1.5">{t.keyTopics}</h4>
                                <p className="text-xs italic text-[#795548] leading-relaxed line-clamp-2">{t[veda.topicsKey as keyof I18nContent]}</p>
                                <div className="flex justify-center items-center mt-6 gap-3">
                                    <button onClick={() => navigateTo(`/bookReader/${veda.contentKey}`)} className="bg-[#6B1717] hover:bg-[#801C1C] text-white px-4 py-2.5 rounded-full font-serif font-semibold text-xs tracking-wide shadow-sm flex-1 text-center transition-all cursor-pointer">{t.readNow}</button>
                                    <button onClick={() => addToast("Interactive content coming soon!", "info")} className="bg-[#FAF5ED] hover:bg-[#F3EAD8] text-[#3B0F0F] border border-[#E8DFC9] px-4 py-2.5 rounded-full font-serif font-semibold text-xs tracking-wide shadow-xs flex-1 text-center transition-all cursor-pointer">{t.explore}</button>
                                </div>
                            </div>
                        </div>
                    </CardAnimator>
                ))}
            </main>

            <footer className="mt-12 text-center">
                 <div className="max-w-md mx-auto bg-[#FFFDF9] p-5 rounded-2xl border border-[#E8DFC9] shadow-sm">
                    <h3 className="text-lg font-serif font-bold text-[#3B0F0F] flex items-center justify-center gap-2">
                        <span>🕉️</span> {t.spiritualTriviaTitle}
                    </h3>
                    <p className="mt-2 text-xs italic text-[#6D4C41] leading-relaxed">{t.spiritualTriviaContent}</p>
                 </div>
            </footer>
        </div>
    );
};
