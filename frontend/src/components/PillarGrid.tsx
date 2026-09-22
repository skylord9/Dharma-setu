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
    const devoteePillars: Pillar[] = [
        {
            id: 1,
            title: "Dharma Gurukul",
            description: t.dharmaGurukulDesc || "10,000+ Sacred Texts: Vedas, Upanishads, Puranas with verified translations & AI Shloka Explainer.",
            icon: "book-open",
            color: "from-amber-500/20 to-amber-600/20",
            span: "md:col-span-2 md:row-span-2",
            badge: "Sacred Knowledge",
            details: "Explore ancient scriptures, decode Sanskrit shlokas in real-time, and study the living philosophy of Sanatana Dharma with AI Guru insights.",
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
            id: 4,
            title: "Dharma Mart",
            description: "Sacred Commerce. Authenticated puja samagri, brass idols, and lab-tested organic essentials delivered.",
            icon: "shopping-bag",
            color: "from-emerald-500/20 to-emerald-600/20",
            span: "md:col-span-2",
            badge: "Pure Samagri",
            details: "Temple-tested ritual items sourced directly from rural heritage artisans, ensuring 100% authenticity and Satvik purity.",
            action: "mart"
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
            id: 6,
            title: "Divya Marga",
            description: "Remote Pooja & Sankalpa at rural shrines with geotagged video proof, Daily Sadhana & prasad delivery.",
            icon: "video",
            color: "from-yellow-500/20 to-yellow-600/20",
            badge: "Remote Seva",
            details: "Participate in Vedic rituals performed in your name and Gotra at ancient rural temples. Receive blessed prasad and verifiable proof.",
            action: "divyaMarga"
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
            {pillars.map((pillar, index) => (
                <motion.div
                    key={pillar.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.06 }}
                    onClick={() => handlePillarClick(pillar)}
                    className={`group relative overflow-hidden rounded-[2rem] border border-white/[0.08] neo-glass p-6 md:p-8 flex flex-col justify-between hover:border-amber-500/50 hover:shadow-[0_0_30px_rgba(245,158,11,0.15)] transition-all duration-500 cursor-pointer shadow-lg min-h-[260px] ${pillar.span || ''}`}
                >
                    {/* Background subtle gradient on hover */}
                    <div className={`absolute inset-0 bg-gradient-to-br ${pillar.color} opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none`} />

                    <div className="relative z-10 flex-grow">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-white/[0.04] border border-white/[0.08] rounded-2xl w-fit group-hover:scale-110 group-hover:bg-primary/20 group-hover:border-primary/40 transition-all duration-500 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
                                <Icon name={pillar.icon as any} className="w-8 h-8 text-primary group-hover:text-amber-300 transition-colors" />
                            </div>
                            {pillar.badge && (
                                <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/[0.04] text-stone-300 border border-white/[0.08] group-hover:bg-primary/20 group-hover:text-amber-300 group-hover:border-primary/40 transition-all">
                                    {pillar.badge}
                                </span>
                            )}
                        </div>
                        <h3 className="text-xl font-serif font-bold text-white mb-2 group-hover:text-primary transition-colors" style={{ fontFamily: "'Orbitron', 'Inter', sans-serif" }}>
                            {pillar.title}
                        </h3>
                        <p className="text-stone-400 text-sm leading-relaxed mb-4">
                            {pillar.description}
                        </p>
                    </div>

                    <div className="relative z-10 mt-auto pt-4 flex items-center justify-between text-xs font-bold tracking-widest uppercase text-primary border-t border-white/[0.06]">
                        <span className="flex items-center gap-1.5">
                            {isAdmin ? "Manage Module" : "Explore Pillar"}
                            <Icon name="chevron-right" className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform duration-300" />
                        </span>
                        <span className="text-[10px] text-stone-500 font-normal normal-case opacity-0 group-hover:opacity-100 transition-opacity font-mono">
                            Direct Access &rarr;
                        </span>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};
