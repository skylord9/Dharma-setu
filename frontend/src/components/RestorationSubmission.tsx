
import React, { useState } from 'react';
import { I18nContent, Language } from '../types';
import { Icon } from './Icon';
import { motion } from 'motion/react';
import { useToast } from '../contexts/ToastContext';

interface RestorationSubmissionProps {
    t: I18nContent;
    language: Language;
    onNavigate: (view: any) => void;
    onSubmit: (data: any) => Promise<void>;
}

export const RestorationSubmission = ({ t, language, onNavigate, onSubmit }: RestorationSubmissionProps) => {
    const [isLoading, setIsLoading] = useState(false);
    const { addToast } = useToast();
    const [formData, setFormData] = useState({
        name: '',
        location: '',
        history: '',
        currentCondition: '',
        contactEmail: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await onSubmit(formData);
            addToast("Thank you! Your submission has been received for archeological review.", "success");
            onNavigate('restorationSanctuary');
        } catch (err) {
            addToast("Failed to submit. Please try again later.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF5ED] text-[#3B0F0F] p-6 md:p-12 pt-24 font-serif">
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={() => onNavigate('restorationSanctuary')}
                    className="flex items-center gap-2 text-[#6B1717] mb-8 hover:text-[#3B0F0F] font-serif font-semibold text-sm transition-colors cursor-pointer"
                >
                    <Icon name="arrow-left" className="w-4 h-4" /> Back to Sanctuary
                </button>

                <header className="space-y-3 mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] text-xs font-serif font-bold">
                        <span>🪷</span> Sacred Restoration Seva
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold font-serif text-[#3B0F0F]">
                        Revive a Sacred Flame
                    </h1>
                    <p className="text-base md:text-lg text-[#5C3A21] font-serif leading-relaxed">
                        Help us identify forgotten ruins, dilapidated shrines, or ancient temple sites that require our collective attention.
                    </p>
                </header>

                <form onSubmit={handleSubmit} className="space-y-6 bg-[#FFFDF9] p-8 md:p-12 rounded-3xl border border-[#E8DFC9] shadow-sm">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#6B1717] tracking-wider uppercase ml-1">TEMPLE NAME / SHRINE TYPE</label>
                            <input
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Ancient Surya Temple Ruins"
                                className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl p-3.5 text-[#3B0F0F] placeholder:text-[#9E8E7A] focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 outline-none transition-all font-serif text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#6B1717] tracking-wider uppercase ml-1">PRECISE LOCATION</label>
                            <input
                                required
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="Village, District, State"
                                className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl p-3.5 text-[#3B0F0F] placeholder:text-[#9E8E7A] focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 outline-none transition-all font-serif text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[#6B1717] tracking-wider uppercase ml-1">HISTORICAL SIGNIFICANCE (IF KNOWN)</label>
                        <textarea
                            rows={4}
                            value={formData.history}
                            onChange={(e) => setFormData({ ...formData, history: e.target.value })}
                            placeholder="Tell us what you know about the site's history..."
                            className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl p-3.5 text-[#3B0F0F] placeholder:text-[#9E8E7A] focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 outline-none transition-all resize-none font-serif text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-[#6B1717] tracking-wider uppercase ml-1">CURRENT CONDITION</label>
                        <textarea
                            rows={3}
                            value={formData.currentCondition}
                            onChange={(e) => setFormData({ ...formData, currentCondition: e.target.value })}
                            placeholder="Describe the state of the structure (e.g. collapsed roof, overgrowth)"
                            className="w-full bg-[#FAF5ED] border border-[#E8DFC9] rounded-xl p-3.5 text-[#3B0F0F] placeholder:text-[#9E8E7A] focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 outline-none transition-all resize-none font-serif text-sm"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            disabled={isLoading}
                            className="w-full md:w-auto px-10 py-3.5 bg-[#6B1717] hover:bg-[#851D1D] text-white font-serif font-bold text-sm rounded-full transition-all shadow-md hover:shadow-lg disabled:bg-[#FAF5ED] disabled:text-[#9E8E7A] cursor-pointer"
                        >
                            {isLoading ? 'Processing...' : 'Submit for Archeological Review'}
                        </button>
                    </div>
                </form>

                <div className="mt-8 p-6 rounded-2xl bg-[#FFFDF9] border border-[#E8DFC9] shadow-sm flex items-start gap-4">
                    <Icon name="info" className="w-5 h-5 text-[#6B1717] shrink-0 mt-0.5" />
                    <p className="text-xs md:text-sm text-[#5C3A21] font-serif leading-relaxed">
                        Our team of historians and civil engineers will review your submission within 15 working days. If verified, the temple will be listed in the Restoration Sanctuary for fund mobilization.
                    </p>
                </div>
            </div>
        </div>
    );
};
