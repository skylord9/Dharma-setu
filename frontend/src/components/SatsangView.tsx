import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { I18nContent, ChatRoom as ChatRoomType, Post, User } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { Icon } from './Icon';
import { CardAnimator } from './CardAnimator';
import { PostCard } from './PostCard';
import { templeAudio } from '../utils/templeAudio';

const SANSKRIT_CATEGORY_NAMES: Record<string, string> = {
    General: '॥ धर्म सभा ॥',
    Practice: '॥ साधना पीठ ॥',
    Devotion: '॥ भक्ति संगम ॥',
    Knowledge: '॥ ज्ञान मण्डल ॥',
    Seva: '॥ गो सेवा & परोपकार ॥',
    Action: '॥ मन्दिर रक्षण ॥',
    Local: '॥ क्षेत्रीय मन्दिर ॥',
    Youth: '॥ युवा धर्म ॥',
    Family: '॥ गृहस्थ धर्म ॥',
};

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
    public: { bg: 'bg-emerald-50 text-emerald-800', text: 'text-emerald-800', border: 'border-emerald-200', glow: 'shadow-xs' },
    academic: { bg: 'bg-indigo-50 text-indigo-800', text: 'text-indigo-800', border: 'border-indigo-200', glow: 'shadow-xs' },
    restricted: { bg: 'bg-amber-50 text-amber-800', text: 'text-amber-800', border: 'border-amber-200', glow: 'shadow-xs' },
    local: { bg: 'bg-orange-50 text-orange-800', text: 'text-orange-800', border: 'border-orange-200', glow: 'shadow-xs' },
    volunteer: { bg: 'bg-rose-50 text-rose-800', text: 'text-rose-800', border: 'border-rose-200', glow: 'shadow-xs' },
    action: { bg: 'bg-red-50 text-red-800', text: 'text-red-800', border: 'border-red-200', glow: 'shadow-xs' },
};

const STORIES = [
    { id: 1, name: 'Kashi Aarti', tag: 'Kashi', icon: 'flame', color: 'from-amber-500 to-orange-600' },
    { id: 2, name: 'Kedarnath', tag: 'Kedarnath', icon: 'om', color: 'from-blue-600 to-indigo-700' },
    { id: 3, name: 'Puri Dham', tag: 'Puri', icon: 'chakra', color: 'from-rose-500 to-pink-600' },
    { id: 4, name: 'Madurai Devi', tag: 'MeenakshiAmman', icon: 'flower', color: 'from-emerald-500 to-teal-700' },
    { id: 5, name: 'Tirupati Balaji', tag: 'Balaji', icon: 'temple', color: 'from-yellow-500 to-amber-700' },
    { id: 6, name: 'Ayodhya Dham', tag: 'Ayodhya', icon: 'diya', color: 'from-red-500 to-amber-600' },
];

