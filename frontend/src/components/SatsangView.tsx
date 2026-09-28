import React, { useState, useEffect, useMemo } from 'react';
import { I18nContent, ChatRoom as ChatRoomType } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { CardAnimator } from './CardAnimator';

const CATEGORY_ICONS: Record<string, string> = {
    All: 'om',
    General: 'users-group',
    Practice: 'meditate',
    Devotion: 'speaker',
    Knowledge: 'book-open',
    Seva: 'heart-hand',
    Action: 'temple',
    Local: 'map-pin',
    Youth: 'users',
    Family: 'heart',
};

const TYPE_COLORS: Record<string, { bg: string; text: string; border: string; glow: string }> = {
    public: { bg: 'bg-emerald-50 text-emerald-800', text: 'text-emerald-800', border: 'border-emerald-200', glow: 'shadow-sm' },
    academic: { bg: 'bg-indigo-50 text-indigo-800', text: 'text-indigo-800', border: 'border-indigo-200', glow: 'shadow-sm' },
    restricted: { bg: 'bg-amber-50 text-amber-800', text: 'text-amber-800', border: 'border-amber-200', glow: 'shadow-sm' },
    local: { bg: 'bg-orange-50 text-orange-800', text: 'text-orange-800', border: 'border-orange-200', glow: 'shadow-sm' },
    volunteer: { bg: 'bg-rose-50 text-rose-800', text: 'text-rose-800', border: 'border-rose-200', glow: 'shadow-sm' },
    action: { bg: 'bg-red-50 text-red-800', text: 'text-red-800', border: 'border-red-200', glow: 'shadow-sm' },
};

const SatsangCard = ({ room, t, index }: { room: ChatRoomType; t: I18nContent; index: number }) => {
    const navigateTo = (path: string) => { window.location.hash = path; };
    const roomName = t[room.name as keyof I18nContent] || room.name;
    const roomDesc = t[room.description as keyof I18nContent] || room.description;
    const typeStyle = (room.type && TYPE_COLORS[room.type]) || TYPE_COLORS.public;

    return (
        <CardAnimator>
            <div
                className="group relative bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] hover:border-[#D4AF37]/60 transition-all duration-500 flex flex-col h-full overflow-hidden hover:-translate-y-1 shadow-sm hover:shadow-md"
                style={{ animationDelay: `${index * 80}ms` }}
            >
                {/* Top accent line */}
                <div className="absolute top-0 left-4 right-4 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10 p-6 flex flex-col h-full">
                    {/* Header: Icon + Type Badge */}
                    <div className="flex items-start justify-between mb-4">
                        <div className="relative">
                            <div className="relative w-12 h-12 bg-[#FAF5ED] rounded-xl border border-[#E8DFC9] group-hover:border-[#D4AF37] flex items-center justify-center transition-all duration-300">
                                <Icon name={room.icon} className="w-6 h-6 text-[#6B1717] transition-colors duration-300" />
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            {room.isLocal && (
                                <span className={`${typeStyle.bg} text-[10px] font-bold px-2.5 py-1 rounded-full border ${typeStyle.border} flex items-center gap-1`}>
                                    <Icon name="map-pin" className="w-2.5 h-2.5" /> Local
                                </span>
                            )}
                            <span className={`${typeStyle.bg} text-[10px] font-bold px-2.5 py-1 rounded-full border ${typeStyle.border} capitalize`}>
                                {room.type}
                            </span>
                        </div>
                    </div>

                    {/* Room Title */}
                    <h2 className="text-lg font-serif font-bold text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors duration-300 mb-1.5 leading-tight">{roomName}</h2>

                    {/* Stats row */}
                    <div className="flex items-center gap-4 mb-3 text-xs text-[#7A5B43] font-medium">
                        {(room.onlineCount ?? 0) > 0 && (
                            <span className="flex items-center gap-1.5">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                <span className="text-emerald-700 font-semibold">{room.onlineCount} online</span>
                            </span>
                        )}
                        {(room.messageCount ?? 0) > 0 && (
                            <span className="flex items-center gap-1.5">
                                <Icon name="chat" className="w-3.5 h-3.5" />
                                {room.messageCount} messages
                            </span>
                        )}
                        <span className="flex items-center gap-1.5 text-[#8C6D53]">
                            <Icon name="clock" className="w-3.5 h-3.5" />
                            {room.lastActive || 'New'}
                        </span>
                    </div>

                    {/* Description */}
                    <p className="text-[#5C3A21] flex-grow mb-4 text-sm leading-relaxed line-clamp-2">{roomDesc}</p>

                    {/* Tags */}
                    {room.tags && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                            {room.tags.map(tag => (
                                <span key={tag} className="text-[10px] uppercase tracking-wider font-semibold bg-[#FAF5ED] text-[#7A5B43] px-2 py-0.5 rounded-md border border-[#E8DFC9] group-hover:border-[#D4AF37]/40 transition-colors duration-300">#{tag}</span>
                            ))}
                        </div>
                    )}

                    {/* Join Button */}
                    <button
                        onClick={() => navigateTo(`/satsang/${room.id}`)}
                        className="mt-auto w-full py-2.5 rounded-full font-serif font-semibold tracking-wide text-xs bg-[#6B1717] hover:bg-[#851D1D] text-white shadow-sm hover:shadow transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <Icon name="users" className="w-4 h-4" />
                        Join Circle
                    </button>
                </div>
            </div>
        </CardAnimator>
    );
};

