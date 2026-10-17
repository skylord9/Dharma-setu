import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sloka, I18nContent, Language } from '../types';
import { SLOKA_DATA } from '../data/slokas';
import { explainScripture } from '../services/aiService';
import { Icon } from './Icon';
import { useTTS } from '../hooks/useTTS';
import { useToast } from '../contexts/ToastContext';
import { DeepamIcon } from './icons/HeritageIcons';
import { slokaAudioEngine } from '../utils/slokaAudioEngine';

interface SlokaOfTheDayProps {
    sloka?: Sloka;
    t: I18nContent;
    currentLanguage?: Language;
}

const LANGUAGES = [
    { code: Language.EN, label: 'English', native: 'English', flag: '🇬🇧' },
    { code: Language.HI, label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
    { code: Language.TE, label: 'Telugu', native: 'తెలుగు', flag: '🔱' },
];

const YouTubeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
);

export const SlokaOfTheDay: React.FC<SlokaOfTheDayProps> = ({ 
    sloka: initialSloka, 
    t, 
    currentLanguage = Language.EN 
}) => {
    // Current translation language for the card
    const [selectedLang, setSelectedLang] = useState<Language>(currentLanguage);
    
    // Day-based default index so it changes daily, but user can freely cycle all 10 slokas
    const [slokaIndex, setSlokaIndex] = useState<number>(() => {
        const dayOfYear = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
        return dayOfYear % (SLOKA_DATA[Language.EN]?.length || 10);
    });

    const [explanation, setExplanation] = useState('');
    const [isExplaining, setIsExplaining] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [isChantingAudio, setIsChantingAudio] = useState(false);
    const [isTanpuraActive, setIsTanpuraActive] = useState(true);
    const [showYouTubePlayer, setShowYouTubePlayer] = useState(false);
    const [chantTempo, setChantTempo] = useState<0.75 | 0.85 | 1.0>(0.85);

    const { speak, stop, isSupported, isSpeaking } = useTTS();
    const { addToast } = useToast();

    // Clean up Tanpura audio on unmount
    useEffect(() => {
        return () => {
            slokaAudioEngine.stopTanpura();
        };
    }, []);

    // Sync selectedLang if parent currentLanguage changes
    useEffect(() => {
        if (currentLanguage) {
            setSelectedLang(currentLanguage);
        }
    }, [currentLanguage]);

    // Active sloka based on current slokaIndex and selectedLang
    const currentList = SLOKA_DATA[selectedLang] || SLOKA_DATA[Language.EN] || [];
    const activeSloka: Sloka = currentList[slokaIndex] || initialSloka || currentList[0];

    const totalSlokas = currentList.length || 10;

    const stopAllAudio = () => {
        if (isSpeaking || isChantingAudio) {
            stop();
            setIsChantingAudio(false);
        }
        slokaAudioEngine.stopTanpura();
    };

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation();
        stopAllAudio();
        setExplanation('');
        setShowExplanation(false);
        setShowYouTubePlayer(false);
        setSlokaIndex((prev) => (prev - 1 + totalSlokas) % totalSlokas);
    };

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation();
        stopAllAudio();
        setExplanation('');
        setShowExplanation(false);
        setShowYouTubePlayer(false);
        setSlokaIndex((prev) => (prev + 1) % totalSlokas);
    };

    const handleLanguageChange = (lang: Language, e: React.MouseEvent) => {
        e.stopPropagation();
        stopAllAudio();
        setSelectedLang(lang);
        setExplanation('');
        setShowExplanation(false);
        const langObj = LANGUAGES.find(l => l.code === lang);
        addToast(`Translated to ${langObj?.native || lang}`, 'info');
    };

    const handleListen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isSupported) return;

        // If currently chanting or speaking, stop everything
        if (isChantingAudio || isSpeaking) {
            stopAllAudio();
            return;
        }

        // Close YouTube embed if open so audio streams do not conflict
        setShowYouTubePlayer(false);
        setIsChantingAudio(true);

        // 1. Start acoustic Tanpura drone if active
        if (isTanpuraActive) {
            slokaAudioEngine.startTanpura();
        }

        // 2. Play pure temple singing bowl chime
        slokaAudioEngine.playTempleBell();

        // 3. Begin measured Sanskrit chanting after the bell resonance begins
        const ttsLang = selectedLang === Language.TE ? 'te-IN' : selectedLang === Language.HI ? 'hi-IN' : 'en-IN';

        setTimeout(() => {
            speak(activeSloka.text, {
                lang: selectedLang === Language.TE ? 'te-IN' : 'hi-IN',
                rate: chantTempo === 0.75 ? 0.72 : chantTempo === 1.0 ? 0.95 : 0.78,
                pitch: 1.02,
                onEnd: () => {
                    // Chime at conclusion of verse
                    slokaAudioEngine.playTempleBell();
                    
                    // After a brief pause, speak translation in chosen vernacular
                    setTimeout(() => {
                        if (activeSloka.translation) {
                            speak(activeSloka.translation, {
                                lang: ttsLang,
                                rate: 0.88,
                                onEnd: () => {
                                    setIsChantingAudio(false);
                                    slokaAudioEngine.stopTanpura();
                                },
                                onError: () => {
                                    setIsChantingAudio(false);
                                    slokaAudioEngine.stopTanpura();
                                }
                            });
                        } else {
                            setIsChantingAudio(false);
                            slokaAudioEngine.stopTanpura();
                        }
                    }, 650);
                },
                onError: () => {
                    setIsChantingAudio(false);
                    slokaAudioEngine.stopTanpura();
                }
            });
        }, 400);
    };

    const toggleYouTube = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!showYouTubePlayer) {
            stopAllAudio(); // Stop TTS and Tanpura when switching to YouTube master audio
            setShowYouTubePlayer(true);
            addToast("Loading YouTube sacred recitation...", "info");
        } else {
            setShowYouTubePlayer(false);
        }
    };

    const handleExplainDeeper = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!showExplanation && !explanation) {
            setIsExplaining(true);
            setShowExplanation(true);
            try {
                const langName = selectedLang === Language.TE ? 'Telugu' : selectedLang === Language.HI ? 'Hindi' : 'English';
                const prompt = `Provide a profound, spiritually inspiring explanation in ${langName} for this sacred verse:\n"${activeSloka.text}"\nTransliteration: "${activeSloka.transliteration || activeSloka.translation}"\nMeaning: "${activeSloka.meaning}"\nDeity: "${activeSloka.deity || 'Divine'}"\nSource: "${activeSloka.source || 'Vedas'}"\nExplain: 1) Spiritual context, 2) Philosophical core, 3) How a modern seeker can practice this in daily life (sadhana).`;
                const result = await explainScripture(prompt);
                setExplanation(result);
            } catch (error) {
                console.error("Failed to get explanation", error);
                setExplanation(
                    selectedLang === Language.HI
                        ? "क्षमा करें, गुरुदेव इस समय गहन व्याख्या प्रदान नहीं कर सके। कृपया कुछ समय पश्चात पुनः प्रयास करें।"
                        : selectedLang === Language.TE
                        ? "క్షమించండి, గురువుగారు ఈ సమయంలో లోతైన వివరణను అందించలేకపోయారు. దయచేసి కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి."
                        : "Sorry, the Guru could not provide a deeper explanation at this time. Please try again later."
                );
            } finally {
                setIsExplaining(false);
            }
        } else {
            setShowExplanation(!showExplanation);
        }
    };

    const handleSave = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsSaved(!isSaved);
        addToast(
            isSaved 
                ? (selectedLang === Language.HI ? "सहेजे गए श्लोकों से हटाया गया" : selectedLang === Language.TE ? "భద్రపరచిన శ్లోకాల నుండి తీసివేయబడింది" : "Removed from saved insights") 
                : (selectedLang === Language.HI ? "आपके आध्यात्मिक संकलन में सहेजा गया" : selectedLang === Language.TE ? "మీ ఆధ్యాత్మిక సేకరణలో భద్రపరచబడింది" : "Saved to your sacred collection!"), 
            "success"
        );
    };

    const handleShare = (e: React.MouseEvent) => {
        e.stopPropagation();
        const headerTitle = selectedLang === Language.HI ? "॥ आज का पावन श्लोक ॥" : selectedLang === Language.TE ? "॥ నేటి దివ్య శ్లోకం ॥" : "🙏 Sacred Sloka of the Day";
        const ytLink = activeSloka.youtubeId ? `\n\nYouTube Sacred Rendition: https://www.youtube.com/watch?v=${activeSloka.youtubeId}` : '';
        const textToShare = `${headerTitle}\n\n${activeSloka.text}\n\n${activeSloka.transliteration ? `Chanting:\n${activeSloka.transliteration}\n\n` : ''}Translation:\n${activeSloka.translation}\n\nSpiritual Sadhana:\n${activeSloka.meaning}\n\nSource: ${activeSloka.source || 'Sanatana Dharma'}${activeSloka.deity ? ` | Deity: ${activeSloka.deity}` : ''}${ytLink}\n\n- Shared via Dharma Setu (dharma-setu.org)`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(textToShare);
            addToast(
                selectedLang === Language.HI ? "श्लोक कॉपी हो गया! व्हाट्सएप पर साझा करें।" : selectedLang === Language.TE ? "శ్లోకం కాపీ చేయబడింది! వాట్సాప్‌లో పంచుకోండి." : "Sloka copied to clipboard! Share it with loved ones.", 
                "success"
            );
        }
    };

    const getTranslationLabel = () => {
        if (selectedLang === Language.HI) return 'भावार्थ (सरल अनुवाद)';
        if (selectedLang === Language.TE) return 'తాత్పర్యం (అనువాదం)';
        return 'Translation & Meaning';
    };

    const getMeaningLabel = () => {
        if (selectedLang === Language.HI) return 'आध्यात्मिक रहस्य एवं साधना';
        if (selectedLang === Language.TE) return 'ఆధ్యాత్మిక సాధన & తత్వము';
        return 'Spiritual Sadhana & Context';
    };

    const youtubeSearchQuery = encodeURIComponent(`${activeSloka.transliteration?.split('\n')[0] || activeSloka.text.split('\n')[0]} sacred chant sloka`);

    return (
        <div className="relative bg-gradient-to-br from-[#FFFDF9] via-[#FAF5ED] to-[#F5ECE0] border-2 border-[#E8DFC9] rounded-3xl p-6 sm:p-10 text-center shadow-[0_12px_45px_rgba(140,109,53,0.08)] w-full overflow-hidden transition-all duration-500 hover:border-[#D4AF37]/50 hover:shadow-[0_16px_55px_rgba(140,109,53,0.14)]">
            {/* Subtle background sacred mandala watermark */}
            <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-gradient-to-tl from-amber-400/10 to-transparent pointer-events-none blur-2xl" />
            <div className="absolute -left-20 -top-20 w-80 h-80 rounded-full bg-gradient-to-br from-orange-400/10 to-transparent pointer-events-none blur-2xl" />
            
            {/* Top Bar: Navigation controls + 3-Language Instant Switcher + Action buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 relative z-20 pb-4 border-b border-[#E8DFC9]/70">
                {/* Sloka Carousel Controls */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handlePrev}
                        className="p-2 rounded-full bg-white/90 border border-[#E8DFC9] text-[#6B1717] hover:bg-[#FAF5ED] hover:border-[#D4AF37] transition-all shadow-xs cursor-pointer active:scale-95"
                        title="Previous Sacred Sloka"
                        aria-label="Previous sloka"
                    >
                        <Icon name="chevron-left" className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-serif font-bold text-[#801C1C] px-2.5 py-1 bg-amber-50 rounded-full border border-amber-200/80">
                        {slokaIndex + 1} / {totalSlokas}
                    </span>
                    <button
                        type="button"
                        onClick={handleNext}
                        className="p-2 rounded-full bg-white/90 border border-[#E8DFC9] text-[#6B1717] hover:bg-[#FAF5ED] hover:border-[#D4AF37] transition-all shadow-xs cursor-pointer active:scale-95"
                        title="Next Sacred Sloka"
                        aria-label="Next sloka"
                    >
                        <Icon name="chevron-right" className="w-4 h-4" />
                    </button>
                </div>

                {/* 3-Language Instant Translation Switcher (English | हिन्दी | తెలుగు) */}
                <div className="flex items-center gap-1.5 p-1 bg-white/90 rounded-full border border-[#D4AF37]/40 shadow-xs">
                    <span className="text-[11px] font-serif font-semibold text-[#8D6E63] pl-2 pr-1 hidden sm:inline">
                        Translate:
                    </span>
                    {LANGUAGES.map((lang) => {
                        const isActive = selectedLang === lang.code;
                        return (
                            <button
                                key={lang.code}
                                type="button"
                                onClick={(e) => handleLanguageChange(lang.code, e)}
                                className={`px-3 py-1 text-xs font-medium rounded-full transition-all duration-300 flex items-center gap-1.5 cursor-pointer ${
                                    isActive
                                        ? 'bg-gradient-to-r from-[#801C1C] to-[#6B1717] text-white shadow-sm font-semibold scale-105'
                                        : 'text-[#4A0E0E] hover:bg-amber-100/60'
                                }`}
                                title={`Translate to ${lang.label}`}
                            >
                                <span className="text-xs">{lang.flag}</span>
                                <span>{lang.native}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Bookmark & Share Actions */}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={handleSave}
                        className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                            isSaved 
                                ? 'bg-amber-500 border-amber-600 text-white shadow-sm' 
                                : 'bg-white/90 border-[#E8DFC9] text-[#6B1717] hover:bg-amber-50 hover:border-[#D4AF37]'
                        }`}
                        title={isSaved ? "Saved" : "Save to Spiritual Insights"}
                    >
                        <Icon name={isSaved ? "check" : "bookmark"} className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={handleShare}
                        className="p-2.5 rounded-full border border-[#E8DFC9] bg-white/90 text-[#6B1717] hover:bg-amber-50 hover:border-[#D4AF37] transition-all cursor-pointer shadow-xs"
                        title="Share Sloka with Family / WhatsApp"
                    >
                        <Icon name="share" className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Ornamental Central Header with Deity & Source Tags */}
            <div className="flex flex-col items-center justify-center mb-6 gap-2 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="h-px w-10 sm:w-16 bg-gradient-to-r from-transparent to-[#D4AF37]" />
                    <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 border border-[#D4AF37]/50 shadow-xs">
                        <Icon name="om" className="h-4 w-4 text-[#801C1C] animate-om-pulse" />
                        <h2 className="text-xs uppercase tracking-[0.25em] font-bold text-[#6B1717]">
                            {selectedLang === Language.HI ? 'दैनिक पावन श्लोक' : selectedLang === Language.TE ? 'నిత్య దివ్య శ్లోకం' : (t.dailySloka || 'Sacred Sloka of the Day')}
                        </h2>
                        <Icon name="om" className="h-4 w-4 text-[#801C1C] animate-om-pulse" style={{ animationDelay: '1.5s' }} />
                    </div>
                    <div className="h-px w-10 sm:w-16 bg-gradient-to-l from-transparent to-[#D4AF37]" />
                </div>

                {/* Presiding Deity & Sacred Source Badges */}
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                    {activeSloka.deity && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-serif font-semibold bg-[#6B1717]/10 text-[#6B1717] border border-[#6B1717]/20">
                            <span>🌺</span> {activeSloka.deity}
                        </span>
                    )}
                    {activeSloka.source && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-serif font-semibold bg-[#D4AF37]/15 text-[#8B6508] border border-[#D4AF37]/30">
                            <span>📜</span> {activeSloka.source}
                        </span>
                    )}
                    {activeSloka.youtubeTitle && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-serif font-semibold bg-red-50 text-red-700 border border-red-200">
                            <YouTubeIcon className="w-3.5 h-3.5 text-red-600" /> {activeSloka.youtubeTitle}
                        </span>
                    )}
                </div>
            </div>

            {/* Sacred Scripture Text Area with Animated Transition */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`${selectedLang}-${slokaIndex}`}
                    initial={{ opacity: 0, y: 12, filter: 'blur(3px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(3px)' }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10"
                >
                    {/* Primary Sacred Verse in Authentic Script */}
                    <div className="my-4 py-2 px-2">
                        <p className="text-2xl sm:text-4xl md:text-5xl font-scripture leading-relaxed text-[#3B0F0F] tracking-wide whitespace-pre-line drop-shadow-xs">
                            {activeSloka.text}
                        </p>
                    </div>

                    {/* Roman Transliteration with Diacritics (Chanting Aid) */}
                    {activeSloka.transliteration && (
                        <p className="text-sm sm:text-base font-serif italic text-[#7A5835] leading-relaxed max-w-2xl mx-auto mb-6 whitespace-pre-line px-4 py-2 rounded-xl bg-amber-50/50 border border-amber-200/40">
                            {activeSloka.transliteration}
                        </p>
                    )}

                    {/* Translation and Spiritual Sadhana Meaning */}
                    <div className="divider-temple my-6">
                        <DeepamIcon className="divider-icon text-amber-600" size={18} />
                    </div>

                    <div className="grid md:grid-cols-2 gap-6 text-left px-2 sm:px-6">
                        {/* Translation Column */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-white/80 border border-[#E8DFC9] shadow-xs hover:border-[#D4AF37]/40 transition-colors">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-1.5 h-4 bg-[#801C1C] rounded-full" />
                                <h4 className="text-xs uppercase tracking-wider font-bold text-[#801C1C]">
                                    {getTranslationLabel()}
                                </h4>
                            </div>
                            <p className="text-[#4A3B32] text-sm sm:text-base leading-relaxed font-serif">
                                {activeSloka.translation}
                            </p>
                        </div>

                        {/* Philosophical Meaning & Sadhana Column */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-white/80 border border-[#E8DFC9] shadow-xs hover:border-[#D4AF37]/40 transition-colors">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="w-1.5 h-4 bg-[#D4AF37] rounded-full" />
                                <h4 className="text-xs uppercase tracking-wider font-bold text-[#8B6508]">
                                    {getMeaningLabel()}
                                </h4>
                            </div>
                            <p className="text-[#4A3B32] text-sm sm:text-base leading-relaxed font-serif">
                                {activeSloka.meaning}
                            </p>
                        </div>
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* Sacred Audio Settings Toolbar (Tanpura Drone & Chanting Tempo) */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-serif text-[#7A5835] relative z-10 px-2">
                <button
                    type="button"
                    onClick={() => {
                        const next = !isTanpuraActive;
                        setIsTanpuraActive(next);
                        if (isChantingAudio) {
                            if (next) slokaAudioEngine.startTanpura();
                            else slokaAudioEngine.stopTanpura();
                        }
                        addToast(`Temple Tanpura ${next ? 'Activated 🪕' : 'Muted'}`, 'info');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all cursor-pointer ${
                        isTanpuraActive 
                            ? 'bg-amber-100/80 border-[#D4AF37] text-[#6B1717] font-semibold shadow-xs' 
                            : 'bg-white/80 border-[#E8DFC9] text-[#8D6E63] hover:bg-amber-50'
                    }`}
                    title="Toggle acoustic Tanpura drone"
                >
                    <span>🪕</span>
                    <span>Tanpura Drone: <strong>{isTanpuraActive ? 'ON' : 'OFF'}</strong></span>
                </button>

                {/* Tempo selector */}
                <div className="inline-flex items-center gap-1 p-0.5 bg-white/80 rounded-full border border-[#E8DFC9]">
                    <span className="pl-2 pr-1 text-[11px] text-[#8D6E63]">Tempo:</span>
                    {([0.75, 0.85, 1.0] as const).map(tempo => (
                        <button
                            key={tempo}
                            type="button"
                            onClick={() => setChantTempo(tempo)}
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                                chantTempo === tempo 
                                    ? 'bg-[#6B1717] text-white shadow-xs' 
                                    : 'text-[#5C3A21] hover:bg-amber-50'
                            }`}
                        >
                            {tempo === 0.75 ? 'Slow (Learn)' : tempo === 0.85 ? 'Normal' : 'Fast'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="mt-6 flex flex-wrap justify-center items-center gap-3 relative z-10">
                {/* 1. Divine Chanting (Voice + Tanpura + Temple Bells) */}
                <button
                    type="button"
                    onClick={handleListen}
                    disabled={!isSupported}
                    className={`flex items-center gap-2.5 px-6 py-3 rounded-full transition-all duration-300 font-serif font-bold text-xs uppercase tracking-wider cursor-pointer active:scale-95 ${
                        isChantingAudio || isSpeaking
                            ? 'bg-[#801C1C] text-white shadow-lg shadow-red-900/30 ring-4 ring-amber-300/40 animate-pulse'
                            : 'bg-gradient-to-r from-white to-amber-50/60 text-[#4A0E0E] hover:from-amber-50 hover:to-amber-100 hover:text-[#801C1C] border border-[#E8DFC9] hover:border-[#D4AF37] shadow-sm'
                    }`}
                >
                    <Icon name="speaker" className={`w-4 h-4 ${(isChantingAudio || isSpeaking) ? 'animate-bounce text-amber-300' : 'text-[#801C1C]'}`} />
                    <span>
                        {(isChantingAudio || isSpeaking)
                            ? (selectedLang === Language.HI ? 'विराम दें' : selectedLang === Language.TE ? 'ఆపండి' : 'Stop Divine Audio') 
                            : (selectedLang === Language.HI ? '🪷 दिव्य पाठ सुनें' : selectedLang === Language.TE ? '🪷 పవిత్ర గానం వినండి' : '🪷 Listen Divine Chant')}
                    </span>
                    {(isChantingAudio || isSpeaking) && (
                        <span className="flex items-center gap-0.5 ml-1">
                            <span className="w-1 h-3 bg-amber-300 animate-pulse rounded-full" />
                            <span className="w-1 h-4 bg-amber-300 animate-pulse rounded-full delay-100" />
                            <span className="w-1 h-2 bg-amber-300 animate-pulse rounded-full delay-200" />
                        </span>
                    )}
                </button>

                {/* 2. YouTube Master Recitation Button */}
                <button
                    type="button"
                    onClick={toggleYouTube}
                    className={`flex items-center gap-2.5 px-6 py-3 rounded-full transition-all duration-300 font-serif font-bold text-xs uppercase tracking-wider cursor-pointer active:scale-95 ${
                        showYouTubePlayer
                            ? 'bg-red-600 text-white shadow-lg shadow-red-600/30 ring-4 ring-red-300/50'
                            : 'bg-white text-red-700 hover:bg-red-50 border border-red-200 hover:border-red-400 shadow-sm'
                    }`}
                >
                    <YouTubeIcon className={`w-4 h-4 ${showYouTubePlayer ? 'text-white' : 'text-red-600'}`} />
                    <span>
                        {showYouTubePlayer 
                            ? 'Hide YouTube Player' 
                            : (selectedLang === Language.HI ? '▶ यूट्यूब पर सुनें' : selectedLang === Language.TE ? '▶ యూట్యూబ్ గానం' : '▶ Master Voice (YouTube)')}
                    </span>
                </button>

                {/* 3. AI Guru Deeper Wisdom Button */}
                <button
                    type="button"
                    onClick={handleExplainDeeper}
                    disabled={isExplaining}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-full transition-all duration-300 font-serif font-bold text-xs uppercase tracking-wider cursor-pointer active:scale-95 ${
                        showExplanation
                            ? 'bg-amber-100 text-[#801C1C] border border-[#D4AF37]'
                            : 'bg-white text-[#4A0E0E] hover:bg-amber-50 hover:text-[#801C1C] border border-[#E8DFC9] hover:border-[#D4AF37] shadow-sm'
                    }`}
                >
                    <Icon name="lotus" className="w-4 h-4 text-[#801C1C]" />
                    <span>
                        {showExplanation 
                            ? (selectedLang === Language.HI ? 'व्याख्या छिपाएँ' : selectedLang === Language.TE ? 'వివరణ దాచు' : 'Hide Guru Wisdom') 
                            : (selectedLang === Language.HI ? 'गहन आध्यात्मिक रहस्य' : selectedLang === Language.TE ? 'లోతైన తత్వ రహస్యం' : 'Explain with Guru')}
                    </span>
                </button>

                {/* 4. Cycle Next Verse Quick Button */}
                <button
                    type="button"
                    onClick={handleNext}
                    className="flex items-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 text-[#801C1C] hover:from-amber-100 hover:to-orange-100 border border-amber-300/60 shadow-sm font-serif font-bold text-xs uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
                    title="Explore Next Verse"
                >
                    <span>
                        {selectedLang === Language.HI ? 'अगला श्लोक' : selectedLang === Language.TE ? 'తదుపరి శ్లోకం' : 'Next Sloka'}
                    </span>
                    <Icon name="chevron-right" className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* Embedded YouTube Sacred Video Player Box */}
            <AnimatePresence>
                {showYouTubePlayer && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, y: 15 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: 15 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden mt-8 max-w-3xl mx-auto"
                    >
                        <div className="bg-[#1A1110] border-2 border-[#D4AF37]/60 rounded-3xl p-4 sm:p-6 shadow-2xl text-left text-white">
                            {/* Header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center text-white shadow-md">
                                        <YouTubeIcon className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm sm:text-base font-serif font-bold text-[#EADBB6]">
                                            {activeSloka.youtubeTitle || 'Sacred Devotional Chanting'}
                                        </h3>
                                        <p className="text-xs text-white/60 font-serif">
                                            Revered master audio rendition with studio acoustics & lyrics
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowYouTubePlayer(false)}
                                    className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                                    aria-label="Close video player"
                                >
                                    <Icon name="x" className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Responsive 16:9 Video Embed */}
                            <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-inner bg-black">
                                {activeSloka.youtubeId ? (
                                    <iframe
                                        className="w-full h-full"
                                        src={`https://www.youtube.com/embed/${activeSloka.youtubeId}?autoplay=1&rel=0&modestbranding=1&enablejsapi=1`}
                                        title={activeSloka.youtubeTitle || activeSloka.text}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/80">
                                        <p className="font-serif text-base mb-3">Explore sacred master renditions of this mantra:</p>
                                        <a
                                            href={`https://www.youtube.com/results?search_query=${youtubeSearchQuery}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 text-white font-bold"
                                        >
                                            <YouTubeIcon className="w-4 h-4" />
                                            <span>Search Master Recitations on YouTube</span>
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Direct Master Voice Quick-Access Bar (Bypasses embed restrictions) */}
                            <div className="mt-3 p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-serif">
                                <div className="text-white/80 flex items-center gap-2">
                                    <span className="text-amber-400">✨</span>
                                    <span>Direct audio available via YouTube app for full studio fidelity & lyrics.</span>
                                </div>
                                <div className="flex items-center gap-2.5">
                                    {activeSloka.youtubeId && (
                                        <a
                                            href={`https://www.youtube.com/watch?v=${activeSloka.youtubeId}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 shrink-0"
                                        >
                                            <YouTubeIcon className="w-3.5 h-3.5" />
                                            <span>▶ Stream in YouTube App</span>
                                        </a>
                                    )}
                                    <a
                                        href={`https://www.youtube.com/results?search_query=${youtubeSearchQuery}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all border border-white/20"
                                    >
                                        <span>🔍 More Renditions</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Deeper AI Guru Discourse Box */}
            <AnimatePresence>
                {showExplanation && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, y: 10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: 10 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden mt-8"
                    >
                        <div className="text-left p-6 sm:p-8 bg-gradient-to-br from-amber-50/90 to-orange-50/70 rounded-2xl border-2 border-amber-200/80 max-w-3xl mx-auto shadow-md relative z-10">
                            <div className="flex items-center gap-2.5 mb-4 text-[#801C1C] font-serif font-bold text-sm border-b border-amber-200 pb-2">
                                <Icon name="om" className="w-4 h-4 text-amber-600 animate-om-pulse" />
                                <span>
                                    {selectedLang === Language.HI ? 'गुरुदेव द्वारा आध्यात्मिक व्याख्या एवं साधना निर्देश' : selectedLang === Language.TE ? 'గురువుగారి ఆధ్యాత్మిక వివరణ & సాధన మార్గదర్శనం' : 'Dharma Guru Philosophical Discourse & Daily Sadhana'}
                                </span>
                            </div>

                            {isExplaining ? (
                                <div className="flex items-center justify-center gap-3 text-[#6B1717] py-8">
                                    <Icon name="lotus" className="w-6 h-6 sacred-emblem-breathe text-amber-600" />
                                    <span className="text-xs tracking-widest uppercase font-serif font-bold">
                                        {selectedLang === Language.HI ? 'गुरुदेव ध्यानमग्न हैं...' : selectedLang === Language.TE ? 'గురువుగారు ధ్యానిస్తున్నారు...' : (t.guruThinking || 'Guru is Contemplating...')}
                                    </span>
                                </div>
                            ) : (
                                <div className="text-[#3B0F0F] text-sm leading-relaxed whitespace-pre-wrap font-serif">
                                    {explanation}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
