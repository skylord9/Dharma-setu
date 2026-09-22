import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sloka, I18nContent } from '../types';
import { explainScripture } from '../services/aiService';
import { Icon } from './Icon';
import { useTTS } from '../hooks/useTTS';
import { useToast } from '../contexts/ToastContext';
import { DeepamIcon } from './icons/HeritageIcons';

interface SlokaOfTheDayProps {
    sloka: Sloka;
    t: I18nContent;
}

export const SlokaOfTheDay = ({ sloka, t }: SlokaOfTheDayProps) => {
    const [explanation, setExplanation] = useState('');
    const [isExplaining, setIsExplaining] = useState(false);
    const [showExplanation, setShowExplanation] = useState(false);
    const [showMeaningDetails, setShowMeaningDetails] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const { speak, stop, isSupported, isSpeaking } = useTTS();
    const { addToast } = useToast();

    const handleListen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!isSupported) return;
        if (isSpeaking) {
            stop();
            return;
        }

        speak(sloka.text, {
            lang: 'hi-IN',
            rate: 0.8,
            onEnd: () => {
                speak(sloka.meaning, {
                    lang: 'en-US',
                    rate: 0.9
                });
            }
        });
    };

    const handleExplainDeeper = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!showExplanation && !explanation) { // Fetch only if not already fetched
            setIsExplaining(true);
            setShowExplanation(true);
            try {
                const prompt = `this sloka: "${sloka.text}" which is transliterated as "${sloka.translation}" and means "${sloka.meaning}"`;
                const result = await explainScripture(prompt);
                setExplanation(result);
            } catch (error) {
                console.error("Failed to get explanation", error);
                setExplanation("Sorry, the Guru could not provide a deeper explanation at this time. Please try again later.");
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
        addToast(isSaved ? "Removed from saved insights" : "Saved to your spiritual insights collection", "success");
    };

    const handleShare = (e: React.MouseEvent) => {
        e.stopPropagation();
        const textToShare = `🙏 Sloka of the Day:\n\n${sloka.text}\n\nTranslation: ${sloka.translation}\n\nMeaning: ${sloka.meaning}\n\n- Shared via Dharma Setu`;
        navigator.clipboard.writeText(textToShare);
        addToast("Sloka copied to clipboard! Share it on WhatsApp.", "success");
    };

    return (
        <div 
            onClick={() => setShowMeaningDetails(!showMeaningDetails)}
            className="relative bg-gradient-to-br from-white via-amber-50/80 to-orange-50/50 border border-amber-200/60 rounded-[2rem] p-8 md:p-12 text-center shadow-[0_8px_30px_rgba(180,83,9,0.06)] w-full overflow-hidden group transition-all duration-500 hover:border-amber-400/40 hover:shadow-[0_12px_40px_rgba(180,83,9,0.1)] cursor-pointer"
        >
            {/* Subtle warm background radial */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,158,11,0.06)_0%,_transparent_60%)] pointer-events-none" />
            
            {/* Action buttons (top right) */}
            <div className="absolute top-6 right-6 flex items-center gap-2 z-20">
                <button
                    onClick={handleSave}
                    className={`p-2.5 rounded-full border transition-all ${
                        isSaved 
                            ? 'bg-amber-500 border-amber-600 text-white shadow-sm' 
                            : 'bg-white/80 border-stone-200 text-stone-500 hover:text-amber-600 hover:bg-white'
                    }`}
                    title="Save to Collection"
                >
                    <Icon name={isSaved ? "check" : "bookmark"} className="w-4 h-4" />
                </button>
                <button
                    onClick={handleShare}
                    className="p-2.5 rounded-full border border-stone-200 bg-white/80 text-stone-500 hover:text-amber-600 hover:bg-white transition-all"
                    title="Share Sloka"
                >
                    <Icon name="share" className="w-4 h-4" />
                </button>
            </div>

            {/* Ornamental header */}
            <div className="flex justify-center items-center mb-8 gap-3 relative z-10">
                <div className="h-px flex-1 max-w-[60px] bg-gradient-to-r from-transparent to-amber-400/30" />
                <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-amber-50 border border-amber-200/80 shadow-sm">
                    <Icon name="om" className="h-5 w-5 text-amber-600 animate-om-pulse" />
                    <h2 className="text-xs uppercase tracking-[0.3em] font-bold text-amber-700">{t.dailySloka}</h2>
                    <Icon name="om" className="h-5 w-5 text-amber-600 animate-om-pulse" style={{ animationDelay: '2s' }} />
                </div>
                <div className="h-px flex-1 max-w-[60px] bg-gradient-to-l from-transparent to-amber-400/30" />
            </div>

            {/* Scripture-First Treatment: Huge Devanagari text */}
            <p className="text-3xl md:text-5xl font-scripture leading-relaxed text-stone-800 mb-6 tracking-wide relative z-10">
                {sloka.text}
            </p>

            <p className="text-sm font-medium text-stone-400 uppercase tracking-widest mb-6">
                {showMeaningDetails ? 'Tap to hide translation' : 'Tap to reveal translation'}
            </p>

            {/* Secondary translations & meaning (expandable) */}
            <AnimatePresence>
                {showMeaningDetails && (
                    <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="divider-temple my-6">
                            <DeepamIcon className="divider-icon" size={16} />
                        </div>
                        <div className="grid md:grid-cols-2 gap-8 text-left relative z-10 px-4 md:px-8">
                            <div className="space-y-3">
                                <h4 className="text-[10px] uppercase tracking-widest font-bold text-amber-700">{t.translation}</h4>
                                <p className="text-stone-600 text-sm leading-relaxed italic">{sloka.translation}</p>
                            </div>
                            <div className="space-y-3">
                                <h4 className="text-[10px] uppercase tracking-widest font-bold text-amber-700">{t.meaning}</h4>
                                <p className="text-stone-600 text-sm leading-relaxed">{sloka.meaning}</p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            
            <div className="mt-8 flex flex-wrap justify-center items-center gap-4 relative z-10">
                <button
                    onClick={handleListen}
                    disabled={!isSupported}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-300 font-medium text-sm ${
                        isSpeaking
                            ? 'bg-amber-600 text-white shadow-lg shadow-amber-500/30'
                            : 'bg-white text-stone-600 hover:bg-amber-50 hover:text-amber-700 border border-amber-200 hover:border-amber-400/50 shadow-sm'
                    }`}
                >
                    <Icon name="speaker" className={`w-4 h-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
                    <span className="text-xs font-bold tracking-wider uppercase">{isSpeaking ? 'Stop' : t.listen}</span>
                </button>
                <button
                    onClick={handleExplainDeeper}
                    disabled={isExplaining}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full transition-all duration-300 font-medium text-sm ${showExplanation
                            ? 'bg-amber-100 text-amber-700 border border-amber-300/50'
                            : 'bg-white text-stone-600 hover:bg-amber-50 hover:text-amber-700 border border-amber-200 hover:border-amber-400/50 shadow-sm'
                        }`}
                >
                    <Icon name="info" className="w-4 h-4" />
                    <span className="text-xs font-bold tracking-wider uppercase">{showExplanation ? 'Hide Explanation' : 'Explain Deeper'}</span>
                </button>
            </div>

            {showExplanation && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-10 text-left p-8 bg-amber-50/80 rounded-2xl border border-amber-200/60 max-w-3xl mx-auto shadow-sm relative z-10"
                >
                    {isExplaining ? (
                        <div className="flex items-center justify-center gap-4 text-stone-500 py-6">
                            <Icon name="lotus" className="w-5 h-5 animate-spin text-amber-600" />
                            <span className="text-xs tracking-widest uppercase font-medium">{t.guruThinking}</span>
                        </div>
                    ) : (
                        <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-wrap font-light">{explanation}</p>
                    )}
                </motion.div>
            )}
        </div>
    );
};
