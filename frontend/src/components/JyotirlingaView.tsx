import React, { useState, useEffect } from 'react';
import { Temple, I18nContent, Language } from '../types';
import * as api from '../services/apiService';
import { TempleMap } from './TempleMap';
import { Icon } from './Icon';
import { CardAnimator } from './CardAnimator';
import { DharmaLoader } from './DharmaLoader';
import { SacredImage } from './SacredImage';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useToast } from '../contexts/ToastContext';

const JyotirlingaCard = ({ temple }: { temple: Temple }) => {
    const navigateTo = (path: string) => { window.location.hash = path; };

    return (
        <div
            onClick={() => navigateTo(`/templeDetail/${temple.id}`)}
            className="bg-[#FFFDF9] p-4 rounded-2xl shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md hover:border-[#D4AF37]/60 transition-all border border-[#E8DFC9] group"
        >
            <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 relative">
                <SacredImage
                    src={temple.imageUrl}
                    alt={temple.name}
                    fallbackSrc={PLACEHOLDER_IMAGE_URL}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    containerClassName="w-full h-full"
                />
            </div>
            <div>
                <h3 className="font-serif font-bold text-lg text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors">{temple.name}</h3>
                <p className="text-sm text-[#8C6D35] flex items-center gap-1 mt-0.5">
                    <Icon name="map-pin" className="w-3.5 h-3.5" />
                    <span>{temple.location}</span>
                </p>
            </div>
        </div>
    );
};


export const JyotirlingaView = ({ t, language }: { t: I18nContent, language: Language }) => {
    const [jyotirlingas, setJyotirlingas] = useState<Temple[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        let isCancelled = false;
        const fetchJyotirlingas = async () => {
            setIsLoading(true);
            try {
                const temples = await api.getTemples(language);
                if (!isCancelled) {
                    const filtered = temples.filter(t => t.tags?.includes('jyotirlinga')).sort((a, b) => a.id - b.id);
                    setJyotirlingas(filtered);
                }
            } catch (error) {
                addToast('Failed to load Jyotirlingas', 'error');
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };
        fetchJyotirlingas();
        return () => { isCancelled = true; };
    }, [language]);

    return (
        <div className="bg-main min-h-full p-4 sm:p-8 animate-fade-in">
            <header className="text-center mb-8">
                <Icon name="trishul" className="w-16 h-16 text-primary mx-auto mb-4" />
                <h1 className="text-4xl md:text-5xl font-bold font-heading text-text-base">The Twelve Jyotirlingas</h1>
                <p className="mt-2 text-lg max-w-3xl mx-auto text-text-muted">
                    Journey to the twelve sacred shrines where Lord Shiva manifested as a radiant pillar of light.
                </p>
            </header>

            <div className="mb-8 rounded-2xl overflow-hidden border border-[#E8DFC9] shadow-sm">
                {isLoading ? (
                    <div className="h-[400px] w-full bg-[#FFFDF9] flex items-center justify-center">
                        <DharmaLoader text="Mapping Sacred Jyotirlingas..." subtext="द्वादश ज्योतिर्लिंग..." />
                    </div>
                ) : (
                    <TempleMap temples={jyotirlingas} />
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isLoading ? (
                    [...Array(12)].map((_, i) => (
                        <div key={i} className="h-28 bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-4 flex items-center gap-4">
                            <div className="w-20 h-20 skeleton-bg rounded-xl relative overflow-hidden flex-shrink-0">
                                <div className="absolute inset-0 sacred-image-shimmer" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <div className="h-5 skeleton-bg-darker rounded-lg w-3/4" />
                                <div className="h-3.5 skeleton-bg rounded-md w-1/2" />
                            </div>
                        </div>
                    ))
                ) : (
                    jyotirlingas.map((temple) => (
                        <CardAnimator key={temple.id}>
                            <JyotirlingaCard temple={temple} />
                        </CardAnimator>
                    ))
                )}
            </div>
        </div>
    );
};
