

import React, { useState, useEffect, useCallback } from 'react';
// FIX: Import 'YatraQuoteRequest' type for use in the handleGetQuotes function.
import { I18nContent, Language, Temple, Yatra, YatraPlanItem, YatraPlanSettings, CustomYatraBookingDetails, YatraQuoteRequest } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { TempleMap } from './TempleMap';
import { ItineraryCustomizerPanel, calculateYatraCosts } from './ItineraryCustomizerPanel';
import { Icon } from './Icon';
import { YatraCard } from './YatraCard';
import { YatraCardSkeleton } from './YatraCardSkeleton';
import { CardAnimator } from './CardAnimator';
import { DharmaLoader } from './DharmaLoader';

import { useYatraPlanner } from '../contexts/YatraPlannerContext';

interface YatraPlannerViewProps {
    t: I18nContent;
    language: Language;
}

type ActiveTab = 'packages' | 'custom';

export const YatraPlannerView = ({ t, language }: YatraPlannerViewProps) => {
    const { 
        yatraPlan, setYatraPlan, toggleInYatraPlan, 
        yatraPlanSettings: settings, setYatraPlanSettings: setSettings 
    } = useYatraPlanner();

    // State for custom planner
    const [allTemples, setAllTemples] = useState<Temple[]>([]);
    const [isLoadingTemples, setIsLoadingTemples] = useState(false);

    // New state for packages tab
    const [packages, setPackages] = useState<Yatra[]>([]);
    const [isLoadingPackages, setIsLoadingPackages] = useState(true);
    const [activeTab, setActiveTab] = useState<ActiveTab>('custom');
    
    // Hooks
    const { addToast } = useToast();
    const { currentUser } = useAuth();
    const { openModal } = useModal();

    // Fetch data based on active tab
    useEffect(() => {
        let isCancelled = false;
        if (activeTab === 'custom') {
            setIsLoadingTemples(true);
            api.getTemples(language)
                .then(data => { if (!isCancelled) setAllTemples(data.sort((a,b) => a.name.localeCompare(b.name)))})
                .catch(() => { if (!isCancelled) addToast("Could not load temple list", "error")})
                .finally(() => { if (!isCancelled) setIsLoadingTemples(false)});
        } else if (activeTab === 'packages') {
            setIsLoadingPackages(true);
            api.getYatras(language)
                .then(data => { if (!isCancelled) setPackages(data)})
                .catch(() => { if (!isCancelled) addToast("Could not load Yatra packages", "error")})
                .finally(() => { if (!isCancelled) setIsLoadingPackages(false)});
        }
        return () => { isCancelled = true; };
    }, [language, addToast, activeTab]);
    
    
    const handleSetItineraryFromTemples = (temples: Temple[]) => {
        const newPlan: YatraPlanItem[] = temples.map(temple => {
            const existingItem = yatraPlan.find(item => item.temple.id === temple.id);
            if (existingItem) return existingItem;
            return {
                temple,
                visitDate: new Date().toISOString().split('T')[0],
                travelMode: 'Car',
                priority: 'Medium'
            };
        });
        setYatraPlan(newPlan);
    };

    const handleGetQuotes = () => {
        if (!currentUser) {
            openModal('login');
            return;
        }
        if (yatraPlan.length < 1) {
            addToast("Please select at least one temple for your yatra.", "info");
            return;
        }
        
        const { totalCost, carbonFootprint } = calculateYatraCosts(yatraPlan, settings);

        const details: Omit<YatraQuoteRequest, 'userName'|'userEmail'|'userPhone'> = {
            itinerary: yatraPlan.map(i => i.temple),
            numberOfPersons: settings.numberOfPersons,
            familyMembers: settings.familyMembers,
            accommodationTier: settings.accommodationTier,
            foodPreference: settings.foodPreference,
            transportMode: settings.transportMode,
            startDate: new Date(settings.startDate),
            totalCost,
            carbonFootprint,
        };

        openModal('yatraQuote', { details });
    };

    const TabButton = ({ tab, label }: { tab: ActiveTab; label: string }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 font-bold text-sm rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-[#6B1717] ${
                activeTab === tab 
                    ? 'bg-[#6B1717] text-white shadow-sm' 
                    : 'text-[#6D4C41] hover:text-[#3B0F0F] hover:bg-[#FAF5ED]'
            }`}
        >
            {label}
        </button>
    );

    return (
        <div className="h-full flex flex-col bg-[#FAF5ED]">
            <header className="flex-shrink-0 bg-[#FFFDF9] border-b border-[#E8DFC9] px-6 py-3">
                <div className="flex items-center gap-3">
                    <TabButton tab="custom" label="Custom Planner" />
                    <TabButton tab="packages" label={t.yatraPackages} />
                </div>
            </header>
            <main className="flex-grow overflow-hidden">
                <div key={activeTab} className="h-full animate-fade-in">
                    {activeTab === 'packages' && (
                        <div className="p-4 md:p-8 overflow-y-auto h-full">
                            {isLoadingPackages ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                    {[...Array(4)].map((_, i) => <YatraCardSkeleton key={i} />)}
                                </div>
                            ) : (
                                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                    {packages.map(yatra => (
                                        <CardAnimator key={yatra.id}>
                                            <YatraCard
                                                yatra={yatra}
                                                t={t}
                                                onViewItinerary={() => openModal('yatraDetail', { yatra, t })}
                                                onViewImage={() => openModal('imageDetail', { imageUrl: yatra.imageUrl, altText: yatra.name })}
                                            />
                                        </CardAnimator>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    {activeTab === 'custom' && (
                        <div className="h-full flex flex-col md:flex-row">
                            <div className="md:w-3/5 lg:w-2/3 h-1/2 md:h-full relative">
                                {isLoadingTemples ? (
                                    <div className="absolute inset-0 flex justify-center items-center bg-[#FAF5ED]">
                                        <DharmaLoader text="Mapping Sacred Pilgrimages..." subtext="तीर्थ मानचित्रण..." />
                                    </div>
                                ) : (
                                    <TempleMap 
                                        temples={allTemples} 
                                        onMarkerClick={toggleInYatraPlan}
                                        selectedTempleIds={yatraPlan.map(t => t.temple.id)}
                                    />
                                )}
                                <div className="absolute top-4 left-4 bg-[#2D0B0E]/85 border border-[#D4AF37]/35 text-[#FFFDF9] p-3 rounded-xl shadow-lg text-xs z-10 backdrop-blur-md">
                                    <p className="flex items-center gap-1.5"><Icon name="map-pin" className="w-3.5 h-3.5 text-[#D4AF37]" /> Click a temple on the map to add/remove it.</p>
                                </div>
                            </div>
                            <div className="md:w-2/5 lg:w-1/3 h-1/2 md:h-full flex flex-col">
                                <ItineraryCustomizerPanel
                                    allTemples={allTemples}
                                    itinerary={yatraPlan.map(item => item.temple)}
                                    setItinerary={handleSetItineraryFromTemples}
                                    onToggleTemple={toggleInYatraPlan}
                                    onGetQuotes={handleGetQuotes}
                                    settings={settings}
                                    setSettings={setSettings}
                                    t={t}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};
