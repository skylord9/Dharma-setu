import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { I18nContent, Temple, Pooja, Yatra, Book, Sloka, Testimonial, MajorEvent, Language } from '../types';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { SLOKA_DATA } from '../constants';
import { useHomePageData } from '../hooks/useHomePageData';
import { Icon } from './Icon';

// Core Layout & Devotional Components
import { Section } from './Section';
import { SlokaOfTheDay } from './SlokaOfTheDay';
import { TempleCard } from './TempleCard';
import { PoojaCard } from './PoojaCard';
import { YatraCard } from './YatraCard';
import { EventCard } from './EventCard';
import { VRDarshan } from './VRDarshan';
import { FestivalCalendar } from './FestivalCalendar';
import { TestimonialCard } from './TestimonialCard';
import { Footer } from './Footer';
import { CardAnimator } from './CardAnimator';
import { useInView } from '../hooks/useInView';
import { LiveDarshanCard } from './LiveDarshanCard';
import { DonationCard } from './DonationCard';
import { FeaturedYatra } from './FeaturedYatra';
import { PersonalizedFeed } from './PersonalizedFeed';
import { CustomYatraCard } from './CustomYatraCard';
import { PanditCard } from './PanditCard';
import { CarouselSlider } from './CarouselSlider';
import { getDailySloka } from '../services/aiService';

// Authentic Temple Experience Components matching reference design
import { TempleHero } from './TempleHero';
import { WhatWeOffer } from './WhatWeOffer';
import { HowItWorks } from './HowItWorks';
import { TriPillarShowcase } from './TriPillarShowcase';
import { SacredShlokaBanner } from './SacredShlokaBanner';

// Skeletons
import { TempleCardSkeleton } from './TempleCardSkeleton';
import { PoojaCardSkeleton } from './PoojaCardSkeleton';
import { YatraCardSkeleton } from './YatraCardSkeleton';
import { EventCardSkeleton } from './EventCardSkeleton';

export interface HomeProps {
    t: I18nContent;
    language: Language;
    setLanguage?: (lang: Language) => void;
    onDarshanClick: (temple: Temple) => void;
    yatraPlan: Temple[];
    isInYatraPlan: (templeId: number) => boolean;
    onToggleYatraPlan: (temple: Temple) => void;
    onMenuClick?: () => void;
}

