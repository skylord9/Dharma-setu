import React from 'react';
import { motion } from 'motion/react';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { I18nContent } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface Pillar {
    id: number;
    title: string;
    description: string;
    icon: string;
    color: string;
    span?: string;
    details: string;
    action?: string;
    badge?: string;
}

interface PillarGridProps {
    t: I18nContent;
}

export const PillarGrid = ({ t }: PillarGridProps) => {
    const { openModal } = useModal();
    const { currentUser } = useAuth();

    const isAdmin = currentUser?.role === 'admin';

    // The Authentic 9 Sacred Pillars of Dharma Setu
    // CORE PILLARS (1-3) are visually dominant, others are secondary
    const devoteePillars: Pillar[] = [
        {
            id: 6,
            title: "Paroksha Seva",
            description: "Remote Pooja at ancient & forgotten rural temples — live-streamed with geotagged video proof, Prasad delivery, and verified Vedic priests.",
            icon: "video",
            color: "from-[#FF6B35]/25 to-[#FFD700]/15",
            span: "md:col-span-2 md:row-span-2",
            badge: "🪔 Core Pillar",
            details: "Participate in Vedic rituals performed in your name and Gotra at ancient rural temples. Receive blessed prasad and verifiable proof.",
            action: "divyaMarga"
        },
        {
            id: 4,
            title: "Dharma Mart",
            description: "Farm-to-Faith marketplace. Farmers list organic produce directly — we verify, lab-test, and deliver pure satvik products. ₹0 middleman fee.",
            icon: "shopping-bag",
            color: "from-[#00C853]/25 to-[#1B5E20]/15",
            span: "md:col-span-2 md:row-span-2",
            badge: "🌿 Core Pillar",
            details: "Temple-tested ritual items sourced directly from rural heritage artisans and farmers, ensuring 100% authenticity and Satvik purity.",
            action: "mart"
        },
        {
            id: 1,
            title: "Dharma Vidya",
            description: "10,000+ Sacred Texts, live classes, college session bookings, curated book collections & AI Shloka Explainer. Learn from verified Acharyas.",
            icon: "book-open",
            color: "from-[#7C4DFF]/25 to-[#448AFF]/15",
            span: "md:col-span-2 md:row-span-2",
            badge: "📚 Core Pillar",
            details: "Explore ancient scriptures, book campus workshops, attend live Sanskrit classes, and decode shlokas in real-time with AI Guru.",
            action: "knowledge"
        },
        {
            id: 2,
            title: "Mantra Yoga / Virtual Temple",
            description: "Chakra Balancing & Sound Healing via 432Hz binaural frequencies and Vedic chanting.",
            icon: "om",
            color: "from-orange-500/20 to-orange-600/20",
            badge: "Sound Healing",
            details: "Immerse in meditative 3D soundscapes, align your 7 chakras, and practice guided pranayama with ethereal visual yantras.",
            action: "chakraSanctuary"
        },
        {
            id: 3,
            title: "Dharma Connect",
            description: "Priest Marketplace. Book verified Vedic pandits for home, temple, and life ceremonies.",
            icon: "users",
            color: "from-blue-500/20 to-blue-600/20",
            badge: "Verified Priests",
            details: "Connect with authenticated Vedic priests holding traditional Gurukul certifications with transparent, fixed dakshina.",
            action: "poojas"
        },
        {
            id: 5,
            title: "Divya Darshan",
            description: "Temple Intelligence. Live crowd indicators, darshan timings, Sthala Purana & 360° VR tours.",
            icon: "temple",
            color: "from-purple-500/20 to-purple-600/20",
            badge: "Smart Darshan",
            details: "Discover over 500+ sacred shrines across Bharat. View real-time crowd levels, book VIP darshan, and explore 3D sanctum tours.",
            action: "temples"
        },
        {
            id: 7,
            title: "Satvik-Trace",
            description: "Supply Chain Trust. QR-code verified lab reports and purity tracking for Prasad and Puja essentials.",
            icon: "shield-check",
            color: "from-cyan-500/20 to-cyan-600/20",
            badge: "Purity Engine",
            details: "Scan QR codes on sacred offerings to view origin credentials, lab purity testing reports, and fair-trade artisan compensation records.",
            action: "satvikTrace"
        },
        {
            id: 8,
            title: t.ecoInnovationPortal || "Eco-Innovation Portal",
            description: (t.ecoPoojaGadiTitle || "Eco-Pooja Gadi") + " & " + (t.ecoFloralExchange || "Floral Waste Upcycling"),
            icon: "leaf",
            color: "from-green-500/20 to-green-600/20",
            badge: "Green Dharma",
            details: t.ecoPoojaGadiDesc || "Convert temple floral waste into sacred organic incense and sustainable yagna bricks, safeguarding Mother Earth.",
            action: "ecoInnovation"
        },
        {
            id: 9,
            title: "Dharma Uddhar",
            description: "Temple Revival. Adopt-a-Brick micro-donations to restore forgotten and dilapidated ancient temples.",
            icon: "heart-hand",
            color: "from-red-500/20 to-red-600/20",
            badge: "Heritage Revival",
            details: "Fund specific temple restoration milestones with 100% transparent blockchain-style ledgers and real-time video progress reports.",
            action: "restorationSanctuary"
        }
    ];

    const adminPillars: Pillar[] = [
        {
            id: 101,
            title: "Central Dashboard",
            description: "Real-time analytics, daily bookings, and revenue overview across all temple partners.",
            icon: "layout-dashboard",
            color: "from-stone-600/20 to-stone-700/20",
            span: "md:col-span-2 md:row-span-2",
            badge: "Admin Core",
            details: "Monitor daily footfall, live booking statistics, and overall platform health in one central hub.",
            action: "adminDashboard"
        },
        {
            id: 102,
            title: "Booking Manager",
            description: "Approve and schedule Poojas, Darshan, and Yatra requests.",
            icon: "calendar-check",
            color: "from-amber-500/20 to-amber-600/20",
            badge: "Operations",
            details: "Review incoming booking requests, assign timeslots, and manage daily temple schedules.",
            action: "adminDashboard"
        },
        {
            id: 103,
            title: "Pandit Roster",
            description: "Manage priest availability, specializations, and assignments.",
            icon: "users",
            color: "from-blue-500/20 to-blue-600/20",
            badge: "Priest Network",
            details: "Onboard new priests, verify credentials, and allocate them to specific Poojas or user requests.",
            action: "adminDashboard"
        },
        {
            id: 104,
            title: "Donation Tracking",
            description: "Transparent ledger of Annadanam, Temple Maintenance, and General funds.",
            icon: "indian-rupee",
            color: "from-emerald-500/20 to-emerald-600/20",
            span: "md:col-span-2",
            badge: "Ledger",
            details: "Track micro-donations (Dharma Uddhar) and generate automated tax exemption receipts for devotees.",
            action: "adminDashboard"
        },
        {
            id: 105,
            title: "Inventory & Satvik-Trace",
            description: "Stock management for Prasad, Samagri, and lab report uploads.",
            icon: "package",
            color: "from-cyan-500/20 to-cyan-600/20",
            badge: "Supply Chain",
            details: "Update inventory levels for 'Dharma Mart', and upload purity certificates for raw materials.",
            action: "adminDashboard"
        },
        {
            id: 106,
            title: "Live Stream Studio",
            description: "Broadcast Aarti, Poojas, and discourses directly to devotees.",
            icon: "video",
            color: "from-rose-500/20 to-rose-600/20",
            badge: "Broadcasting",
            details: "Control live camera feeds, manage broadcast schedules, and interact with remote devotees.",
            action: "adminDashboard"
        },
        {
            id: 107,
            title: "User Access Control",
            description: "Manage roles, permissions, and resolve devotee tickets.",
            icon: "shield",
            color: "from-purple-500/20 to-purple-600/20",
            badge: "Security",
            details: "Assign roles (Devotee, Pandit, Admin), handle support requests, and monitor platform security.",
            action: "adminDashboard"
        },
        {
            id: 108,
            title: "Eco-Initiatives",
            description: "Track floral waste exchange limits and Yagna brick stock.",
            icon: "leaf",
            color: "from-green-500/20 to-green-600/20",
            badge: "Eco-Metrics",
            details: "Monitor the 'Eco Innovation Hub' operations, verify floral waste deposits, and update reward points.",
            action: "adminDashboard"
        },
        {
            id: 109,
            title: "Temple Profile Settings",
            description: "Update timings, deity info, and public announcements.",
            icon: "settings",
            color: "from-orange-500/20 to-orange-600/20",
            badge: "Temple Config",
            details: "Edit the public-facing 'Divya Darshan' temple page, update opening hours, and post daily updates.",
            action: "adminDashboard"
        }
    ];

    const pillars = isAdmin ? adminPillars : devoteePillars;

    const handlePillarClick = (pillar: Pillar) => {
        if (isAdmin && pillar.action === 'adminDashboard') {
            window.location.hash = '/dashboard';
            return;
        }

        switch (pillar.action) {
            case 'knowledge':
                window.location.hash = '/knowledge';
                break;
            case 'chakraSanctuary':
                window.location.hash = '/chakraSanctuary';
                break;
            case 'poojas':
                window.location.hash = '/poojas';
                break;
            case 'mart':
                window.location.hash = '/mart';
                break;
            case 'aiShopper':
                openModal('aiShopper');
                break;
            case 'temples':
                window.location.hash = '/temples';
                break;
            case 'divyaMarga':
                window.location.hash = '/divyaMarga';
                break;
            case 'liveDarshan':
                openModal('liveDarshan');
                break;
            case 'satvikTrace':
                openModal('satvikTrace');
                break;
            case 'ecoInnovation':
                openModal('ecoInnovation');
                break;
            case 'restorationSanctuary':
                window.location.hash = '/restorationSanctuary';
                break;
            case 'uploadTemple':
                openModal('uploadTemple');
                break;
            default:
                openModal('aiGuruChat', { pillar });
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 auto-rows-fr">
            {pillars.map((pillar, index) => {
                const isCorePillar = pillar.badge?.includes('Core Pillar');
                const coreAccent = pillar.id === 6 ? '#FF6B35' : pillar.id === 4 ? '#00C853' : pillar.id === 1 ? '#7C4DFF' : undefined;

                return (
                <motion.div
                    key={pillar.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.06 }}
                    onClick={() => handlePillarClick(pillar)}
                    className={`group relative overflow-hidden rounded-3xl border border-[#E8DFC9] bg-white/95 p-6 md:p-8 flex flex-col justify-between transition-all duration-500 cursor-pointer shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:shadow-[0_16px_40px_rgba(140,109,53,0.15)] min-h-[260px] ${pillar.span || ''} ${
                        isCorePillar
                            ? 'hover:border-[#D4AF37]'
                            : 'hover:border-amber-400/60'
                    }`}
                    style={isCorePillar && coreAccent ? {
                        boxShadow: `0 8px 30px rgba(140,109,53,0.08)`,
                    } : undefined}
                    onMouseEnter={(e) => {
                        if (isCorePillar && coreAccent) {
                            (e.currentTarget as HTMLElement).style.borderColor = `${coreAccent}80`;
                            (e.currentTarget as HTMLElement).style.boxShadow = `0 12px 35px ${coreAccent}20, 0 8px 30px rgba(140,109,53,0.08)`;
                        }
                    }}
                    onMouseLeave={(e) => {
                        if (isCorePillar && coreAccent) {
                            (e.currentTarget as HTMLElement).style.borderColor = '#E8DFC9';
                            (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 30px rgba(140,109,53,0.08)';
                        }
                    }}
                >
                    {/* Background subtle gradient on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${pillar.color} ${isCorePillar ? 'opacity-15 group-hover:opacity-30' : 'opacity-0 group-hover:opacity-15'} transition-opacity duration-500 pointer-events-none`} />

                    <div className="relative z-10 flex-grow">
                        <div className="flex items-center justify-between mb-4">
                            <div
                                className="p-3 border rounded-2xl w-fit group-hover:scale-110 transition-all duration-500 shadow-sm"
                                style={isCorePillar && coreAccent ? {
                                    background: `${coreAccent}12`,
                                    borderColor: `${coreAccent}35`,
                                } : {
                                    background: '#FAF5ED',
                                    borderColor: '#E8DFC9',
                                }}
                            >
                                <Icon
                                    name={pillar.icon as any}
                                    className="w-8 h-8 transition-colors"
                                    style={isCorePillar && coreAccent ? { color: coreAccent } : { color: '#8C6D35' }}
                                />
                            </div>
                            {pillar.badge && (
                                <span
                                    className="text-[10px] font-bold font-serif tracking-wider uppercase px-2.5 py-1 rounded-full border transition-all"
                                    style={isCorePillar && coreAccent ? {
                                        background: `${coreAccent}15`,
                                        borderColor: `${coreAccent}35`,
                                        color: coreAccent,
                                    } : {
                                        background: '#FAF5ED',
                                        borderColor: '#E8DFC9',
                                        color: '#795548',
                                    }}
                                >
                                    {pillar.badge}
                                </span>
                            )}
                        </div>
                        <h3
                            className="text-2xl font-cormorant font-bold text-[#3B0F0F] mb-2 group-hover:text-[#6B1717] transition-colors"
                        >
                            {pillar.title}
                        </h3>
                        <p className="text-[#6D4C41] text-sm leading-relaxed mb-4 font-light">
                            {pillar.description}
                        </p>
                    </div>

                    <div
                        className="relative z-10 mt-auto pt-4 flex items-center justify-between text-xs font-serif font-bold tracking-widest uppercase border-t border-[#E8DFC9]/70"
                        style={isCorePillar && coreAccent ? { color: coreAccent } : { color: '#8C6D35' }}
                    >
                        <span className="flex items-center gap-1.5">
                            {isAdmin ? "Manage Module" : (isCorePillar ? "Enter Pillar" : "Explore Pillar")}
                            <Icon name="chevron-right" className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                        </span>
                        <span className="text-[11px] text-[#8D6E63] font-serif font-semibold normal-case opacity-0 group-hover:opacity-100 transition-opacity">
                            Direct Access &rarr;
                        </span>
                    </div>
                </motion.div>
                );
            })}
        </div>
    );
};
