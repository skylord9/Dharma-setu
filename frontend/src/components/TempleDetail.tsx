import React, { useState, useEffect, useRef } from 'react';
import DOMPurify from 'dompurify';
import { Temple, I18nContent, Pooja, Language, Pandit } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Section } from './Section';
import { TempleMap } from './TempleMap';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { PoojaCard } from './PoojaCard';
import { PoojaCardSkeleton } from './PoojaCardSkeleton';
import { CardAnimator } from './CardAnimator';
import { useInView } from '../hooks/useInView';
import { Icon } from './Icon';
import { calculateDistance } from '../utils/geolocation';
import { TempleCard } from './TempleCard';
import { TempleCardSkeleton } from './TempleCardSkeleton';
import { VerifiedBadge } from './VerifiedBadge';
import { DharmaLoader } from './DharmaLoader';
import { templeAudio } from '../utils/templeAudio';

import { useYatraPlanner } from '../contexts/YatraPlannerContext';

interface TempleDetailProps {
    templeId: string;
    t: I18nContent;
    language: Language;
    onDarshanClick: (temple: Temple) => void;
}

export const TempleDetail = ({ templeId, t, language, onDarshanClick }: TempleDetailProps) => {
    const { isInYatraPlan, toggleInYatraPlan: onToggleYatraPlan } = useYatraPlanner();
    const [temple, setTemple] = useState<Temple | null>(null);
    const [poojas, setPoojas] = useState<Pooja[]>([]);
    const [allPandits, setAllPandits] = useState<Pandit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [nearbyTemples, setNearbyTemples] = useState<Temple[]>([]);
    const [isNearbyLoading, setIsNearbyLoading] = useState(true);
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [diyaCount, setDiyaCount] = useState(1);
    const [isDiyaBlooming, setIsDiyaBlooming] = useState(false);
    const [petals, setPetals] = useState<Array<{ id: number; left: number; emoji: string; size: number }>>([]);

    const { currentUser } = useAuth();
    const { openModal, closeModal } = useModal();
    const { addToast } = useToast();

    const { imgSrc, onError: handleImageError } = useImageWithFallback(temple?.imageUrl || '', PLACEHOLDER_IMAGE_URL, temple?.name || 'Temple', 'temple');

    const poojaTitleRef = useRef<HTMLDivElement>(null);
    const isPoojaTitleVisible = useInView(poojaTitleRef as React.RefObject<Element>, { once: true, threshold: 0.5 });


    useEffect(() => {
        let isCancelled = false;
        const numericId = parseInt(templeId, 10);

        const fetchTempleData = async () => {
            if (isCancelled || isNaN(numericId)) return;
            setIsLoading(true);
            setError(null);
            try {
                const [templeData, poojasData, panditsData] = await Promise.all([
                    api.getTempleById(numericId, language),
                    api.getPoojasByTempleId(numericId, language),
                    api.getPandits(language),
                ]);

                if (isCancelled) return;

                if (templeData) {
                    setTemple(templeData);
                    setPoojas(poojasData);
                    setAllPandits(panditsData);
                } else {
                    setError("Temple not found.");
                }
            } catch (err) {
                if (isCancelled) return;
                const message = err instanceof Error ? err.message : "Could not load temple data.";
                setError(message);
                addToast(message, 'error');
            } finally {
                if (!isCancelled) setIsLoading(false);
            }
        };

        if (!isNaN(numericId)) {
            fetchTempleData();
        } else {
            setError("Invalid Temple ID.");
            setIsLoading(false);
        }

        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            const relevantKeys = ['temples', 'poojas', 'pandits'];
            if (relevantKeys.includes(customEvent.detail?.key)) {
                fetchTempleData();
            }
        };

        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);

        return () => {
            isCancelled = true;
            window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        };
    }, [templeId, addToast, language]);

    useEffect(() => {
        if (!temple) return;

        let isCancelled = false;
        const fetchNearby = async () => {
            setIsNearbyLoading(true);
            try {
                const allTemples = await api.getTemples(language);
                if (isCancelled) return;

                const nearby = allTemples
                    .filter(t => t.id !== temple.id)
                    .map(t => ({
                        ...t,
                        distance: calculateDistance(temple.lat, temple.lng, t.lat, t.lng)
                    }))
                    .sort((a, b) => a.distance - b.distance)
                    .slice(0, 5);

                if (!isCancelled) setNearbyTemples(nearby);
            } catch (err) {
                console.error("Failed to load nearby temples", err);
            } finally {
                if (!isCancelled) setIsNearbyLoading(false);
            }
        };

        fetchNearby();
        return () => { isCancelled = true; };
    }, [temple, language]);

    const handleUpdateTemple = async (templeData: Partial<Temple>) => {
        if (!currentUser?.token || !temple) return;
        try {
            const result = await api.updateTemple(temple.id, templeData, currentUser.token);
            addToast(result.message, 'success');
            closeModal();
        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
        }
    };

    const handlePoojaBooking = (pooja: Pooja) => {
        if (!temple) return;
        if (!currentUser) {
            openModal('login');
        } else {
            openModal('poojaBooking', { pooja, temple });
        }
    };

    // FIX: Add handler for asking Guru about a specific pooja.
    const handleAskGuruAboutPooja = (pooja: Pooja) => {
        openModal('aiGuruChat', { pooja });
    };

    const handlePoojaSubmit = async (poojaData: Partial<Pooja>) => {
        if (!currentUser?.token) return;
        try {
            // This handler is only for adding new poojas in this context
            const result = await api.addPooja(poojaData, currentUser.token);
            addToast(result.message, 'success');
            closeModal();
        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
        }
    };

    const onAddNewPooja = () => {
        if (!temple) return;
        openModal('poojaAdmin', {
            onSubmit: handlePoojaSubmit,
            preselectedTempleId: temple.id,
            t
        });
    };

    const onBack = () => window.location.hash = '#/temples';
    const onDonate = () => {
        if (!temple) return;
        if (!currentUser) {
            openModal('login');
            return;
        }
        openModal('donation', { temple });
    };
    const onEdit = () => {
        if (!temple) return;
        openModal('uploadTemple', {
            initialData: temple,
            onSubmit: handleUpdateTemple,
            title: t.editTemple,
            buttonText: t.saveChanges,
        });
    };

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast(`🔔 मङ्गल घण्टानाद: Auspicious Ashtadhatu bell offered at ${temple?.name || 'the sacred sanctum'}!`, 'success');
        setTimeout(() => setIsBellRinging(false), 1400);
    };

    const handleOfferDiya = () => {
        setDiyaCount(prev => prev + 1);
        setIsDiyaBlooming(true);
        templeAudio.playDiyaLight();
        addToast(`🪔 दीपदानम्: Auspicious Diya #${diyaCount + 1} offered! "दीपो ज्योतिः परं ब्रह्म दीपो ज्योतिर्जनार्दनः"`, 'success');
        setTimeout(() => setIsDiyaBlooming(false), 1400);
    };

    const handleOfferPushpanjali = () => {
        templeAudio.playDiyaLight();
        addToast(`🪷 पुष्प समर्पणम्: Sacred flowers offered at the lotus feet of the deity at ${temple?.name || 'the temple'}!`, 'success');
        const flowers = ['🪷', '🌺', '🌸', '🌼', '🌹', '🌿'];
        const newPetals = Array.from({ length: 18 }).map((_, i) => ({
            id: Date.now() + i,
            left: Math.random() * 95,
            emoji: flowers[Math.floor(Math.random() * flowers.length)],
            size: Math.random() * 14 + 18,
        }));
        setPetals(newPetals);
        setTimeout(() => setPetals([]), 2800);
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-full min-h-[60vh]">
                <DharmaLoader text="Connecting to Sacred Temple..." subtext="दर्शनात् सर्वपापप्रणाशनम्" size="lg" />
            </div>
        );
    }

    if (error || !temple) {
        return <div className="text-center py-20 text-red-600"><h2>{error || 'Temple not found'}</h2></div>;
    }

    const cleanHistory = DOMPurify.sanitize(temple.history.replace(/\n/g, '<br />'));
    const isTempleInPlan = isInYatraPlan(temple.id);

    return (
        <div className="bg-main animate-fade-in">
            <section className="relative h-[50vh] bg-black group overflow-hidden">
                <img src={imgSrc} alt={temple.name} loading="lazy" onError={handleImageError} className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-luminosity hover:mix-blend-normal transition-all duration-[2s] scale-105 group-hover:scale-100" />
                <button
                    onClick={() => openModal('imageDetail', { imageUrl: temple.imageUrl, altText: temple.name })}
                    aria-label={`View image of ${temple.name}`}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-black/40 cursor-pointer backdrop-blur-sm"
                >
                    <Icon name="zoom-in" className="w-16 h-16 text-white/80 drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
                </button>
                {/* Floating Change Photo Button in Hero */}
                <button
                    onClick={() => openModal('changeTempleImage', {
                        temple,
                        onSuccess: (updated: Temple) => setTemple(updated)
                    })}
                    aria-label={`Change photo for ${temple.name}`}
                    className="absolute top-6 right-6 z-20 flex items-center gap-2 bg-[#120406]/85 hover:bg-[#6B1717] text-[#FFE8A3] hover:text-white px-4 py-2 rounded-full border border-[#D4AF37]/60 backdrop-blur-md shadow-lg transition-all text-xs font-bold cursor-pointer"
                >
                    <Icon name="camera" className="w-4 h-4 text-[#D4AF37]" />
                    <span>Change Photo</span>
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-bg-start-val via-transparent to-black/30"></div>

                {/* Subtle divine light ray effect */}
                <div className="absolute -top-1/2 left-1/4 w-[1px] h-[200%] bg-white/20 rotate-45 blur-sm mix-blend-overlay"></div>
                <div className="absolute -top-1/2 right-1/4 w-[2px] h-[200%] bg-amber-200/20 rotate-45 blur-md mix-blend-overlay"></div>
            </section>
            <div className="container mx-auto px-4 -mt-32 relative z-10 animate-fade-in-up">
                <div className="bg-white/90 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-white/50 relative overflow-hidden">
                    {/* Inner glowing edge */}
                    <div className="absolute inset-0 rounded-[2.5rem] border-[2px] border-primary/10 pointer-events-none mix-blend-overlay"></div>
                    <div className="flex justify-between items-start">
                        <button onClick={onBack} className="mb-6 inline-flex items-center text-primary hover:text-secondary font-bold transition-colors">
                            <Icon name="chevron-left" className="h-5 w-5 mr-2" />
                            {t.backToTemples}
                        </button>
                        <div className="flex items-center gap-2 mb-6">
                            <button
                                onClick={() => openModal('changeTempleImage', {
                                    temple,
                                    onSuccess: (updated: Temple) => setTemple(updated)
                                })}
                                className="flex items-center gap-2 bg-[#6B1717] text-white font-bold py-2 px-4 rounded-full text-sm hover:bg-[#8B2500] border border-[#D4AF37]/50 shadow-sm transition-colors cursor-pointer"
                                title="Change or customize temple photo"
                            >
                                <Icon name="camera" className="w-4 h-4 text-amber-300" />
                                <span>Change Photo</span>
                            </button>
                            {currentUser?.role === 'admin' && (
                                <button onClick={onEdit} className="flex items-center gap-2 bg-blue-600 text-white font-bold py-2 px-4 rounded-full text-sm hover:bg-blue-700 transition-colors">
                                    <Icon name="edit" className="w-4 h-4" />
                                    <span>{t.editTemple}</span>
                                </button>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                        <h1 className="text-4xl md:text-6xl font-bold font-heading">{temple.name}</h1>
                        {temple.verificationStatus && (
                            <div className="self-start md:self-auto">
                                <VerifiedBadge status={temple.verificationStatus} />
                            </div>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-lg text-text-muted mb-6">
                        <p className="flex items-center"><Icon name="map-pin" className="w-5 h-5 mr-2 text-primary" /> {temple.location}</p>
                        <p className="flex items-center"><Icon name="clock" className="w-5 h-5 mr-2 text-primary" /> {temple.darshanTimings}</p>
                    </div>

                    {/* Trust/Verification Details Container */}
                    {temple.verificationStatus === 'verified' && (
                        <div className="mb-6 p-4 rounded-xl bg-emerald-50/50 border border-emerald-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--color-verified-green)] animate-pulse" />
                                    <span className="font-bold text-stone-800 text-sm">Official Temple Partner</span>
                                </div>
                                <p className="text-xs text-stone-500 mt-1">
                                    Authorized by <span className="font-medium text-stone-700">{temple.authorizingBody || 'Temple Trust'}</span>. 
                                    {temple.certificateRef && <> Certificate Ref: <span className="font-mono text-stone-600 bg-stone-100 px-1 rounded">{temple.certificateRef}</span></>}
                                </p>
                            </div>
                            {temple.totalVerifiedBookings && (
                                <div className="text-xs text-stone-500 font-medium md:text-right bg-emerald-100/40 px-3 py-1.5 rounded-lg border border-emerald-500/10 self-start md:self-auto">
                                    🙏 <span className="text-[var(--color-verified-green)] font-bold">{temple.totalVerifiedBookings.toLocaleString('en-IN')}</span> bookings completed securely
                                </div>
                            )}
                        </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <CrowdLevelIndicator level={temple.crowdLevel} size="large" />
                        <button
                            onClick={() => onToggleYatraPlan(temple)}
                            className={`w-full sm:w-auto flex-shrink-0 font-bold py-3 px-8 rounded-full transition-all duration-300 shadow-lg flex items-center justify-center gap-2 relative overflow-hidden group ${isTempleInPlan ? 'bg-green-600 text-white' : 'bg-secondary text-primary hover:bg-amber-400'
                                }`}
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer-sweep_2s_infinite]"></div>
                            <Icon name={isTempleInPlan ? "check-circle" : "plus"} className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">{isTempleInPlan ? "Added to Yatra" : "Add to Yatra"}</span>
                        </button>
                        <button
                            onClick={onDonate}
                            className="w-full sm:w-auto flex-shrink-0 bg-primary text-white font-bold py-3 px-8 rounded-full hover:shadow-[0_0_25px_rgba(234,88,12,0.4)] transition-all duration-300 shadow-sm flex items-center justify-center gap-2 relative overflow-hidden group"
                        >
                            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer-sweep_2s_infinite]"></div>
                            <Icon name="heart-hand" className="w-5 h-5 relative z-10" />
                            <span className="relative z-10">{t.donateToTemple}</span>
                        </button>
                    </div>

                    {/* Living Garbhagriha Ritual Sanctuary / Upachara Offerings */}
                    <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#FAF5ED] to-orange-500/10 border border-amber-400/40 shadow-xs relative overflow-hidden">
                        {/* Falling Flower Petals Shower */}
                        {petals.map(petal => (
                            <div
                                key={petal.id}
                                className="absolute pointer-events-none animate-fall select-none z-30"
                                style={{
                                    left: `${petal.left}%`,
                                    top: '-20px',
                                    fontSize: `${petal.size}px`,
                                    animationDuration: '2.5s',
                                }}
                            >
                                {petal.emoji}
                            </div>
                        ))}

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-amber-600 font-serif font-bold text-sm tracking-wide">॥ प्रत्यक्ष सेवा ॥</span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-[#801C1C] border border-amber-300/40">Garbhagriha Ritual</span>
                                </div>
                                <h4 className="font-serif font-bold text-[#3B0F0F] text-base sm:text-lg mt-0.5">
                                    Offer Sacred Upacharas to {temple.name}
                                </h4>
                                <p className="text-xs text-[#8D6E63] font-serif">
                                    Ring the sacred Ashtadhatu bell, offer holy deepam, and shower blessed flowers at the sanctum sanctorum.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                    onClick={handleRingBell}
                                    title="Ring Ashtadhatu Temple Bell"
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-serif font-bold transition-all shadow-xs cursor-pointer border ${
                                        isBellRinging
                                            ? 'bg-amber-500 text-stone-950 border-amber-400 scale-105 ring-2 ring-amber-300'
                                            : 'bg-white hover:bg-amber-50 text-[#6B1717] border-amber-300 hover:border-amber-400 active:scale-95'
                                    }`}
                                >
                                    <span className={`text-base ${isBellRinging ? 'animate-bell-ring' : ''}`}>🔔</span>
                                    <span>घण्टा वादनम्</span>
                                </button>

                                <button
                                    onClick={handleOfferDiya}
                                    title="Offer Sacred Brass Diya"
                                    className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-serif font-bold bg-white hover:bg-amber-50 text-[#6B1717] border border-amber-300 hover:border-amber-400 transition-all shadow-xs cursor-pointer active:scale-95 group"
                                >
                                    {isDiyaBlooming && (
                                        <span className="absolute -inset-1 rounded-xl animate-aarti-aura pointer-events-none" />
                                    )}
                                    <span className={`text-base inline-block ${isDiyaBlooming ? 'animate-diya-bloom' : 'animate-diya-flame'}`}>🪔</span>
                                    <span>दीपदानम् ({diyaCount})</span>
                                </button>

                                <button
                                    onClick={handleOfferPushpanjali}
                                    title="Shower Sacred Flowers"
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-serif font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-stone-950 border border-amber-300 transition-all shadow-xs cursor-pointer active:scale-95"
                                >
                                    <span className="text-base">🪷</span>
                                    <span>पुष्प समर्पणम्</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="prose prose-lg max-w-none text-text-base" dangerouslySetInnerHTML={{ __html: cleanHistory }} />

                    {/* Authentic Temple Data additions */}
                    {temple.sthalaPurana && (
                        <div className="mt-8 pt-8 border-t border-primary/20">
                            <h3 className="text-2xl font-serif font-bold text-primary mb-4 flex items-center gap-2">
                                <Icon name="lotus" className="w-6 h-6" />
                                Sthala Purana (Divine Legend)
                            </h3>
                            <p className="text-lg text-text-base leading-relaxed italic border-l-4 border-amber-400 pl-6 py-2 bg-amber-50/50 rounded-r-xl">
                                {temple.sthalaPurana}
                            </p>
                        </div>
                    )}

                    {temple.historicalAttacks && temple.historicalAttacks.length > 0 && (
                        <div className="mt-8 pt-8 border-t border-primary/20">
                            <h3 className="text-2xl font-serif font-bold text-red-800 mb-4 flex items-center gap-2">
                                <Icon name="alert-triangle" className="w-6 h-6" />
                                Historical Resilience
                            </h3>
                            <div className="bg-red-50/50 rounded-xl p-6 border border-red-100">
                                <ul className="space-y-4">
                                    {temple.historicalAttacks.map((attack, index) => (
                                        <li key={index} className="flex gap-4">
                                            <div className="w-2 h-2 rounded-full bg-red-600 mt-2 shrink-0"></div>
                                            <p className="text-text-base leading-relaxed">{attack}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <section id="available-poojas" className="py-12 md:py-16">
                <div className="container mx-auto px-4">
                    <div className="flex items-center justify-between mb-8">
                        <div
                            ref={poojaTitleRef}
                            className={`flex items-center section-title-animation ${isPoojaTitleVisible ? 'is-visible' : ''}`}
                        >
                            <div className="relative mr-4">
                                <Icon name="bell" className="w-10 h-10 text-primary animate-deity-breathe relative z-10" />
                                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                            </div>
                            <h2 className="text-3xl md:text-5xl font-bold font-heading text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary drop-shadow-sm">{t.availablePoojas}</h2>
                        </div>
                        {currentUser?.role === 'admin' && temple && (
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => openModal('manageTemplePoojas', { temple })}
                                    className="bg-blue-600 text-white font-bold py-2 px-4 rounded-full text-sm hover:bg-blue-700 transition flex items-center gap-2"
                                >
                                    <Icon name="edit" className="w-4 h-4" />
                                    <span>{t.managePoojas}</span>
                                </button>
                                <button
                                    onClick={onAddNewPooja}
                                    className="bg-green-600 text-white font-bold py-2 px-4 rounded-full text-sm hover:bg-green-700 transition flex items-center gap-2"
                                >
                                    <Icon name="plus" className="w-4 h-4" />
                                    <span>{t.addNewPooja}</span>
                                </button>
                            </div>
                        )}
                    </div>
                    {isLoading ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">{[...Array(4)].map((_, i) => <PoojaCardSkeleton key={i} />)}</div>
                    ) : poojas.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {poojas.map(pooja => {
                                const panditCount = allPandits.filter(p => p.specialties.some(s => s.toLowerCase() === pooja.name.toLowerCase())).length;
                                return (
                                    <CardAnimator key={pooja.id}>
                                        <PoojaCard
                                            pooja={pooja}
                                            t={t}
                                            panditCount={panditCount}
                                            onBook={handlePoojaBooking}
                                            onViewImage={() => openModal('imageDetail', { imageUrl: pooja.imageUrl, altText: pooja.name })}
                                            onAskGuru={handleAskGuruAboutPooja}
                                        />
                                    </CardAnimator>
                                )
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-main rounded-lg">
                            <p className="text-text-base">{t.noPoojasAvailable}</p>
                        </div>
                    )}
                </div>
            </section>

            <Section id="nearby-sites" title="Nearby Sacred Sites" icon={<Icon name="users-group" className="w-8 h-8" />}>
                {isNearbyLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[...Array(3)].map((_, i) => <TempleCardSkeleton key={i} />)}
                    </div>
                ) : nearbyTemples.length > 0 ? (
                    <div className="flex overflow-x-auto space-x-6 carousel-container pb-4 -mx-4 px-4">
                        {nearbyTemples.map(nearbyTemple => (
                            <div key={nearbyTemple.id} className="w-80 flex-shrink-0">
                                <TempleCard
                                    temple={nearbyTemple}
                                    t={t}
                                    onSelectTemple={() => window.location.hash = `/templeDetail/${nearbyTemple.id}`}
                                    onBookDarshan={() => onDarshanClick(nearbyTemple)}
                                    onVirtualDarshan={() => openModal('vrDarshan')}
                                    onViewImage={() => openModal('imageDetail', { imageUrl: nearbyTemple.imageUrl, altText: nearbyTemple.name })}
                                    onAskGuru={() => openModal('aiGuruChat', { temple: nearbyTemple })}
                                    isInYatraPlan={isInYatraPlan(nearbyTemple.id)}
                                    onToggleYatraPlan={onToggleYatraPlan}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-text-muted">No other major temples found nearby in our records.</p>
                )}
            </Section>

            <Section id="temple-map" title={t.templeMap} icon={<Icon name="map-pin" className="w-8 h-8" />}>
                <div className="h-[400px] w-full rounded-xl overflow-hidden shadow-inner border border-stone-200">
                    <TempleMap temples={[temple]} />
                </div>
            </Section>

            <button
                onClick={() => openModal('aiGuruChat', { temple })}
                className="ai-guru-fab animate-fade-in-up"
                style={{ animationDelay: '0.5s' }}
                aria-label="Ask Deva-GPT about this temple"
                title={`Ask Deva-GPT about ${temple.name}`}
            >
                <Icon name="cosmic-logo" className="w-8 h-8" />
            </button>

            <div className="h-24 bg-main"></div>
        </div>
    );
};