export const Home = ({ 
    t, 
    language, 
    setLanguage, 
    onDarshanClick, 
    yatraPlan, 
    isInYatraPlan, 
    onToggleYatraPlan, 
    onMenuClick 
}: HomeProps) => {
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { data, isLoading } = useHomePageData(language);

    const [dailySloka, setDailySloka] = useState<Sloka | null>(SLOKA_DATA[language][0]);

    useEffect(() => {
        let isCancelled = false;
        getDailySloka(language).then(data => {
            if (!isCancelled) {
                setDailySloka({
                    text: data.sloka_devanagari,
                    translation: data.sloka_transliteration,
                    meaning: data.meaning,
                });
            }
        }).catch(err => {
            console.error("Failed to fetch daily sloka, using fallback.", err);
        });
        return () => { isCancelled = true; };
    }, [language]);

    const handleLoginOrAction = (action: () => void) => {
        if (!currentUser) {
            openModal('login');
        } else {
            action();
        }
    };

    const handlePoojaBooking = (pooja: Pooja) => {
        handleLoginOrAction(() => {
            openModal('poojaBooking', { pooja });
        });
    };

    const handleAskGuruAboutPooja = (pooja: Pooja) => {
        openModal('aiGuruChat', { pooja });
    };

    const navigateTo = (path: string) => {
        window.location.hash = path;
    };

    const forgottenTempleRef = useRef<HTMLElement>(null);
    const forgottenTempleVisible = useInView(forgottenTempleRef as React.RefObject<Element>, { once: true, threshold: 0.15 });
    const balViharRef = useRef<HTMLDivElement>(null);
    const balViharVisible = useInView(balViharRef as React.RefObject<Element>, { once: true, threshold: 0.2 });

    return (
        <div className="w-full overflow-x-hidden">
            {/* 1. Authentic Temple Hero Vista */}
            <TempleHero
                t={t}
                currentLang={language}
                setLang={setLanguage || ((lang: Language) => {
                    localStorage.setItem('dharma_lang', lang);
                    window.location.reload();
                })}
                currentUser={currentUser}
                onNavigate={navigateTo}
                openModal={openModal}
                onLoginClick={() => openModal('login')}
                onMenuClick={onMenuClick}
            />

            <div className="bg-[#FAF5ED] relative text-[#3B0F0F]">
                {/* 2. Daily Sloka & Daily Dharma Quest (Immediate Sacred Touchpoint) */}
                <div className="container mx-auto px-4 sm:px-6 pt-8 pb-4">
                    {dailySloka && (
                        <div className="mb-8">
                            <SlokaOfTheDay sloka={dailySloka} t={t} currentLanguage={language} />
                        </div>
                    )}

                    {/* Daily Dharma Quest (when logged in) */}
                    {currentUser && (
                        <div className="mb-10 animate-fade-in-up">
                            <div className="bg-white/95 border border-[#E8DFC9] rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-5 overflow-hidden relative group shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:border-[#D4AF37]/50 transition-all">
                                <div className="absolute -right-10 -top-10 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors duration-700 pointer-events-none" />

                                <div className="flex items-center gap-4 sm:gap-6 z-10 w-full md:w-auto">
                                    <div className="relative w-14 h-14 sm:w-18 sm:h-18 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/60 shadow-xs">
                                        <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-amber-400/40 animate-slow-spin pointer-events-none" />
                                        <Icon name="lotus" className="w-7 h-7 sm:w-9 sm:h-9 text-amber-700 drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#3B0F0F]">Daily Dharma Quest</h3>
                                            <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] uppercase tracking-widest font-bold rounded-full border border-emerald-300">Day {currentUser.currentStreak || 1}</span>
                                        </div>
                                        <p className="text-[#6D4C41] text-xs sm:text-sm">Maintain your daily spiritual streak with sacred japa and deepam.</p>
                                    </div>
                                </div>

                                <div className="flex w-full md:w-auto gap-3 z-10">
                                    <button
                                        type="button"
                                        onClick={() => navigateTo('/chakraSanctuary')}
                                        className="flex-1 md:flex-none px-5 py-2.5 bg-amber-50/80 text-[#8C6D35] border border-amber-300/50 hover:bg-amber-100 font-serif font-bold text-xs sm:text-sm rounded-full shadow-xs hover:shadow transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Icon name="flame" className="w-4 h-4 text-amber-600" />
                                        <span>Light Diya</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigateTo('/chantingZone')}
                                        className="flex-1 md:flex-none px-5 py-2.5 bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold text-xs sm:text-sm rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <span>Start Japa</span>
                                        <Icon name="chevron-right" className="w-3.5 h-3.5 text-amber-300" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. WHAT WE OFFER: 5 Circular Medallions */}
                <div id="what-we-offer">
                    <WhatWeOffer
                        onNavigate={navigateTo}
                        onOpenGuru={() => openModal('aiGuruChat')}
                    />
                </div>

                {/* 4. THE THREE PRIMARY PILLARS: Paroksha Seva, Dharma Mart, Knowledge */}
                <TriPillarShowcase onNavigate={navigateTo} />

                {/* 5. Personalized Recommendations Feed (if available) */}
                <PersonalizedFeed t={t} language={language} />

                {/* 6. Featured Sacred Temples (Powered by smooth CarouselSlider) */}
                <Section 
                    id="featured-temples" 
                    title={t.featuredTemples} 
                    icon={<Icon name="temple" className="w-8 h-8" />} 
                    onViewAll={() => navigateTo('/temples')} 
                    viewAllText={t.exploreAll}
                >
                    {isLoading.temples ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[350px] shrink-0">
                                    <TempleCardSkeleton />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Featured Temples Carousel" 
                            itemClassName="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[350px] shrink-0 snap-start"
                        >
                            {data.temples.slice(0, 8).map(temple => (
                                <CardAnimator key={temple.id}>
                                    <TempleCard
                                        temple={temple}
                                        t={t}
                                        onSelectTemple={() => navigateTo(`/templeDetail/${temple.id}`)}
                                        onBookDarshan={() => onDarshanClick(temple)}
                                        onVirtualDarshan={() => openModal('vrDarshan')}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: temple.imageUrl, altText: temple.name })}
                                        onAskGuru={() => openModal('aiGuruChat', { temple })}
                                        isInYatraPlan={isInYatraPlan(temple.id)}
                                        onToggleYatraPlan={onToggleYatraPlan}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 7. Explore Sacred Poojas & Rituals (Smooth CarouselSlider) */}
                <Section 
                    id="explore-poojas" 
                    title={t.explorePoojas} 
                    icon={<Icon name="bell" className="w-8 h-8" />} 
                    onViewAll={() => navigateTo('/poojas')} 
                    viewAllText={t.exploreAll}
                >
                    {isLoading.poojas ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="w-[78vw] max-w-[300px] sm:w-[280px] lg:w-[300px] shrink-0">
                                    <PoojaCardSkeleton />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Sacred Poojas Carousel" 
                            itemClassName="w-[78vw] max-w-[300px] sm:w-[280px] lg:w-[300px] shrink-0 snap-start"
                        >
                            {data.poojas.slice(0, 8).map(pooja => (
                                <CardAnimator key={pooja.id}>
                                    <PoojaCard
                                        pooja={pooja}
                                        t={t}
                                        onBook={handlePoojaBooking}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: pooja.imageUrl, altText: pooja.name })}
                                        onAskGuru={handleAskGuruAboutPooja}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 8. Unified Sacred Yatras & Pilgrimages Hub */}
                <div id="yatras-hub" className="py-12 border-t border-[#E8DFC9]/70 bg-gradient-to-b from-[#FAF5ED] to-[#F5ECE0]/50">
                    <div className="container mx-auto px-4 sm:px-6">
                        {/* Section Subheading */}
                        <div className="text-center max-w-3xl mx-auto mb-10">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-[#8C6D35] text-[10px] font-bold font-serif tracking-[0.2em] uppercase border border-amber-300/40 mb-3 shadow-xs">
                                <span>🏔️ TEERTHA YATRA PORTAL</span>
                            </div>
                            <h2 className="text-3xl sm:text-5xl font-cormorant font-bold text-[#3B0F0F] mb-3">Sacred Pilgrimages & Yatras</h2>
                            <p className="text-[#6D4C41] text-sm sm:text-base font-light">Explore guided spiritual expeditions, holy kshetras, and tailor your personal yatra itinerary.</p>
                        </div>

                        {/* Pilgrimage of the Month Spotlight */}
                        <div className="mb-12">
                            <FeaturedYatra t={t} onExplore={() => navigateTo('/yatras')} />
                        </div>

                        {/* Popular Yatra Packages Slider */}
                        <div className="mb-10">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-2xl sm:text-3xl font-cormorant font-bold text-[#3B0F0F]">Curated Yatra Packages</h3>
                                    <p className="text-[#795548] text-xs sm:text-sm">Complete travel, accommodation, puja sankalpa, and darshan pass packages.</p>
                                </div>
                                <button
                                    onClick={() => navigateTo('/yatras')}
                                    className="hidden sm:flex items-center gap-1.5 text-xs font-serif font-bold text-[#6B1717] hover:text-[#801C1C] uppercase tracking-wider cursor-pointer"
                                >
                                    <span>{t.viewAll}</span>
                                    <span>&rarr;</span>
                                </button>
                            </div>

                            {isLoading.yatras ? (
                                <div className="flex gap-4 overflow-hidden py-2 px-1">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[340px] shrink-0">
                                            <YatraCardSkeleton />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <CarouselSlider 
                                    ariaLabel="Yatra Packages Slider" 
                                    itemClassName="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[340px] shrink-0 snap-start"
                                >
                                    {data.yatras.slice(0, 8).map(yatra => (
                                        <CardAnimator key={yatra.id}>
                                            <YatraCard
                                                yatra={yatra}
                                                t={t}
                                                onViewItinerary={() => openModal('yatraDetail', { yatra })}
                                                onViewImage={() => openModal('imageDetail', { imageUrl: yatra.imageUrl, altText: yatra.name })}
                                            />
                                        </CardAnimator>
                                    ))}
                                </CarouselSlider>
                            )}
                        </div>

                        {/* Custom Yatra Planner Card */}
                        <div>
                            <CustomYatraCard onPlanYatra={() => navigateTo('/yatraPlanner')} />
                        </div>
                    </div>
                </div>

                {/* 9. Featured Vedic Pandits & Purohits */}
                <Section 
                    id="featured-pandits" 
                    title="Featured Vedic Pandits" 
                    icon={<Icon name="users" className="w-8 h-8" />}
                    onViewAll={() => navigateTo('/poojas')}
                    viewAllText="View All Pandits"
                >
                    {isLoading.pandits ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-64 w-[78vw] max-w-[290px] sm:w-[270px] lg:w-[290px] bg-stone-200 animate-pulse rounded-2xl shrink-0" />
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Featured Vedic Pandits" 
                            itemClassName="w-[78vw] max-w-[290px] sm:w-[270px] lg:w-[290px] shrink-0 snap-start"
                        >
                            {data.pandits.slice(0, 8).map(pandit => (
                                <CardAnimator key={pandit.id}>
                                    <PanditCard
                                        pandit={pandit}
                                        t={t}
                                        onBook={(p) => handleLoginOrAction(() => openModal('panditBooking', { pandit: p, event: null }))}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 10. Bal-Vihar: Chanting Zone for Kids & Youth */}
                <div ref={balViharRef} className={`container mx-auto px-4 sm:px-6 my-10 transition-all duration-700 ${balViharVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="relative rounded-3xl p-6 sm:p-10 overflow-hidden flex flex-col justify-center bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-[0_8px_30px_rgba(140,109,53,0.08)] transition-all duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="relative z-10 md:flex md:items-center md:gap-8 text-center md:text-left">
                            <div className="relative mx-auto md:mx-0 mb-4 md:mb-0 w-32 h-32 sm:w-36 sm:h-36 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/80 shadow-xs">
                                <img 
                                    src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Ganesha_with_Modak.svg/512px-Ganesha_with_Modak.svg.png" 
                                    alt="Smiling Ganesha" 
                                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_4px_12px_rgba(180,83,9,0.2)]" 
                                />
                            </div>
                            <div>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#8C6D35] text-[10px] font-bold tracking-widest uppercase mb-3 border border-amber-300/50 shadow-xs">
                                    <Icon name="om" className="w-3 h-3 text-amber-600" />
                                    <span>Bal-Vihar Interactive Portal</span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-2 text-[#3B0F0F]">{t.chantingZoneForKids}</h3>
                                <p className="mb-6 text-[#6D4C41] text-xs sm:text-sm leading-relaxed max-w-xl font-light">{t.chantingZoneSubtitle}</p>
                                <button
                                    onClick={() => navigateTo('/chantingZone')}
                                    className="bg-[#6B1717] hover:bg-[#801C1C] text-white py-3 px-7 text-xs font-serif font-bold uppercase tracking-widest rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                                >
                                    {t.chantNow}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 11. Immersive Sacred Experiences & Major Events */}
                <div className="container mx-auto px-4 sm:px-6 py-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-12">
                        <LiveDarshanCard 
                            title={t.liveDarshanTitle} 
                            description="From Ganga Aarti in Varanasi to your screen." 
                            buttonText={t.liveDarshanButton} 
                            onClick={() => openModal('liveDarshan')} 
                        />
                        <VRDarshan 
                            t={t} 
                            onClick={() => openModal('vrDarshan')} 
                        />
                    </div>

                    {/* Major Events */}
                    <Section 
                        id="major-events" 
                        title={t.majorEvents} 
                        icon={<Icon name="users-group" className="w-8 h-8" />} 
                        onViewAll={() => navigateTo('/events')} 
                        viewAllText={t.viewAll}
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                            {isLoading.events ? [...Array(2)].map((_, i) => <EventCardSkeleton key={i} />) : data.events.slice(0, 2).map(event => (
                                <CardAnimator key={event.id}>
                                    <EventCard
                                        event={event}
                                        t={t}
                                        onSelectEvent={() => navigateTo(`/eventDetail/${event.id}`)}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: event.imageUrl, altText: event.name })}
                                    />
                                </CardAnimator>
                            ))}
                        </div>
                    </Section>
                </div>

                {/* 12. Forgotten Temple (Jeernodharana Sacred Revival) */}
                <section ref={forgottenTempleRef} className={`relative bg-gradient-to-br from-[#3E1216] via-[#320B0F] to-[#25080A] text-[#FFF8E7] py-16 sm:py-20 overflow-hidden border-y border-[#D4AF37]/30 transition-all duration-1000 ${forgottenTempleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                    <div className="container mx-auto px-4 sm:px-6 relative z-10">
                        <div className="grid md:grid-cols-2 gap-10 sm:gap-12 items-center">
                            <div className="text-center md:text-left">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-[10px] font-bold tracking-widest uppercase mb-3 border border-amber-300/30">
                                    <Icon name="heart-hand" className="w-3 h-3 text-amber-300" />
                                    <span>Jeernodharana • Sacred Revival</span>
                                </div>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-cormorant mb-4 text-amber-100">{t.forgottenTempleTitle}</h2>
                                <p className="text-sm sm:text-base text-[#E8DFC9] mb-8 max-w-lg font-light leading-relaxed">{t.forgottenTempleDesc}</p>
                                <button
                                    onClick={() => handleLoginOrAction(() => openModal('uploadTemple'))}
                                    className="bg-[#FAF5ED] text-[#6B1717] hover:bg-white font-serif font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-2 mx-auto md:mx-0 text-xs uppercase tracking-widest cursor-pointer"
                                >
                                    <Icon name="upload" className="w-4 h-4 text-[#8C6D35]" />
                                    <span>{t.uploadTemple}</span>
                                </button>
                            </div>
                            <div className="relative flex items-center justify-center">
                                <div className="flex gap-4 p-3 bg-black/30 rounded-3xl backdrop-blur-md border border-amber-400/30 shadow-2xl">
                                    {/* Ruined Temple */}
                                    <div 
                                        className="w-36 sm:w-44 h-36 sm:h-44 bg-cover bg-center rounded-2xl border border-stone-600 relative overflow-hidden shadow-md" 
                                        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1587895259837-2637b51e133e?q=80&w=800')` }}
                                    >
                                        <div className="absolute inset-0 bg-black/40" />
                                        <span className="absolute bottom-2 left-2 text-white font-serif font-bold text-xs bg-black/70 px-2.5 py-0.5 rounded-full border border-white/20">Before</span>
                                    </div>
                                    {/* Restored Temple */}
                                    <div 
                                        className="w-36 sm:w-44 h-36 sm:h-44 bg-cover bg-center rounded-2xl border-2 border-amber-400 relative overflow-hidden shadow-md" 
                                        style={{ backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Somnath_Temple_At_Sunset_2.jpg/1280px-Somnath_Temple_At_Sunset_2.jpg')` }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                        <span className="absolute bottom-2 left-2 text-amber-200 font-serif font-bold text-xs bg-[#3E1212]/90 px-2.5 py-0.5 rounded-full border border-amber-400/50">Restored</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 13. HOW IT WORKS: 4-Step Devotee Journey */}
                <div id="how-it-works">
                    <HowItWorks
                        onNavigate={navigateTo}
                        onOpenAuth={() => openModal('login')}
                    />
                </div>

                {/* 14. Sacred Shloka Banner: "धर्मो रक्षति रक्षितः" */}
                <SacredShlokaBanner onNavigate={navigateTo} />

                {/* 15. Seva Section & Temple Renovation */}
                <Section id="seva" title={t.sevaTitle} icon={<Icon name="heart-hand" className="w-8 h-8" />}>
                    <DonationCard t={t} onDonate={() => handleLoginOrAction(() => openModal('donation'))} />
                </Section>

                {/* 16. Sacred Festivals Calendar */}
                <Section id="festivals" title={t.festivalsTitle} icon={<Icon name="calendar" className="w-8 h-8" />}>
                    <FestivalCalendar t={t} />
                </Section>

                {/* 17. Words from Devotees (Testimonials) */}
                <Section id="testimonials" title="Words from Devotees" icon={<Icon name="users-group" className="w-8 h-8" />}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                        {isLoading.testimonials ? [...Array(3)].map((_, i) => (
                            <div key={i} className="h-64 bg-white rounded-2xl shadow-sm animate-pulse border border-stone-200" />
                        )) : data.testimonials.map(testimonial => (
                            <CardAnimator key={testimonial.id}>
                                <TestimonialCard testimonial={testimonial} />
                            </CardAnimator>
                        ))}
                    </div>
                </Section>
            </div>

            {/* 18. Sacred Footer */}
            <Footer t={t} />
        </div>
    );
};