/* Trending topics ticker */
const TrendingTicker = () => {
    const topics = ['#BhagavadGita', '#MorningMantra', '#TempleRestoration', '#VedicAstrology', '#AyurvedicDiet', '#SpiritualParenting', '#KirtanNight', '#YatraDiaries', '#SanskritLearning', '#DharmaYouth'];
    return (
        <div className="overflow-hidden py-3 border-y border-[#E8DFC9] bg-[#FFFDF9]/60 mb-8">
            <div className="flex animate-marquee whitespace-nowrap gap-8">
                {[...topics, ...topics].map((topic, i) => (
                    <span key={i} className="text-xs font-serif text-[#7A5B43] tracking-wide flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                        {topic}
                    </span>
                ))}
            </div>
        </div>
    );
};

/* Stats bar */
const CommunityStats = ({ roomCount, totalMessages }: { roomCount: number; totalMessages: number }) => (
    <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-10">
        {[
            { value: roomCount.toString(), label: 'Active Circles', icon: 'users-group' },
            { value: totalMessages.toLocaleString(), label: 'Messages', icon: 'chat' },
            { value: '24/7', label: 'Always Open', icon: 'flame' },
        ].map((stat) => (
            <div key={stat.label} className="text-center p-4 bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] shadow-sm">
                <Icon name={stat.icon as any} className="w-5 h-5 text-[#6B1717] mx-auto mb-2" />
                <p className="text-xl font-bold font-serif text-[#3B0F0F]">{stat.value}</p>
                <p className="text-[10px] uppercase font-serif tracking-widest text-[#7A5B43] mt-1">{stat.label}</p>
            </div>
        ))}
    </div>
);