/* Individual Room Card */
const SatsangCard = ({ room, t, index }: { room: ChatRoomType; t: I18nContent; index: number }) => {
    const navigateTo = (path: string) => { window.location.hash = path; };
    const roomName = t[room.name as keyof I18nContent] || room.name;
    const roomDesc = t[room.description as keyof I18nContent] || room.description;
    const typeStyle = (room.type && TYPE_COLORS[room.type]) || TYPE_COLORS.public;

    return (
        <CardAnimator>
            <div
                className="group relative bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] hover:border-[#D4AF37]/60 transition-all duration-500 flex flex-col h-full overflow-hidden hover:-translate-y-1 shadow-sm hover:shadow-md"
                style={{ animationDelay: `${index * 60}ms` }}
            >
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
                    <h3 className="text-lg font-serif font-bold text-[#3B0F0F] group-hover:text-[#6B1717] transition-colors duration-300 mb-1.5 leading-tight">
                        {roomName}
                    </h3>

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
                    <p className="text-[#5C3A21] flex-grow mb-4 text-sm leading-relaxed line-clamp-2">
                        {roomDesc}
                    </p>

                    {/* Tags */}
                    {room.tags && (
                        <div className="flex flex-wrap gap-1.5 mb-5">
                            {room.tags.map(tag => (
                                <span
                                    key={tag}
                                    className="text-[10px] uppercase tracking-wider font-semibold bg-[#FAF5ED] text-[#7A5B43] px-2 py-0.5 rounded-md border border-[#E8DFC9] group-hover:border-[#D4AF37]/40 transition-colors duration-300"
                                >
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Join Button */}
                    <button
                        onClick={() => {
                            templeAudio.playTempleBell();
                            navigateTo(`/satsang/${room.id}`);
                        }}
                        className="mt-auto w-full py-2.5 rounded-full font-serif font-semibold tracking-wide text-xs bg-[#6B1717] hover:bg-[#851D1D] text-white shadow-xs hover:shadow transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <span className="text-amber-300 font-bold">ॐ</span>
                        <span>प्रवेशम् कुरु (Enter Sanctum)</span>
                    </button>
                </div>
            </div>
        </CardAnimator>
    );
};

/* Modal: Create Sacred Circle */
interface CreateCircleModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: (newRoom: ChatRoomType) => void;
}

const LoadFailure = ({ message, retry }: { message: string; retry: () => void }) => (
    <div role="alert" className="mx-auto max-w-md rounded-2xl border border-[#E8DFC9] bg-[#FFFDF9] p-6 text-center">
        <p className="mb-3 text-sm text-[#3B0F0F]">{message}</p>
        <button type="button" onClick={retry} className="min-h-11 rounded-full bg-[#6B1717] px-5 text-sm font-semibold text-white">Try again</button>
    </div>
);

const CreateCircleModal = ({ isOpen, onClose, onCreated }: CreateCircleModalProps) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Devotion');
    const [icon, setIcon] = useState('users-group');
    const [tagsInput, setTagsInput] = useState('');
    const [type, setType] = useState<'public' | 'private'>('public');
    const [isLoading, setIsLoading] = useState(false);

    const { currentUser } = useAuth();
    const { addToast } = useToast();

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (name.trim().length < 3) {
            addToast('Circle name must be at least 3 characters.', 'error');
            return;
        }

        if (description.trim().length < 10) {
            addToast('Please describe the spiritual purpose of this circle (min 10 characters).', 'error');
            return;
        }

        if (!currentUser?.token) {
            addToast('Please sign in to create a sacred circle.', 'error');
            return;
        }

        const tags = tagsInput
            .split(/[,#\s]+/)
            .map(t => t.trim().replace(/^#/, ''))
            .filter(t => t.length > 0);

        setIsLoading(true);
        try {
            const created = await api.createChatRoom({
                name: name.trim(),
                description: description.trim(),
                category,
                icon,
                tags: tags.length > 0 ? tags : [category],
                type
            }, currentUser.token);

            addToast('Sacred circle created successfully! Devotees may now join.', 'success');
            onCreated(created);
            onClose();
        } catch (error) {
            addToast(error instanceof Error ? error.message : 'Failed to create circle. Ensure name and purpose maintain dharmic etiquette.', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-2xs z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] shadow-2xl w-full max-w-lg p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto text-[#3B0F0F]"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between pb-4 border-b border-[#E8DFC9] mb-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[#6B1717]/10 flex items-center justify-center border border-[#6B1717]/20">
                            <Icon name="users-group" className="w-5 h-5 text-[#6B1717]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-serif font-bold text-[#3B0F0F] leading-tight">Start Sacred Circle</h2>
                            <p className="text-xs text-[#7A5B43]">Gather devotees around shared worship, study, or seva</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-[#FAF5ED] hover:bg-[#F0E6D2] border border-[#E8DFC9] flex items-center justify-center text-[#7A5B43] transition-colors cursor-pointer"
                    >
                        <Icon name="x" className="w-4 h-4" />
                    </button>
                </header>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                            Circle Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Kashi Vishwanath Bhakti Mandal"
                            className="w-full px-4 py-2.5 bg-white border border-[#E8DFC9] rounded-xl text-sm text-[#3B0F0F] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                                Category
                            </label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-[#E8DFC9] rounded-xl text-xs text-[#3B0F0F] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none cursor-pointer"
                            >
                                <option value="General">General Dharma</option>
                                <option value="Devotion">Devotion & Bhakti</option>
                                <option value="Practice">Sadhana & Meditation</option>
                                <option value="Knowledge">Scriptures & Vedanta</option>
                                <option value="Seva">Gau Seva & Charity</option>
                                <option value="Youth">Youth Dharma</option>
                                <option value="Local">Local Mandir Community</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                                Emblem Icon
                            </label>
                            <select
                                value={icon}
                                onChange={(e) => setIcon(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-[#E8DFC9] rounded-xl text-xs text-[#3B0F0F] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none cursor-pointer"
                            >
                                <option value="om">ॐ Sacred Om</option>
                                <option value="users-group">👥 Devotee Group</option>
                                <option value="meditate">🧘 Meditate / Yoga</option>
                                <option value="temple">🛕 Mandir / Temple</option>
                                <option value="book-open">📖 Scripture / Granth</option>
                                <option value="heart-hand">🤲 Seva / Compassion</option>
                                <option value="flame">🔥 Aarti / Yagna</option>
                                <option value="flower">🪷 Lotus Flower</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                            Spiritual Purpose & Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the topics discussed, daily chants, or activities of this sacred circle..."
                            rows={3}
                            className="w-full p-3 bg-white border border-[#E8DFC9] rounded-xl text-xs text-[#3B0F0F] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none leading-relaxed"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-serif font-semibold text-[#7A5B43] mb-1.5 uppercase tracking-wider">
                            Tags (comma separated)
                        </label>
                        <input
                            type="text"
                            value={tagsInput}
                            onChange={(e) => setTagsInput(e.target.value)}
                            placeholder="Kashi, Shiva, Stotra, DailyChant"
                            className="w-full px-3.5 py-2 bg-white border border-[#E8DFC9] rounded-xl text-xs text-[#3B0F0F] focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none"
                        />
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E8DFC9]">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-full text-xs font-serif font-semibold text-[#7A5B43] hover:bg-[#FAF5ED] border border-[#E8DFC9] transition-all cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-6 py-2.5 rounded-full text-xs font-serif font-bold text-white bg-[#6B1717] hover:bg-[#851D1D] shadow-md hover:shadow-lg disabled:opacity-40 transition-all cursor-pointer"
                        >
                            {isLoading ? 'Creating Circle...' : 'Create Sacred Circle'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const SatsangView = ({ t }: { t: I18nContent }) => {
    const [activeTab, setActiveTab] = useState<'circles' | 'feed' | 'charcha'>('circles');
    const [rooms, setRooms] = useState<ChatRoomType[]>([]);
    const [posts, setPosts] = useState<Post[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isPostsLoading, setIsPostsLoading] = useState(true);
    const [roomsFailed, setRoomsFailed] = useState(false);
    const [postsFailed, setPostsFailed] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [feedCategory, setFeedCategory] = useState<'all' | 'darshan' | 'reels' | 'question' | 'bhakti'>('all');
    const [isCreateCircleOpen, setIsCreateCircleOpen] = useState(false);
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [isDiyaLit, setIsDiyaLit] = useState(false);

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();

    const fetchRooms = useCallback(async () => {
        setIsLoading(true);
        setRoomsFailed(false);
        try {
            const data = await api.getChatRooms();
            setRooms(data);
        } catch {
            setRoomsFailed(true);
        } finally {
            setIsLoading(false);
        }
    }, []);

    const fetchPosts = useCallback(async () => {
        setIsPostsLoading(true);
        setPostsFailed(false);
        try {
            const data = await api.getPosts();
            setPosts(data);
        } catch {
            setPostsFailed(true);
        } finally {
            setIsPostsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRooms();
        fetchPosts();
    }, [fetchRooms, fetchPosts]);

    const categories = useMemo(() => {
        const cats = new Set<string>();
        cats.add('All');
        rooms.forEach(r => { if (r.category) cats.add(r.category); });
        return Array.from(cats);
    }, [rooms]);

    const filteredRooms = useMemo(() => {
        return rooms.filter(room => {
            const matchesCat = activeCategory === 'All' || room.category === activeCategory;
            const matchesSearch = !searchQuery ||
                room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                room.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (room.tags && room.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())));
            return matchesCat && matchesSearch;
        });
    }, [rooms, activeCategory, searchQuery]);

    const filteredPosts = useMemo(() => {
        let list = posts;
        if (activeTab === 'charcha') {
            list = list.filter(p => p.category === 'question' || p.category === 'discussion');
        } else if (feedCategory !== 'all') {
            list = list.filter(p => p.category === feedCategory);
        }
        return list;
    }, [posts, activeTab, feedCategory]);

    const totalMessages = useMemo(() => {
        return rooms.reduce((acc, r) => acc + (r.messageCount || 0), 0);
    }, [rooms]);

    const handleToggleLike = async (postId: number) => {
        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to like this post.', 'info');
            return;
        }

        // Optimistic UI toggle
        setPosts(prev => prev.map(p => {
            if (p.id !== postId) return p;
            const likes = new Set(p.likes || []);
            if (likes.has(currentUser.id)) likes.delete(currentUser.id);
            else likes.add(currentUser.id);
            return { ...p, likes: [...likes] };
        }));

        try {
            await api.toggleLikePost(postId, currentUser.id, currentUser.token);
        } catch {
            // Silently revert if error
            fetchPosts();
        }
    };

    const handleDeletePost = async (postId: number) => {
        if (!currentUser?.token) return;
        try {
            await api.deletePost(postId, currentUser.token);
            setPosts(prev => prev.filter(p => p.id !== postId));
            addToast('Post removed successfully.', 'success');
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to delete post.', 'error');
        }
    };

    const handlePostUpdated = (updatedPost: Post) => {
        setPosts(prev => prev.map(p => p.id === updatedPost.id ? updatedPost : p));
    };

    const handleCreateCircleClick = () => {
        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to start a sacred circle.', 'info');
            return;
        }
        setIsCreateCircleOpen(true);
    };

    const handleSharePostClick = (targetCategory: 'darshan' | 'reels' | 'question' = 'darshan') => {
        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to share sacred posts or questions.', 'info');
            return;
        }
        openModal('postCreation', { initialCategory: targetCategory, onSuccess: fetchPosts });
    };

    return (
        <div className="min-h-screen bg-[#FAF5ED] relative overflow-hidden pb-24 select-text">
            {/* Header Banner */}
            <header className="relative pt-12 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center z-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] mb-4 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-serif tracking-widest text-[#7A5B43] uppercase font-bold">
                        Dharma Setu Satsang Sangam
                    </span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-[#3B0F0F] tracking-tight mb-3">
                    <span className="block">{t.satsangTitle}</span>
                    <span className="block text-xl sm:text-2xl mt-2 text-[#6B1717] font-serif font-normal">
                        Where Devotees Unite & Divine Darshan Flows
                    </span>
                </h1>

                <p className="text-sm sm:text-base max-w-2xl mx-auto text-[#5C3A21] font-serif leading-relaxed mb-4">
                    {t.satsangDesc}
                </p>

                {/* Sacred Vedic Shloka Plaque */}
                <div className="relative max-w-2xl mx-auto mb-6 p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#FFFDF9] via-[#FAF5ED] to-[#FFFDF9] border-2 border-[#D4AF37]/50 shadow-md">
                    <div className="flex items-center justify-between gap-4">
                        <button
                            onClick={() => {
                                setIsBellRinging(true);
                                templeAudio.playTempleBell();
                                addToast('🔔 घण्टानाद — Divine temple bell rung!', 'info');
                                setTimeout(() => setIsBellRinging(false), 1350);
                            }}
                            className="relative p-3 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                            title="Ring Sacred Temple Bell (घण्टानाद)"
                        >
                            {isBellRinging && (
                                <span className="absolute -inset-1.5 rounded-full border border-amber-400 animate-bell-resonance pointer-events-none" />
                            )}
                            <span className={`text-xl inline-block ${isBellRinging ? 'animate-bell-ring' : ''}`}>🔔</span>
                        </button>
                        <div className="text-center flex-1">
                            <span className="text-[10px] uppercase font-serif tracking-widest text-[#8C6D53] font-bold block mb-1">
                                ॥ श्रीमद् आदि शंकराचार्य — भज गोविन्दम् ॥
                            </span>
                            <p className="font-serif font-bold text-sm sm:text-base text-[#3B0F0F] leading-snug">
                                सत्संगत्वे निःसङ्गत्वं निःसङ्गत्वे निर्मोहत्वम् ।<br />
                                निर्मोहत्वे निश्चलतत्त्वं निश्चलतत्त्वे जीवन्मुक्तिः ॥
                            </p>
                            <p className="text-[11px] text-[#7A5B43] font-serif italic mt-1">
                                "Through holy Satsang, detachment blossoms; through detachment, illusion dissolves, leading directly to Liberation."
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setIsDiyaLit(true);
                                templeAudio.playDiyaLight();
                                addToast('🪔 दीपज्योतिः नमस्तुते — Holy light offered!', 'success');
                                setTimeout(() => setIsDiyaLit(false), 1400);
                            }}
                            className="relative p-3 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 shadow-xs hover:scale-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                            title="Light Sacred Aarti Diya (दीपदान)"
                        >
                            {isDiyaLit && (
                                <span className="absolute -inset-2 rounded-full animate-aarti-aura pointer-events-none" />
                            )}
                            <span className={`text-xl inline-block ${isDiyaLit ? 'animate-diya-bloom' : 'animate-diya-flame'}`}>🪔</span>
                        </button>
                    </div>
                </div>

                {/* Primary Mode Switcher Tabs */}
                <div className="flex items-center justify-center gap-2 max-w-md mx-auto p-1.5 bg-[#FFFDF9] rounded-full border border-[#E8DFC9] shadow-sm mb-6">
                    <button
                        aria-pressed={activeTab === 'circles'}
                        onClick={() => setActiveTab('circles')}
                        className={`flex-1 py-2.5 px-3 rounded-full text-xs font-serif font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                            activeTab === 'circles'
                                ? 'bg-[#6B1717] text-white shadow-sm'
                                : 'text-[#7A5B43] hover:text-[#3B0F0F]'
                        }`}
                    >
                        <Icon name="chat" className="w-4 h-4" />
                        <span>Sacred Circles</span>
                        <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">{rooms.length}</span>
                    </button>

                    <button
                        aria-pressed={activeTab === 'feed'}
                        onClick={() => setActiveTab('feed')}
                        className={`flex-1 py-2.5 px-3 rounded-full text-xs font-serif font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                            activeTab === 'feed'
                                ? 'bg-[#6B1717] text-white shadow-sm'
                                : 'text-[#7A5B43] hover:text-[#3B0F0F]'
                        }`}
                    >
                        <Icon name="video" className="w-4 h-4" />
                        <span>Darshan & Reels</span>
                        <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded-full">{posts.length}</span>
                    </button>

                    <button
                        aria-pressed={activeTab === 'charcha'}
                        onClick={() => setActiveTab('charcha')}
                        className={`flex-1 py-2.5 px-3 rounded-full text-xs font-serif font-bold transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer ${
                            activeTab === 'charcha'
                                ? 'bg-[#6B1717] text-white shadow-sm'
                                : 'text-[#7A5B43] hover:text-[#3B0F0F]'
                        }`}
                    >
                        <Icon name="book-open" className="w-4 h-4" />
                        <span>Q&A Charcha</span>
                    </button>
                </div>
            </header>

            {/* TAB 1: SACRED CIRCLES (CHATS) */}
            {activeTab === 'circles' && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
                    {/* Filter Bar & Search */}
                    <div className="flex flex-col lg:flex-row gap-4 justify-between items-center mb-8">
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
                                                ? 'bg-[#6B1717] text-white border-[#6B1717] shadow-xs'
                                                : 'bg-[#FFFDF9] text-[#5C3A21] border-[#E8DFC9] hover:border-[#D4AF37]/60'
                                        }`}
                                    >
                                        <Icon name={iconName as any} className="w-3.5 h-3.5" />
                                        {cat}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-3 w-full lg:w-auto">
                            {/* Search */}
                            <div className="relative flex-grow lg:w-72">
                                <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C6D53]" />
                                <input
                                    type="text"
                                    aria-label="Search circles and tags"
                                    placeholder="Search circles, tags..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 bg-[#FFFDF9] border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#D4AF37]/30 focus:border-[#D4AF37] outline-none text-[#3B0F0F] placeholder:text-[#9E8E7A] text-xs shadow-2xs"
                                />
                            </div>

                            {/* Create Circle Button */}
                            <button
                                onClick={handleCreateCircleClick}
                                className="px-5 py-2.5 bg-[#6B1717] hover:bg-[#851D1D] text-white rounded-full font-serif font-bold text-xs tracking-wider shadow-sm hover:shadow transition-all duration-300 flex items-center gap-2 cursor-pointer whitespace-nowrap"
                            >
                                <Icon name="plus" className="w-3.5 h-3.5" />
                                <span>Create Circle</span>
                            </button>
                        </div>
                    </div>

                    {/* Circles Grid */}
                    {isLoading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-[#FFFDF9] rounded-2xl border border-[#E8DFC9] animate-pulse h-72" />
                            ))}
                        </div>
                    ) : roomsFailed ? (
                        <LoadFailure message="Could not load circles." retry={fetchRooms} />
                    ) : filteredRooms.length === 0 ? (
                        <div className="text-center py-20 bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-8 max-w-md mx-auto">
                            <div className="w-16 h-16 bg-[#FAF5ED] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#E8DFC9]">
                                <Icon name="search" className="w-8 h-8 text-[#8C6D53]" />
                            </div>
                            <h3 className="text-lg font-serif font-bold text-[#3B0F0F] mb-1">{rooms.length ? 'No circles match your filters' : 'No circles yet'}</h3>
                            <p className="text-[#5C3A21] text-sm mb-5">{rooms.length ? 'Clear your search and category to see all circles.' : 'Start a circle to bring people together around a topic.'}</p>
                            <button
                                onClick={rooms.length ? () => { setSearchQuery(''); setActiveCategory('All'); } : handleCreateCircleClick}
                                className="px-6 py-2 bg-[#6B1717] text-white rounded-full text-xs font-serif font-bold cursor-pointer"
                            >
                                {rooms.length ? 'Clear filters' : 'Start a circle'}
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredRooms.map((room, i) => (
                                <div key={room.id} className="animate-stagger-in" style={{ animationDelay: `${i * 60}ms` }}>
                                    <SatsangCard room={room} t={t} index={i} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: DARSHAN & REELS FEED (INSTAGRAM STYLE) */}
            {activeTab === 'feed' && (
                <div className="max-w-3xl mx-auto px-4 sm:px-6 animate-fade-in space-y-6">
                    {/* Top Darshan Stories / Highlights Row */}
                    <div className="bg-[#FFFDF9] p-4 rounded-3xl border border-[#E8DFC9] shadow-sm">
                        <div className="flex items-center gap-4 overflow-x-auto hide-scrollbar pb-1">
                            {/* Share button in story bar */}
                            <button
                                onClick={() => handleSharePostClick('darshan')}
                                className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
                            >
                                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#D4AF37] to-[#6B1717] p-0.5 shadow-xs group-hover:scale-105 transition-transform">
                                    <div className="w-full h-full rounded-full bg-[#FFFDF9] flex items-center justify-center text-[#6B1717]">
                                        <Icon name="plus" className="w-6 h-6" />
                                    </div>
                                </div>
                                <span className="text-[11px] font-serif font-bold text-[#3B0F0F] mt-1.5">Share Post</span>
                            </button>

                            {/* Temple stories */}
                            {STORIES.map(story => (
                                <button
                                    key={story.id}
                                    onClick={() => {
                                        setSearchQuery(story.tag);
                                        addToast(`Showing posts tagged #${story.tag}`, 'info');
                                    }}
                                    className="flex flex-col items-center flex-shrink-0 group cursor-pointer"
                                >
                                    <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${story.color} p-0.5 shadow-xs group-hover:scale-105 transition-transform`}>
                                        <div className="w-full h-full rounded-full bg-[#FAF5ED] flex items-center justify-center text-[#6B1717]">
                                            <Icon name={story.icon as any} className="w-6 h-6" />
                                        </div>
                                    </div>
                                    <span className="text-[11px] font-serif font-semibold text-[#5C3A21] mt-1.5">{story.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Feed Category Pills & Action */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex overflow-x-auto hide-scrollbar gap-1.5">
                            {[
                                { id: 'all', label: 'All Posts' },
                                { id: 'darshan', label: '🪷 Darshan' },
                                { id: 'reels', label: '🎬 Reels & Videos' },
                                { id: 'bhakti', label: '🌺 Bhakti' },
                            ].map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setFeedCategory(cat.id as any)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-serif font-semibold transition-all cursor-pointer ${
                                        feedCategory === cat.id
                                            ? 'bg-[#6B1717] text-white shadow-xs'
                                            : 'bg-[#FFFDF9] text-[#7A5B43] border border-[#E8DFC9] hover:border-[#D4AF37]'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => handleSharePostClick('reels')}
                            className="px-4 py-2 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white text-xs font-serif font-bold flex items-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer whitespace-nowrap"
                        >
                            <Icon name="video" className="w-3.5 h-3.5" />
                            <span>+ Reel</span>
                        </button>
                    </div>

                    {/* Posts Cards Stream */}
                    {isPostsLoading ? (
                        <div className="space-y-6">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] animate-pulse h-96" />
                            ))}
                        </div>
                    ) : postsFailed ? (
                        <LoadFailure message="Could not load community posts." retry={fetchPosts} />
                    ) : filteredPosts.length === 0 ? (
                        <div className="text-center py-16 bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-6">
                            <Icon name="flower" className="w-12 h-12 text-[#D4AF37] mx-auto mb-3" />
                            <h3 className="font-serif font-bold text-lg text-[#3B0F0F] mb-1">No sacred posts yet</h3>
                            <p className="text-xs text-[#7A5B43] mb-4">Be the first to share an inspiring Darshan image or temple Reel.</p>
                            <button
                                onClick={() => handleSharePostClick('darshan')}
                                className="px-6 py-2 bg-[#6B1717] text-white text-xs font-serif font-bold rounded-full cursor-pointer"
                            >
                                Share First Post
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredPosts.map(post => (
                                <PostCard
                                    key={post.id}
                                    post={post}
                                    currentUser={currentUser}
                                    onToggleLike={handleToggleLike}
                                    onPostUpdated={handlePostUpdated}
                                    onDeletePost={handleDeletePost}
                                    onOpenLoginModal={() => openModal('login')}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: DHARMA CHARCHA (SPIRITUAL Q&A) */}
            {activeTab === 'charcha' && (
                <div className="max-w-3xl mx-auto px-4 sm:px-6 animate-fade-in space-y-6">
                    {/* Ask Question Banner */}
                    <div className="bg-gradient-to-r from-[#FFFDF9] via-[#FAF5ED] to-[#FFFDF9] p-6 rounded-3xl border border-[#E8DFC9] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <span className="text-[10px] uppercase tracking-widest font-serif font-bold text-[#6B1717] bg-[#6B1717]/10 px-2.5 py-0.5 rounded-full inline-block mb-2">
                                Vichara & Samvad
                            </span>
                            <h3 className="text-xl font-serif font-bold text-[#3B0F0F] mb-1">Have a Spiritual Question?</h3>
                            <p className="text-xs text-[#5C3A21] max-w-md font-serif leading-relaxed">
                                Seekers and scholars across India gather here to illuminate scriptures, rituals, and philosophical doubts with reverence.
                            </p>
                        </div>
                        <button
                            onClick={() => handleSharePostClick('question')}
                            className="px-6 py-3 bg-[#6B1717] hover:bg-[#851D1D] text-white rounded-full font-serif font-bold text-xs tracking-wider shadow-md hover:shadow-lg transition-all duration-300 flex items-center gap-2 cursor-pointer flex-shrink-0"
                        >
                            <Icon name="book-open" className="w-4 h-4" />
                            <span>Ask a Question</span>
                        </button>
                    </div>

                    {/* Q&A Cards List */}
                    {isPostsLoading ? (
                        <p role="status" className="rounded-2xl border bg-white p-6 text-center">Loading questions…</p>
                    ) : postsFailed ? (
                        <LoadFailure message="Could not load community questions." retry={fetchPosts} />
                    ) : filteredPosts.length === 0 ? (
                        <div className="text-center py-16 bg-[#FFFDF9] rounded-3xl border border-[#E8DFC9] p-6">
                            <Icon name="om" className="w-12 h-12 text-[#D4AF37] mx-auto mb-3" />
                            <h3 className="font-serif font-bold text-lg text-[#3B0F0F] mb-1">No spiritual inquiries posted yet</h3>
                            <p className="text-xs text-[#7A5B43] mb-4">Pose your first scriptural or sadhana question to the community.</p>
                            <button
                                onClick={() => handleSharePostClick('question')}
                                className="px-6 py-2 bg-[#6B1717] text-white text-xs font-serif font-bold rounded-full cursor-pointer"
                            >
                                Ask Question
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {filteredPosts.map(post => (
                                <PostCard
                                    key={post.id}
                                    post={post}
                                    currentUser={currentUser}
                                    onToggleLike={handleToggleLike}
                                    onPostUpdated={handlePostUpdated}
                                    onDeletePost={handleDeletePost}
                                    onOpenLoginModal={() => openModal('login')}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Community Guidelines Banner */}
            <aside className="mt-14 max-w-3xl mx-auto px-4 relative z-10">
                <div className="bg-[#FFFDF9] p-6 rounded-3xl border border-[#E8DFC9] shadow-xs flex items-start gap-4">
                    <div className="flex-shrink-0 w-11 h-11 bg-[#FAF5ED] rounded-2xl flex items-center justify-center border border-[#E8DFC9]">
                        <Icon name="shield-check" className="w-6 h-6 text-[#6B1717]" />
                    </div>
                    <div>
                        <h3 className="font-serif text-base font-bold text-[#3B0F0F] mb-1">
                            {t.satsangCommunityGuidelines || 'Sacred Satsang Etiquette & Guardrails'}
                        </h3>
                        <p className="text-xs text-[#5C3A21] leading-relaxed font-serif">
                            {t.satsangGuidelinesContent ||
                                'Dharma Setu is a sanctuary for spiritual growth, authentic darshan, and respectful inquiry. Hate speech, abusive language, slurs, and commercial spam are automatically moderated to maintain the sanctity of this space. Let all communication reflect Satya (Truth) and Ahimsa (Reverence).'}
                        </p>
                    </div>
                </div>
            </aside>

            {/* Create Circle Modal */}
            <CreateCircleModal
                isOpen={isCreateCircleOpen}
                onClose={() => setIsCreateCircleOpen(false)}
                onCreated={(newRoom) => {
                    setRooms(prev => [newRoom, ...prev]);
                }}
            />
        </div>
    );
};
