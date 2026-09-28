import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { I18nContent, Temple, Pooja, Yatra, Book, Sloka, Testimonial, MajorEvent, Language } from '../types';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { SLOKA_DATA } from '../constants';
import { useHomePageData } from '../hooks/useHomePageData';
import { Icon } from './Icon';

// Components
import { Section } from './Section';
import { SlokaOfTheDay } from './SlokaOfTheDay';
import { TempleCard } from './TempleCard';
import { PoojaCard } from './PoojaCard';
import { YatraCard } from './YatraCard';
import { EventCard } from './EventCard';
import { VRDarshan } from './VRDarshan';
import { AIGuru } from './AIGuru';
import { FestivalCalendar } from './FestivalCalendar';
import { TestimonialCard } from './TestimonialCard';
import { Footer } from './Footer';
import { CardAnimator } from './CardAnimator';
import { LiveDarshanCard } from './LiveDarshanCard';
import { DonationCard } from './DonationCard';
import { FeaturedYatra } from './FeaturedYatra';
import { PersonalizedFeed } from './PersonalizedFeed';
import { PillarGrid } from './PillarGrid';
import { CustomYatraCard } from './CustomYatraCard';
import { PanditCard } from './PanditCard';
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

export const Home = ({ t, language, setLanguage, onDarshanClick, yatraPlan, isInYatraPlan, onToggleYatraPlan, onMenuClick }: HomeProps) => {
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

    return (
        <>
            {/* Authentic Temple Hero matching reference image */}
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

            {/* WHAT WE OFFER: 5 Circular Medallions matching reference image */}
            <div id="what-we-offer">
                <WhatWeOffer
                    onNavigate={navigateTo}
                    onOpenGuru={() => openModal('aiGuruChat')}
                />
            </div>

            {/* THREE PRIMARY PILLARS: Paroksha Seva, Dharma Mart, Knowledge */}
            <TriPillarShowcase onNavigate={navigateTo} />

            {/* HOW IT WORKS: 4-Step Journey matching reference image */}
            <div id="how-it-works">
                <HowItWorks
                    onNavigate={navigateTo}
                    onOpenAuth={() => openModal('login')}
                />
            </div>

            {/* Sacred Shloka Banner: "धर्मो रक्षति रक्षितः" matching reference image */}
            <SacredShlokaBanner onNavigate={navigateTo} />

            <div className="bg-[#FAF5ED] relative pt-8 text-[#3B0F0F]">
                {/* Daily Sloka Section */}
                {dailySloka && (
                    <div className="container mx-auto px-4 relative z-30 mb-10">
                        <SlokaOfTheDay sloka={dailySloka} t={t} />
                    </div>
                )}

                {/* Daily Dharma Quest - Stickiness & Gamification */}
                {currentUser && (
                    <div className="container mx-auto px-4 mb-12 animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
                        <div className="bg-white/95 border border-[#E8DFC9] rounded-[2rem] p-6 lg:p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative group shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:border-[#D4AF37]/50 transition-all">
                            <div className="absolute -right-10 -top-10 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors duration-700"></div>

                            <div className="flex items-center gap-6 z-10">
                                <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/60 shadow-sm">
                                    {/* Glowing spinning lotus for gamification */}
                                    <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-amber-400/40 animate-slow-spin"></div>
                                    <Icon name="lotus" className="w-8 h-8 sm:w-10 sm:h-10 text-amber-700 drop-shadow-[0_0_8px_rgba(245,158,11,0.4)] animate-deity-breathe" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B0F0F]">Daily Dharma Quest</h3>
                                        <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[10px] uppercase tracking-widest font-bold rounded-full border border-emerald-300">Day {currentUser.currentStreak || 1}</span>
                                    </div>
                                    <p className="text-[#6D4C41] text-sm">Light your virtual diya or chant 108 times to maintain your spiritual streak.</p>
                                </div>
                            </div>

                            <div className="flex w-full md:w-auto gap-3 z-10">
                                <button
                                    onClick={() => navigateTo('/chakraSanctuary')}
                                    className="flex-1 md:flex-none px-6 py-3 bg-amber-50/80 text-[#8C6D35] border border-amber-300/50 hover:bg-amber-100/80 font-serif font-bold rounded-full shadow-sm hover:shadow transition-all active:scale-95 flex items-center justify-center gap-2 group/btn cursor-pointer"
                                >
                                    <Icon name="flame" className="w-5 h-5 text-amber-600 group-hover/btn:animate-pulse" />
                                    <span>Light Diya</span>
                                </button>
                                <button
                                    onClick={() => navigateTo('/chantingZone')}
                                    className="flex-1 md:flex-none px-6 py-3 bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Start Japa</span>
                                    <Icon name="chevron-right" className="w-4 h-4 text-amber-300" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Featured Temple Spotlight */}
                {data.temples.length > 0 && (() => {
                    const featured = data.temples[0];
                    return (
                <div className="container mx-auto px-4 py-8">
                    <div className="bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 rounded-[2.5rem] p-8 md:p-12 overflow-hidden relative group shadow-[0_8px_30px_rgba(140,109,53,0.08)] transition-all duration-500">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Icon name="temple" className="w-64 h-64 text-[#8C6D35]" />
                        </div>
                        <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
                            <div className="flex-shrink-0 relative">
                                <div className="absolute inset-0 bg-amber-400/20 blur-3xl rounded-full"></div>
                                <img
                                    src={featured.imageUrl}
                                    alt={featured.name}
                                    className="w-48 h-48 object-cover rounded-2xl relative z-10 shadow-xl border border-amber-200/60"
                                />
                                <div className="absolute -bottom-2 -right-2 bg-emerald-600 w-6 h-6 rounded-full border-4 border-white animate-pulse shadow-md" title="Active"></div>
                            </div>
                            <div className="flex-grow text-center md:text-left">
                                <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                                    <span className="px-3 py-1 bg-amber-50 text-[#8C6D35] text-[10px] font-bold font-serif tracking-widest uppercase rounded-full border border-amber-300/50 shadow-xs">Featured Spotlight</span>
                                    <span className="text-[#8D6E63] text-xs font-serif font-medium">{featured.location}</span>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-cormorant font-bold text-[#3B0F0F] mb-4">{featured.name}</h2>
                                <p className="text-[#6D4C41] text-sm md:text-base mb-8 max-w-lg line-clamp-2 leading-relaxed font-light">{featured.history}</p>
                                <button onClick={() => navigateTo(`/templeDetail/${featured.id}`)} className="bg-[#6B1717] hover:bg-[#801C1C] text-white px-8 py-3.5 rounded-full font-serif font-bold shadow-md hover:shadow-xl transition-all w-full md:w-auto cursor-pointer">
                                    View Temple & Book Darshan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                    );
                })()}

                {/* 9 Pillars Bento Grid */}
                <section id="pillars" className="container mx-auto px-4 py-20">
                    <div className="text-center mb-16 max-w-3xl mx-auto">
                        {currentUser?.role === 'admin' ? (
                            <>
                                <div className="flex items-center justify-center gap-3 mb-3">
                                    <div className="w-12 h-px bg-[#B8860B]/50"></div>
                                    <span className="text-xs font-semibold tracking-[0.25em] text-[#8C6D35] uppercase font-serif">COMMAND CENTER</span>
                                    <div className="w-12 h-px bg-[#B8860B]/50"></div>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-cormorant font-bold text-[#3B0F0F] mb-4">Partner Command Center</h2>
                                <p className="text-[#6D4C41] text-base font-light">Manage operations, track donations, and monitor the spiritual ecosystem.</p>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center justify-center gap-3 mb-3">
                                    <div className="w-12 h-px bg-[#B8860B]/50"></div>
                                    <span className="text-xs font-semibold tracking-[0.25em] text-[#8C6D35] uppercase font-serif">OUR SACRED MISSION</span>
                                    <div className="w-12 h-px bg-[#B8860B]/50"></div>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-cormorant font-bold text-[#3B0F0F] mb-4">The 9-Pillar Sacred Ecosystem</h2>
                                <p className="text-[#6D4C41] text-base md:text-lg font-light leading-relaxed">
                                    Centering on our 3 core pillars — ancient temple poojas, direct farmer connect, and sacred youth wisdom — while serving the entire devotional lifecycle.
                                </p>
                            </>
                        )}
                    </div>
                    <PillarGrid t={t} />
                </section>

                {/* Featured Hooks Section */}
                <section className="py-20 px-6 bg-[#FAF5ED] border-y border-[#E8DFC9]">
                    <div className="max-w-7xl mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <motion.div
                                whileHover={{ scale: 1.02, y: -4 }}
                                className="p-8 rounded-3xl bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 text-center shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:shadow-xl transition-all duration-300 relative group overflow-hidden"
                            >
                                <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mx-auto mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                    <Icon name="microphone" className="w-8 h-8 text-amber-700" />
                                </div>
                                <h3 className="text-2xl font-cormorant font-bold text-[#3B0F0F] mb-3">Bal-Vihar</h3>
                                <p className="text-[#6D4C41] mb-6 text-sm leading-relaxed">&ldquo;Duolingo for Shlokas.&rdquo; AI-powered pronunciation coach for the next generation.</p>
                                <button onClick={() => navigateTo('/chantingZone')} className="text-[#6B1717] hover:text-[#801C1C] font-serif font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-1.5 mx-auto cursor-pointer">
                                    <span>Try Kids Mode</span>
                                    <span>&rarr;</span>
                                </button>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.02, y: -4 }}
                                className="p-8 rounded-3xl bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 text-center shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:shadow-xl transition-all duration-300 relative group overflow-hidden"
                            >
                                <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/25 flex items-center justify-center mx-auto mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                    <Icon name="users-group" className="w-8 h-8 text-blue-700" />
                                </div>
                                <h3 className="text-2xl font-cormorant font-bold text-[#3B0F0F] mb-3">Dharma Connect</h3>
                                <p className="text-[#6D4C41] mb-6 text-sm leading-relaxed">&ldquo;Uber for Priests.&rdquo; Book verified Vedic pandits for any ritual at your doorstep.</p>
                                <button onClick={() => navigateTo('/poojas')} className="text-[#6B1717] hover:text-[#801C1C] font-serif font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-1.5 mx-auto cursor-pointer">
                                    <span>Book a Pandit</span>
                                    <span>&rarr;</span>
                                </button>
                            </motion.div>

                            <motion.div
                                whileHover={{ scale: 1.02, y: -4 }}
                                className="p-8 rounded-3xl bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 text-center shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:shadow-xl transition-all duration-300 relative group overflow-hidden"
                            >
                                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center mx-auto mb-6 shadow-sm group-hover:scale-110 transition-transform">
                                    <Icon name="shield-check" className="w-8 h-8 text-emerald-700" />
                                </div>
                                <h3 className="text-2xl font-cormorant font-bold text-[#3B0F0F] mb-3">Satvik-Trace</h3>
                                <p className="text-[#6D4C41] mb-6 text-sm leading-relaxed">&ldquo;The Purity Engine.&rdquo; QR-based verification for Prasad and Puja essentials.</p>
                                <button onClick={() => openModal('satvikTrace')} className="text-[#6B1717] hover:text-[#801C1C] font-serif font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-1.5 mx-auto cursor-pointer">
                                    <span>Scan for Purity</span>
                                    <span>&rarr;</span>
                                </button>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* Personalized Feed */}
                <PersonalizedFeed t={t} language={language} />

                {/* New Yatra Planner Card */}
                <div className="container mx-auto px-4 py-8">
                    <CustomYatraCard onPlanYatra={() => navigateTo('/yatraPlanner')} />
                </div>

                {/* Featured Temples */}
                <Section id="featured-temples" title={t.featuredTemples} icon={<Icon name="temple" className="w-8 h-8" />} onViewAll={() => navigateTo('/temples')} viewAllText={t.exploreAll}>
                    <div className="flex overflow-x-auto space-x-6 pb-4 -mx-4 px-4">
                        {isLoading.temples ? [...Array(5)].map((_, i) => <div key={i} className="w-80 flex-shrink-0"><TempleCardSkeleton /></div>) : data.temples.slice(0, 5).map(temple => (
                            <div key={temple.id} className="w-80 flex-shrink-0">
                                <CardAnimator>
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
                            </div>
                        ))}
                    </div>
                </Section>

                {/* Chanting Zone for Kids */}
                <div className="container mx-auto px-4 my-8">
                    <div className="relative rounded-3xl p-8 md:p-10 overflow-hidden flex flex-col justify-center bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-[0_8px_30px_rgba(140,109,53,0.08)] transition-all duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="relative z-10 md:flex md:items-center md:gap-8 text-center md:text-left">
                            <div className="relative mx-auto md:mx-0 mb-4 md:mb-0 w-36 h-36 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/80 shadow-xs">
                                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Ganesha_with_Modak.svg/512px-Ganesha_with_Modak.svg.png" alt="Smiling Ganesha" className="w-28 h-28 object-contain drop-shadow-[0_4px_12px_rgba(180,83,9,0.2)]" />
                            </div>
                            <div>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#8C6D35] text-[10px] font-bold tracking-widest uppercase mb-3 border border-amber-300/50 shadow-xs">
                                    <Icon name="om" className="w-3 h-3 text-amber-600" />
                                    <span>Bal-Vihar Interactive Portal</span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-2 text-[#3B0F0F]">{t.chantingZoneForKids}</h3>
                                <p className="mb-6 text-[#6D4C41] text-sm leading-relaxed max-w-xl font-light">{t.chantingZoneSubtitle}</p>
                                <button
                                    onClick={() => navigateTo('/chantingZone')}
                                    className="bg-[#6B1717] hover:bg-[#801C1C] text-white py-3.5 px-8 text-xs font-serif font-bold uppercase tracking-widest rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                                >
                                    {t.chantNow}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Pilgrimage of the Month */}
                <div className="container mx-auto px-4">
                    <FeaturedYatra t={t} onExplore={() => navigateTo('/yatras')} />
                </div>

                {/* Major Events */}
                <Section id="major-events" title={t.majorEvents} icon={<Icon name="users-group" className="w-8 h-8" />} onViewAll={() => navigateTo('/events')} viewAllText={t.viewAll}>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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

                {/* Explore Poojas */}
                <Section id="explore-poojas" title={t.explorePoojas} icon={<Icon name="bell" className="w-8 h-8" />} onViewAll={() => navigateTo('/poojas')} viewAllText={t.exploreAll}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {isLoading.poojas ? [...Array(4)].map((_, i) => <PoojaCardSkeleton key={i} />) : data.poojas.slice(0, 4).map(pooja => (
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
                    </div>
                </Section>

                {/* Featured Vedic Pandits */}
                <Section id="featured-pandits" title="Featured Vedic Pandits" icon={<Icon name="users" className="w-8 h-8" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {isLoading.pandits ? [...Array(4)].map((_, i) => <div key={i} className="h-64 bg-stone-200 animate-pulse rounded-lg"></div>) : data.pandits.slice(0, 4).map(pandit => (
                            <CardAnimator key={pandit.id}>
                                <PanditCard
                                    pandit={pandit}
                                    t={t}
                                    onBook={(pandit) => handleLoginOrAction(() => openModal('panditBooking', { pandit, event: null }))}
                                />
                            </CardAnimator>
                        ))}
                    </div>
                </Section>

                {/* Yatra Packages */}
                <Section id="yatra-packages" title={t.yatraPackages} icon={<Icon name="compass" className="w-8 h-8" />} onViewAll={() => navigateTo('/yatras')} viewAllText={t.viewAll}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {isLoading.yatras ? [...Array(4)].map((_, i) => <YatraCardSkeleton key={i} />) : data.yatras.slice(0, 4).map(yatra => (
                            <CardAnimator key={yatra.id}>
                                <YatraCard
                                    yatra={yatra}
                                    t={t}
                                    onViewItinerary={() => openModal('yatraDetail', { yatra })}
                                    onViewImage={() => openModal('imageDetail', { imageUrl: yatra.imageUrl, altText: yatra.name })}
                                />
                            </CardAnimator>
                        ))}
                    </div>
                </Section>

                {/* Immersive Experiences Section */}
                <div className="container mx-auto px-4 py-16">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <LiveDarshanCard title={t.liveDarshanTitle} description="From Ganga Aarti in Varanasi to your screen." buttonText={t.liveDarshanButton} onClick={() => openModal('liveDarshan')} />
                        <VRDarshan t={t} onClick={() => openModal('vrDarshan')} />
                    </div>
                </div>

                {/* AI Guru */}
                <Section id="ai-guru" title={t.aiGuruTitle} icon={<Icon name="cosmic-logo" className="w-8 h-8 text-primary" />}>
                    <AIGuru t={t} />
                </Section>

                {/* Forgotten Temple (Jeernodharana) */}
                <section className="relative bg-gradient-to-br from-[#3E1216] via-[#320B0F] to-[#25080A] text-[#FFF8E7] py-20 overflow-hidden border-y border-[#D4AF37]/30">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                    <div className="container mx-auto px-4 relative z-10">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div className="text-center md:text-left">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-[10px] font-bold tracking-widest uppercase mb-3 border border-amber-300/30">
                                    <Icon name="heart-hand" className="w-3 h-3 text-amber-300" />
                                    <span>Jeernodharana • Sacred Revival</span>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-bold font-cormorant mb-4 text-amber-100">{t.forgottenTempleTitle}</h2>
                                <p className="text-base text-[#E8DFC9] mb-8 max-w-lg font-light leading-relaxed">{t.forgottenTempleDesc}</p>
                                <button
                                    onClick={() => handleLoginOrAction(() => openModal('uploadTemple'))}
                                    className="bg-[#FAF5ED] text-[#6B1717] hover:bg-white font-serif font-bold py-3.5 px-8 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-2 mx-auto md:mx-0 text-xs uppercase tracking-widest cursor-pointer"
                                >
                                    <Icon name="upload" className="w-4 h-4 text-[#8C6D35]" />
                                    <span>{t.uploadTemple}</span>
                                </button>
                            </div>
                            <div className="relative flex items-center justify-center">
                                <div className="flex gap-4 p-3 bg-black/30 rounded-3xl backdrop-blur-md border border-amber-400/30 shadow-2xl">
                                    {/* Ruined Temple */}
                                    <div className="w-40 sm:w-44 h-40 sm:h-44 bg-cover bg-center rounded-2xl border border-stone-600 relative overflow-hidden shadow-md" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1587895259837-2637b51e133e?q=80&w=800')` }}>
                                        <div className="absolute inset-0 bg-black/40"></div>
                                        <span className="absolute bottom-2 left-2 text-white font-serif font-bold text-xs bg-black/70 px-2.5 py-0.5 rounded-full border border-white/20">Before</span>
                                    </div>
                                    {/* Restored Temple */}
                                    <div className="w-40 sm:w-44 h-40 sm:h-44 bg-cover bg-center rounded-2xl border-2 border-amber-400 relative overflow-hidden shadow-md" style={{ backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Somnath_Temple_At_Sunset_2.jpg/1280px-Somnath_Temple_At_Sunset_2.jpg')` }}>
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                                        <span className="absolute bottom-2 left-2 text-amber-200 font-serif font-bold text-xs bg-[#3E1212]/90 px-2.5 py-0.5 rounded-full border border-amber-400/50">Restored</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Seva Section */}
                <Section id="seva" title={t.sevaTitle} icon={<Icon name="heart-hand" className="w-8 h-8" />}>
                    <DonationCard t={t} onDonate={() => handleLoginOrAction(() => openModal('donation'))} />
                </Section>

                {/* Festivals */}
                <Section id="festivals" title={t.festivalsTitle} icon={<Icon name="calendar" className="w-8 h-8" />}>
                    <FestivalCalendar t={t} />
                </Section>

                {/* Testimonials */}
                <Section id="testimonials" title="Words from Devotees" icon={<Icon name="users-group" className="w-8 h-8" />}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {isLoading.testimonials ? [...Array(3)].map((_, i) => <div key={i} className="h-64 bg-white rounded-xl shadow-lg animate-pulse"></div>) : data.testimonials.map(testimonial => (
                            <CardAnimator key={testimonial.id}>
                                <TestimonialCard testimonial={testimonial} />
                            </CardAnimator>
                        ))}
                    </div>
                </Section>
            </div>

            <Footer t={t} />
        </>
    );
};