export const SatsangView = ({ t }: { t: I18nContent }) => {
    const [rooms, setRooms] = useState<ChatRoomType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState<string>('All');
    const { addToast } = useToast();

    useEffect(() => {
        setIsLoading(true);
        api.getChatRooms()
            .then(setRooms)
            .catch(() => addToast("Could not load community circles.", 'error'))
            .finally(() => setIsLoading(false));
    }, [addToast]);

    const categories = ['All', ...Array.from(new Set(rooms.map(r => r.category).filter(Boolean)))];
    const totalMessages = rooms.reduce((sum, r) => sum + (r.messageCount || 0), 0);

    const filteredRooms = useMemo(() => {
        return rooms.filter(room => {
            const matchesCategory = activeCategory === 'All' || room.category === activeCategory;
            const roomName = t[room.name as keyof I18nContent] || room.name;
            const matchesSearch = roomName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (room.tags && room.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
            return matchesCategory && matchesSearch;
        });
    }, [rooms, activeCategory, searchQuery, t]);

    return (
        <div className="min-h-0 bg-[#FAF5ED] text-[#3B0F0F] pb-10 animate-fade-in relative overflow-hidden">
            {/* Subtle sacred ambient warmth */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.12)_0%,_transparent_70%)]" />
            </div>

            {/* Hero Header */}
            <header className="relative pt-12 pb-10 px-4 overflow-hidden">
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    {/* Floating icon */}
                    <div className="relative inline-block mb-6">
                        <div className="relative w-16 h-16 bg-[#FFFDF9] rounded-full flex items-center justify-center border border-[#D4AF37]/40 shadow-md">
                            <Icon name="users-group" className="w-8 h-8 text-[#6B1717]" />
                        </div>
                    </div>

                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] mb-4 shadow-sm">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[11px] font-serif tracking-wider text-[#7A5B43] uppercase">{rooms.length} circles active now</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#3B0F0F] tracking-tight mb-4 leading-[1.1]">
                        <span className="block">{t.satsangTitle}</span>
                        <span className="block text-xl sm:text-2xl mt-2 text-[#6B1717] font-serif font-normal">Where Seekers Unite</span>
                    </h1>

                    <p className="text-sm sm:text-base max-w-2xl mx-auto text-[#5C3A21] font-serif leading-relaxed mb-8">{t.satsangDesc}</p>

                    {/* Stats */}
                    <CommunityStats roomCount={rooms.length} totalMessages={totalMessages} />
                </div>
            </header>

            {/* Trending Ticker */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
                <TrendingTicker />
            </div>

            {/* Filters and Search */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 relative z-20">
                <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">
                    {/* Category Pills */}
                    <div className="flex overflow-x-auto hide-scrollbar gap-2 w-full lg:w-auto pb-2">
                        {categories.map(cat => {
                            const iconName = CATEGORY_ICONS[cat || 'All'] || 'om';
                            const isActive = activeCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat || 'All')}
                                    className={`px-4 py-2 rounded-full text-xs font-serif font-semibold whitespace-nowrap transition-all duration-300 flex items-center gap-2 border cursor-pointer ${
                                        isActive
                                            ? 'bg-[#6B1717] text-white border-[#6B1717] shadow-sm'
                                            : 'bg-[#FFFDF9] text-[#5C3A21] border-[#E8DFC9] hover:border-[#D4AF37]/60'
                                    }`}
                                >
                                    <Icon name={iconName as any} className="w-3.5 h-3.5" />
                                    {cat}
                                </button>
                            );
                        })}
                    </div>

                    {/* Search */}
                    <div className="relative w-full lg:w-80 flex-shrink-0">
                        <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C6D53]" />
                        <input
                            type="text"
                            placeholder="Search circles, tags..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 bg-[#FFFDF9] border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none transition-all text-[#3B0F0F] placeholder:text-[#9E8E7A] text-sm shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative">
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] animate-pulse h-72" />
                        ))}
                    </div>
                ) : filteredRooms.length === 0 ? (
                    <div className="text-center py-20 bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] p-8 max-w-md mx-auto">
                        <div className="w-16 h-16 bg-[#FAF5ED] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E8DFC9]">
                            <Icon name="search" className="w-8 h-8 text-[#8C6D53]" />
                        </div>
                        <h3 className="text-lg font-serif font-bold text-[#3B0F0F] mb-1">No circles found</h3>
                        <p className="text-[#5C3A21] text-xs">Try a different search term or category filter.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filteredRooms.map((room, i) => (
                            <div key={room.id} className="animate-stagger-in" style={{ animationDelay: `${i * 80}ms` }}>
                                <SatsangCard room={room} t={t} index={i} />
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Create Circle CTA */}
            <div className="mt-14 max-w-3xl mx-auto px-4 relative z-10">
                <div className="relative overflow-hidden bg-[#FFFDF9] p-8 rounded-2xl border border-[#E8DFC9] shadow-sm text-center">
                    <div className="relative z-10">
                        <div className="w-12 h-12 bg-[#FAF5ED] rounded-full flex items-center justify-center mx-auto mb-3 border border-[#E8DFC9]">
                            <Icon name="users-group" className="w-6 h-6 text-[#6B1717]" />
                        </div>
                        <h3 className="font-serif text-2xl font-bold text-[#3B0F0F] mb-2">Start Your Own Circle</h3>
                        <p className="text-[#5C3A21] text-xs sm:text-sm max-w-md mx-auto mb-5 font-serif leading-relaxed">Gather like-minded seekers around a shared spiritual interest. Create a local, practice, or study circle.</p>
                        <button className="px-7 py-2.5 bg-[#6B1717] hover:bg-[#851D1D] text-white rounded-full font-serif font-semibold text-xs tracking-wider shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer">
                            Coming Soon
                        </button>
                    </div>
                </div>
            </div>

            {/* Guidelines */}
            <aside className="mt-10 max-w-3xl mx-auto px-4 relative z-10 pb-8">
                <div className="bg-[#FFFDF9] p-6 rounded-2xl border border-[#E8DFC9] shadow-sm flex items-start gap-4">
                    <div className="flex-shrink-0 w-10 h-10 bg-[#FAF5ED] rounded-xl flex items-center justify-center border border-[#E8DFC9]">
                        <Icon name="shield-check" className="w-5 h-5 text-[#6B1717]" />
                    </div>
                    <div>
                        <h3 className="font-serif text-base font-bold text-[#3B0F0F] mb-1">{t.satsangCommunityGuidelines}</h3>
                        <p className="text-xs text-[#5C3A21] leading-relaxed font-serif">{t.satsangGuidelinesContent}</p>
                    </div>
                </div>
            </aside>
        </div>
    );
};
