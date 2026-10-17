import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';
import { I18nContent } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { MeditationAudioEngine } from '../utils/meditationAudio';
import { FloatingLotus, BreathingOrb } from './ChakraVisualizer';

// --- Types ---
interface MeditationTrack {
    id: number;
    title: string;
    artist: string;
    deity: string;
    category: string;
    purpose: string[];
    duration: string;
    imageUrl: string;
    audioUrl: string;
    isFeatured: boolean;
    timeOfDay: string;
}

type MeditationPurpose = 'anxiety-relief' | 'deep-sleep' | 'morning-energy' | 'focus' | 'stress-relief' | 'inner-peace' | 'heart-healing' | 'positive-energy';

interface DayWise {
    day: string;
    deity: string;
    theme: string;
    gradient: string;
    iconBg: string;
    symbol: string;
}

interface FestivalPlaylist {
    id: string;
    name: string;
    emoji: string;
    gradient: string;
    tracks: number[];
}

// --- Constants ---
const DAY_WISE_DATA: DayWise[] = [
    { day: 'Monday', deity: 'Shiva', theme: 'Trident & Moon', gradient: 'from-[#3B0F0F] to-[#5A1515]', iconBg: 'bg-[#6B1717]/10', symbol: '🔱' },
    { day: 'Tuesday', deity: 'Hanuman', theme: 'Mace & Fire', gradient: 'from-[#7A2000] to-[#992B00]', iconBg: 'bg-[#992B00]/10', symbol: '🚩' },
    { day: 'Wednesday', deity: 'Ganesha', theme: 'Modak & Lotus', gradient: 'from-[#6E3C00] to-[#8C4D00]', iconBg: 'bg-[#8C4D00]/10', symbol: '🐘' },
    { day: 'Thursday', deity: 'Vishnu', theme: 'Chakra & Gold', gradient: 'from-[#5C4500] to-[#7A5C00]', iconBg: 'bg-[#7A5C00]/10', symbol: '🐚' },
    { day: 'Friday', deity: 'Lakshmi', theme: 'Lotus & Pink', gradient: 'from-[#6B1740] to-[#8A1E53]', iconBg: 'bg-[#8A1E53]/10', symbol: '🌸' },
    { day: 'Saturday', deity: 'Shani', theme: 'Dark & Deep', gradient: 'from-[#2B2340] to-[#3B3058]', iconBg: 'bg-[#3B3058]/10', symbol: '🪐' },
    { day: 'Sunday', deity: 'Surya', theme: 'Golden Sun', gradient: 'from-[#784000] to-[#965200]', iconBg: 'bg-[#965200]/10', symbol: '☀️' },
];

const PURPOSE_DATA: { id: MeditationPurpose; label: string; emoji: string; gradient: string; desc: string }[] = [
    { id: 'anxiety-relief', label: 'Anxiety Relief', emoji: '🕊️', gradient: 'from-[#004D40] to-[#00695C]', desc: 'Calm your mind' },
    { id: 'deep-sleep', label: 'Deep Sleep', emoji: '🌙', gradient: 'from-[#1A237E] to-[#283593]', desc: 'Restful night' },
    { id: 'morning-energy', label: 'Morning Energy', emoji: '🌅', gradient: 'from-[#BF360C] to-[#D84315]', desc: 'Energize your day' },
    { id: 'focus', label: 'Study / Focus', emoji: '🎯', gradient: 'from-[#0D47A1] to-[#1565C0]', desc: 'Sharpen concentration' },
    { id: 'stress-relief', label: 'Stress Relief', emoji: '🌿', gradient: 'from-[#1B5E20] to-[#2E7D32]', desc: 'Release tension' },
    { id: 'inner-peace', label: 'Inner Peace', emoji: '🧘', gradient: 'from-[#4A148C] to-[#6A1B9A]', desc: 'Find serenity' },
    { id: 'heart-healing', label: 'Heart Healing', emoji: '💖', gradient: 'from-[#880E4F] to-[#AD1457]', desc: 'Emotional balance' },
    { id: 'positive-energy', label: 'Positive Energy', emoji: '✨', gradient: 'from-[#B78103] to-[#D49B00]', desc: 'Uplift your spirit' },
];

const DEITY_DATA = [
    { deity: 'Shiva', emoji: '🔱', gradient: 'from-[#2D1B4E] to-[#3E2768]', label: 'Shiva Meditation' },
    { deity: 'Krishna', emoji: '🪈', gradient: 'from-[#0E3A53] to-[#165070]', label: 'Krishna Bhajans' },
    { deity: 'Rama', emoji: '🏹', gradient: 'from-[#6E3000] to-[#8C3E00]', label: 'Ram Bhakti Music' },
    { deity: 'Durga', emoji: '🦁', gradient: 'from-[#631010] to-[#831818]', label: 'Shakti Mantras' },
    { deity: 'Ganesha', emoji: '🐘', gradient: 'from-[#6E4200] to-[#8C5500]', label: 'Ganesha Meditation' },
    { deity: 'Vishnu', emoji: '🐚', gradient: 'from-[#102A45] to-[#193F66]', label: 'Narayana Chants' },
    { deity: 'Hanuman', emoji: '🚩', gradient: 'from-[#701E03] to-[#912806]', label: 'Hanuman Meditation' },
    { deity: 'Lakshmi', emoji: '🌸', gradient: 'from-[#6B173B] to-[#8C1E4E]', label: 'Prosperity Meditation' },
    { deity: 'Surya', emoji: '☀️', gradient: 'from-[#784000] to-[#965200]', label: 'Surya Energy' },
    { deity: 'Saraswati', emoji: '🪕', gradient: 'from-[#543005] to-[#784508]', label: 'Saraswati Wisdom' },
    { deity: 'Shani', emoji: '🪐', gradient: 'from-[#2B2340] to-[#3B3058]', label: 'Shani Shanti' },
    { deity: 'Universal', emoji: '🕉️', gradient: 'from-[#3B1700] to-[#5C2400]', label: 'Cosmic & Ambient' },
];

const FESTIVAL_PLAYLISTS: FestivalPlaylist[] = [
    { id: 'shivratri', name: 'Maha Shivratri', emoji: '🔱', gradient: 'from-[#2D1836] to-[#4A2659]', tracks: [1, 4, 7, 18] },
    { id: 'diwali', name: 'Diwali Bhajans', emoji: '🪔', gradient: 'from-[#6B3B00] to-[#8C4E00]', tracks: [12, 11, 15] },
    { id: 'navratri', name: 'Navratri Devi Chants', emoji: '🦁', gradient: 'from-[#6B1414] to-[#8C1B1B]', tracks: [9, 12, 16] },
    { id: 'janmashtami', name: 'Krishna Janmashtami', emoji: '🪈', gradient: 'from-[#0B3550] to-[#124B70]', tracks: [2, 8] },
    { id: 'ramnavami', name: 'Ram Navami', emoji: '🏹', gradient: 'from-[#6B2F00] to-[#8C3F00]', tracks: [15, 5] },
    { id: 'ganesh', name: 'Ganesh Chaturthi', emoji: '🐘', gradient: 'from-[#6B4000] to-[#8C5500]', tracks: [10] },
];

const AMBIENT_SOUNDS = [
    { id: 'bells', label: 'Temple Bells', emoji: '🔔' },
    { id: 'river', label: 'River Flow', emoji: '🌊' },
    { id: 'wind', label: 'Mountain Wind', emoji: '💨' },
    { id: 'om', label: 'Om Vibration', emoji: 'ॐ' },
    { id: 'rain', label: 'Sacred Rain', emoji: '🌧️' },
    { id: 'birds', label: 'Forest Birds', emoji: '🐦' },
];

const TIMER_OPTIONS = [5, 10, 20, 30, 60];

// --- Main Component ---
interface MeditationZoneProps {
    t: I18nContent;
}

export const MeditationZone = ({ t: _t }: MeditationZoneProps) => {
    const { currentUser: _currentUser } = useAuth();
    const { addToast } = useToast();

    // State
    const [tracks, setTracks] = useState<MeditationTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSection, setActiveSection] = useState<'home' | 'day' | 'deity' | 'purpose' | 'festival' | 'player' | 'timer' | 'personal'>('home');
    const [currentTrack, setCurrentTrack] = useState<MeditationTrack | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [selectedDay, setSelectedDay] = useState<DayWise | null>(null);
    const [selectedDeity, setSelectedDeity] = useState<string | null>(null);
    const [selectedPurpose, setSelectedPurpose] = useState<MeditationPurpose | null>(null);
    const [selectedFestival, setSelectedFestival] = useState<FestivalPlaylist | null>(null);
    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [meditationHistory, setMeditationHistory] = useState<{ trackId: number; date: string; minutes: number }[]>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-history');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [dailyStreak, setDailyStreak] = useState<{ count: number; lastDate: string }>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-streak');
            return saved ? JSON.parse(saved) : { count: 0, lastDate: '' };
        } catch { return { count: 0, lastDate: '' }; }
    });

    // Timer State
    const [timerMinutes, setTimerMinutes] = useState(10);
    const [timerActive, setTimerActive] = useState(false);
    const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
    const [timerMode, setTimerMode] = useState<'silent' | 'bell' | 'mantra'>('bell');

    // Ambient Mix
    const [activeAmbients, setActiveAmbients] = useState<string[]>([]);

    // Player state
    const [playerProgress, setPlayerProgress] = useState(0);
    const playerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Audio engine
    const audioEngineRef = useRef<MeditationAudioEngine | null>(null);

    // Search
    const [searchQuery, setSearchQuery] = useState('');
    const [showAllTracks, setShowAllTracks] = useState(false);

    // Initialize audio engine
    useEffect(() => {
        audioEngineRef.current = new MeditationAudioEngine();
        return () => {
            audioEngineRef.current?.destroy();
            audioEngineRef.current = null;
        };
    }, []);

    // Load data
    useEffect(() => {
        fetch('/data/meditation.json')
            .then(r => r.json())
            .then(data => {
                setTracks(data);
                setIsLoading(false);
            })
            .catch(() => {
                addToast('Could not load meditation tracks.', 'error');
                setIsLoading(false);
            });
    }, [addToast]);

    // Save favorites
    useEffect(() => {
        localStorage.setItem('dharma-meditation-favorites', JSON.stringify(favorites));
    }, [favorites]);

    // Save history
    useEffect(() => {
        localStorage.setItem('dharma-meditation-history', JSON.stringify(meditationHistory));
    }, [meditationHistory]);

    // Save streak
    useEffect(() => {
        localStorage.setItem('dharma-meditation-streak', JSON.stringify(dailyStreak));
    }, [dailyStreak]);

    const logMeditationSession = useCallback((minutes: number) => {
        if (currentTrack) {
            const today = new Date().toISOString().split('T')[0];
            setMeditationHistory(prev => [...prev, { trackId: currentTrack.id, date: today, minutes }]);
            setDailyStreak(prev => {
                if (prev.lastDate === today) return prev;
                const yesterday = new Date();
                yesterday.setDate(yesterday.getDate() - 1);
                const yStr = yesterday.toISOString().split('T')[0];
                const newCount = prev.lastDate === yStr ? prev.count + 1 : 1;
                return { count: newCount, lastDate: today };
            });
        }
    }, [currentTrack]);

    // Timer logic
    useEffect(() => {
        if (!timerActive || timerSecondsLeft <= 0) return;
        const interval = setInterval(() => {
            setTimerSecondsLeft(prev => {
                if (prev <= 1) {
                    setTimerActive(false);
                    setIsPlaying(false);
                    audioEngineRef.current?.playSingingBowl();
                    addToast('🧘 Meditation timer complete. Namaste! 🪷', 'success');
                    logMeditationSession(timerMinutes);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timerActive, timerSecondsLeft, timerMinutes, addToast, logMeditationSession]);

    // Audio playback & progress sync
    useEffect(() => {
        const engine = audioEngineRef.current;
        if (isPlaying && currentTrack) {
            engine?.playTrackDrone(currentTrack.deity, currentTrack.purpose);
            playerIntervalRef.current = setInterval(() => {
                setPlayerProgress(prev => (prev >= 100 ? 0 : prev + 0.1));
            }, 100);
        } else {
            engine?.stopTrackDrone();
            if (playerIntervalRef.current) {
                clearInterval(playerIntervalRef.current);
            }
        }
        return () => {
            if (playerIntervalRef.current) clearInterval(playerIntervalRef.current);
        };
    }, [isPlaying, currentTrack]);

    const toggleFavorite = useCallback((id: number) => {
        setFavorites(prev => {
            if (prev.includes(id)) {
                addToast('Removed from favorites.', 'info');
                return prev.filter(f => f !== id);
            }
            addToast('Added to favorites! 🪷', 'success');
            return [...prev, id];
        });
    }, [addToast]);

    const toggleAmbient = useCallback((id: string) => {
        const engine = audioEngineRef.current;
        if (engine) {
            engine.toggleAmbient(id);
        }
        setActiveAmbients(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
    }, []);

    const playTrack = useCallback((track: MeditationTrack) => {
        setCurrentTrack(track);
        setIsPlaying(true);
        setPlayerProgress(0);
        setActiveSection('player');
        scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    const playPreviousTrack = useCallback(() => {
        if (!currentTrack || tracks.length === 0) return;
        const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : tracks.length - 1;
        playTrack(tracks[prevIndex]);
    }, [currentTrack, tracks, playTrack]);

    const playNextTrack = useCallback(() => {
        if (!currentTrack || tracks.length === 0) return;
        const currentIndex = tracks.findIndex(t => t.id === currentTrack.id);
        const nextIndex = currentIndex < tracks.length - 1 ? currentIndex + 1 : 0;
        playTrack(tracks[nextIndex]);
    }, [currentTrack, tracks, playTrack]);

    const getTimeRecommendation = useMemo((): MeditationTrack | null => {
        const hour = new Date().getHours();
        const timeOfDay = hour < 12 ? 'morning' : 'night';
        const recommended = tracks.filter(t => t.timeOfDay === timeOfDay && t.isFeatured);
        return recommended.length > 0 ? recommended[0] : tracks.find(t => t.isFeatured) || null;
    }, [tracks]);

    const filteredTracksByDeity = useMemo(() => tracks.filter(t => t.deity === selectedDeity), [tracks, selectedDeity]);
    const filteredTracksByPurpose = useMemo(() => tracks.filter(t => selectedPurpose && t.purpose.includes(selectedPurpose)), [tracks, selectedPurpose]);
    const filteredTracksByDay = useMemo(() => {
        if (!selectedDay) return [];
        return tracks.filter(t => t.deity === selectedDay.deity || t.deity === 'Universal');
    }, [tracks, selectedDay]);
    const filteredTracksByFestival = useMemo(() => {
        if (!selectedFestival) return [];
        return tracks.filter(t => selectedFestival.tracks.includes(t.id));
    }, [tracks, selectedFestival]);
    const favoriteTracks = useMemo(() => tracks.filter(t => favorites.includes(t.id)), [tracks, favorites]);

    const searchResults = useMemo(() => {
        if (!searchQuery.trim()) return [];
        const q = searchQuery.toLowerCase();
        return tracks.filter(t =>
            t.title.toLowerCase().includes(q) ||
            t.deity.toLowerCase().includes(q) ||
            t.artist.toLowerCase().includes(q) ||
            t.category.toLowerCase().includes(q)
        );
    }, [tracks, searchQuery]);

    const totalMeditationMinutes = useMemo(() =>
        meditationHistory.reduce((sum, h) => sum + h.minutes, 0),
        [meditationHistory]
    );

    const todayIndex = new Date().getDay();
    const todayDayWise = DAY_WISE_DATA[todayIndex === 0 ? 6 : todayIndex - 1];

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    // --- Track Card ---
    const TrackCard = ({ track, compact = false }: { track: MeditationTrack; compact?: boolean }) => (
        <motion.div
            role="button"
            tabIndex={0}
            onClick={() => playTrack(track)}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    playTrack(track);
                }
            }}
            className={`group relative overflow-hidden rounded-2xl border border-[#E8DFC9] bg-[#FFFDF9] hover:border-[#D4AF37] hover:shadow-md transition-all duration-300 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50 ${compact ? 'flex items-center gap-3 p-3' : 'p-0 flex flex-col'}`}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
        >
            {compact ? (
                <>
                    <img src={track.imageUrl} alt={track.title} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" loading="lazy" />
                    <div className="flex-1 min-w-0">
                        <p className="font-serif font-bold text-[#2D0B0E] text-sm truncate">{track.title}</p>
                        <p className="text-xs text-[#7A5B3E] font-serif truncate">{track.artist} • {track.duration}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); toggleFavorite(track.id); }}
                            className="p-1.5 rounded-full hover:bg-[#FAF5ED] transition-colors cursor-pointer"
                            aria-label={favorites.includes(track.id) ? 'Remove favorite' : 'Add favorite'}
                        >
                            <Icon name={favorites.includes(track.id) ? 'heart-filled' : 'heart'} className={`w-4 h-4 ${favorites.includes(track.id) ? 'text-rose-600' : 'text-[#9E8E7A]'}`} />
                        </button>
                        <div className="w-8 h-8 rounded-full bg-[#FAF5ED] border border-[#E8DFC9] flex items-center justify-center group-hover:bg-[#6B1717] group-hover:text-white transition-colors">
                            <Icon name="play" className="w-3 h-3 text-[#6B1717] group-hover:text-white ml-0.5" />
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-t-2xl w-full">
                        <img src={track.imageUrl} alt={track.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3">
                            <p className="font-serif font-bold text-white text-base drop-shadow-md">{track.title}</p>
                            <p className="text-xs text-white/80 font-serif">{track.artist}</p>
                        </div>
                        <div className="absolute top-3 right-3 flex gap-2">
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); toggleFavorite(track.id); }}
                                className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center hover:bg-black/60 transition-colors cursor-pointer"
                                aria-label={favorites.includes(track.id) ? 'Remove favorite' : 'Add favorite'}
                            >
                                <Icon name={favorites.includes(track.id) ? 'heart-filled' : 'heart'} className={`w-4 h-4 ${favorites.includes(track.id) ? 'text-rose-400' : 'text-white/80'}`} />
                            </button>
                        </div>
                        <div className="absolute bottom-3 right-3">
                            <span className="text-xs text-white/90 bg-black/40 backdrop-blur-sm px-2 py-0.5 rounded-full font-serif">{track.duration}</span>
                        </div>
                    </div>
                    <div className="p-3.5 bg-[#FFFDF9] flex items-center justify-between w-full border-t border-[#E8DFC9]">
                        <span className="text-xs text-[#6B1717] font-serif font-bold uppercase tracking-wider">{track.category.replace('-', ' ')}</span>
                        <div className="w-8 h-8 rounded-full bg-[#6B1717] text-white flex items-center justify-center shadow-sm group-hover:bg-[#851D1D] transition-colors">
                            <Icon name="play" className="w-3.5 h-3.5 ml-0.5" />
                        </div>
                    </div>
                </>
            )}
        </motion.div>
    );

    // --- Section Header ---
    const SectionHeader = ({ title, emoji, onBack }: { title: string; emoji?: string; onBack?: () => void }) => (
        <div className="flex items-center gap-3 mb-6">
            {onBack && (
                <button onClick={onBack} className="p-2 rounded-xl bg-[#FFFDF9] border border-[#E8DFC9] hover:bg-[#FAF5ED] text-[#6B1717] transition-colors cursor-pointer">
                    <Icon name="arrow-left" className="w-5 h-5" />
                </button>
            )}
            <h2 className="text-2xl md:text-3xl font-bold text-[#2D0B0E] font-serif">
                {emoji && <span className="mr-2">{emoji}</span>}
                {title}
            </h2>
        </div>
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF5ED] flex flex-col items-center justify-center gap-4">
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                    <Icon name="lotus" className="w-16 h-16 text-[#D4AF37]" />
                </motion.div>
                <p className="font-serif text-[#5C3A21] text-sm">Loading Divine Melodies...</p>
            </div>
        );
    }

    // --- Full Screen Player ---
    const renderPlayer = () => {
        if (!currentTrack) return null;
        return (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative min-h-[85vh] flex flex-col rounded-3xl overflow-hidden my-4 border border-[#D4AF37]/30 shadow-2xl"
            >
                {/* Background Image with Temple Maroon Gradient */}
                <div className="absolute inset-0 z-0">
                    <img src={currentTrack.imageUrl} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#2D0B0E] via-[#2D0B0E]/90 to-[#2D0B0E]/70" />
                </div>

                <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full text-white">
                    <button onClick={() => setActiveSection('home')} className="absolute top-4 left-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm transition-colors border border-white/10 cursor-pointer">
                        <Icon name="arrow-left" className="w-5 h-5 text-white" />
                    </button>

                    {/* Mandala Animation */}
                    <motion.div
                        className="w-48 h-48 md:w-60 md:h-60 rounded-full overflow-hidden border-4 border-[#D4AF37]/50 shadow-[0_0_50px_rgba(212,175,55,0.35)] mb-6"
                        animate={isPlaying ? { rotate: 360 } : {}}
                        transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
                    >
                        <img src={currentTrack.imageUrl} alt={currentTrack.title} className="w-full h-full object-cover" />
                    </motion.div>

                    {/* Track Info */}
                    <h2 className="text-2xl md:text-3xl font-bold text-white font-serif text-center mb-1">{currentTrack.title}</h2>
                    <p className="text-[#D4AF37] font-serif text-sm mb-6">{currentTrack.artist}</p>

                    {/* Progress Bar */}
                    <div className="w-full mb-4">
                        <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F59E0B] rounded-full"
                                style={{ width: `${playerProgress}%` }}
                            />
                        </div>
                        <div className="flex justify-between mt-1.5 text-xs text-white/60 font-serif">
                            <span>{currentTrack.duration}</span>
                            <span>{timerActive ? formatTime(timerSecondsLeft) : currentTrack.duration}</span>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-6 mb-6">
                        <button
                            type="button"
                            onClick={playPreviousTrack}
                            aria-label="Previous Track"
                            className="p-3 rounded-full hover:bg-white/10 active:scale-95 transition-all text-white/70 hover:text-white cursor-pointer"
                        >
                            <Icon name="chevron-left" className="w-6 h-6" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="w-16 h-16 rounded-full bg-gradient-to-br from-[#6B1717] to-[#8B2020] border border-[#D4AF37]/60 flex items-center justify-center shadow-[0_0_30px_rgba(107,23,23,0.7)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                        >
                            <Icon name={isPlaying ? 'pause' : 'play'} className={`w-7 h-7 text-white ${!isPlaying ? 'ml-1' : ''}`} />
                        </button>
                        <button
                            type="button"
                            onClick={playNextTrack}
                            aria-label="Next Track"
                            className="p-3 rounded-full hover:bg-white/10 active:scale-95 transition-all text-white/70 hover:text-white cursor-pointer"
                        >
                            <Icon name="chevron-right" className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Extra Controls Row */}
                    <div className="flex items-center gap-6 mb-6">
                        <button
                            onClick={() => toggleFavorite(currentTrack.id)}
                            className="flex flex-col items-center gap-1 cursor-pointer"
                        >
                            <Icon name={favorites.includes(currentTrack.id) ? 'heart-filled' : 'heart'} className={`w-5 h-5 ${favorites.includes(currentTrack.id) ? 'text-rose-400' : 'text-white/60'}`} />
                            <span className="text-[10px] text-white/60 font-serif">Save</span>
                        </button>
                        <button
                            onClick={() => {
                                if (!timerActive) {
                                    setTimerSecondsLeft(timerMinutes * 60);
                                    setTimerActive(true);
                                    addToast(`Timer set for ${timerMinutes} minutes.`, 'success');
                                } else {
                                    setTimerActive(false);
                                    addToast('Timer stopped.', 'info');
                                }
                            }}
                            className="flex flex-col items-center gap-1 cursor-pointer"
                        >
                            <Icon name="clock" className={`w-5 h-5 ${timerActive ? 'text-[#D4AF37]' : 'text-white/60'}`} />
                            <span className="text-[10px] text-white/60 font-serif">{timerActive ? formatTime(timerSecondsLeft) : 'Timer'}</span>
                        </button>
                    </div>

                    {/* Ambient Mix */}
                    <div className="w-full">
                        <p className="text-xs text-[#D4AF37] uppercase tracking-widest mb-3 text-center font-bold font-serif">Sacred Ambient Mix</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {AMBIENT_SOUNDS.map(amb => (
                                <button
                                    key={amb.id}
                                    onClick={() => toggleAmbient(amb.id)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-serif font-medium transition-all cursor-pointer ${activeAmbients.includes(amb.id) ? 'bg-[#6B1717] text-white border border-[#D4AF37] shadow-sm' : 'bg-white/10 text-white/70 border border-white/10 hover:bg-white/20'}`}
                                >
                                    {amb.emoji} {amb.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        );
    };

    // --- Timer View ---
    const renderTimer = () => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6">
            <SectionHeader title="Meditation Timer" emoji="⏱️" onBack={() => setActiveSection('home')} />
            <div className="max-w-md mx-auto bg-[#FFFDF9] border border-[#E8DFC9] rounded-3xl p-6 sm:p-8 shadow-sm">
                {/* Timer Display */}
                <div className="relative flex items-center justify-center my-8">
                    <motion.div
                        className="w-56 h-56 rounded-full border-4 border-[#E8DFC9] flex items-center justify-center relative bg-[#FAF5ED]"
                        animate={timerActive ? { boxShadow: ['0 0 20px rgba(212,175,55,0.2)', '0 0 40px rgba(212,175,55,0.4)', '0 0 20px rgba(212,175,55,0.2)'] } : {}}
                        transition={{ duration: 4, repeat: Infinity }}
                    >
                        {timerActive && (
                            <svg className="absolute inset-0 w-full h-full -rotate-90">
                                <circle cx="50%" cy="50%" r="48%" fill="none" stroke="rgba(232,223,201,0.5)" strokeWidth="5" />
                                <motion.circle
                                    cx="50%" cy="50%" r="48%" fill="none" stroke="url(#timerGrad)" strokeWidth="5" strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 112}`}
                                    strokeDashoffset={`${2 * Math.PI * 112 * (1 - timerSecondsLeft / (timerMinutes * 60))}`}
                                    style={{ transition: 'stroke-dashoffset 1s linear' }}
                                />
                                <defs>
                                    <linearGradient id="timerGrad"><stop offset="0%" stopColor="#D4AF37" /><stop offset="100%" stopColor="#6B1717" /></linearGradient>
                                </defs>
                            </svg>
                        )}
                        <div className="text-center">
                            <p className="text-5xl font-bold text-[#2D0B0E] font-serif">{timerActive ? formatTime(timerSecondsLeft) : `${timerMinutes}:00`}</p>
                            <p className="text-xs text-[#7A5B3E] font-serif mt-1">{timerActive ? 'remaining' : 'minutes'}</p>
                        </div>
                    </motion.div>
                </div>

                {/* Timer Options */}
                {!timerActive && (
                    <>
                        <div className="flex justify-center gap-2 sm:gap-3 mb-6">
                            {TIMER_OPTIONS.map(min => (
                                <button
                                    key={min}
                                    onClick={() => setTimerMinutes(min)}
                                    className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl font-serif font-bold text-sm transition-all cursor-pointer ${timerMinutes === min ? 'bg-[#6B1717] text-white shadow-md' : 'bg-[#FAF5ED] text-[#3B0F0F] border border-[#E8DFC9] hover:bg-[#F2E8D5]'}`}
                                >
                                    {min}m
                                </button>
                            ))}
                        </div>

                        {/* Mode Selection */}
                        <div className="space-y-2 mb-6">
                            <p className="text-xs text-[#7A5B3E] uppercase tracking-widest font-serif font-bold">Session Mode</p>
                            {([
                                { id: 'silent' as const, label: 'Silent Meditation', icon: '🧘' },
                                { id: 'bell' as const, label: 'Temple Bell Start / End', icon: '🔔' },
                                { id: 'mantra' as const, label: 'Background Om Mantra', icon: 'ॐ' },
                            ]).map(mode => (
                                <button
                                    key={mode.id}
                                    onClick={() => setTimerMode(mode.id)}
                                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all cursor-pointer ${timerMode === mode.id ? 'bg-[#FAF5ED] border-2 border-[#6B1717] text-[#6B1717] font-bold' : 'bg-[#FAF5ED] border border-[#E8DFC9] text-[#5C3A21] hover:border-[#D4AF37]'}`}
                                >
                                    <span className="text-lg">{mode.icon}</span>
                                    <span className="font-serif text-sm">{mode.label}</span>
                                </button>
                            ))}
                        </div>
                    </>
                )}

                {/* Start/Stop */}
                <button
                    onClick={() => {
                        if (timerActive) {
                            setTimerActive(false);
                            setIsPlaying(false);
                            audioEngineRef.current?.playSingingBowl();
                            logMeditationSession(Math.round((timerMinutes * 60 - timerSecondsLeft) / 60));
                            addToast('Session ended. Peace be with you. 🪷', 'info');
                        } else {
                            setTimerSecondsLeft(timerMinutes * 60);
                            setTimerActive(true);
                            if (timerMode === 'bell') {
                                audioEngineRef.current?.playSingingBowl();
                            } else if (timerMode === 'mantra') {
                                if (currentTrack) {
                                    setIsPlaying(true);
                                } else {
                                    const defaultTrack = tracks[0] || null;
                                    if (defaultTrack) {
                                        setCurrentTrack(defaultTrack);
                                        setIsPlaying(true);
                                    } else {
                                        audioEngineRef.current?.playTrackDrone('Universal', ['inner-peace']);
                                    }
                                }
                            }
                        }
                    }}
                    className={`w-full py-3.5 rounded-full font-serif font-bold text-sm tracking-wide transition-all shadow-md cursor-pointer ${timerActive ? 'bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] hover:bg-rose-50' : 'bg-[#6B1717] hover:bg-[#851D1D] text-white'}`}
                >
                    {timerActive ? '⏹️ End Session' : '▶️ Begin Meditation'}
                </button>
            </div>
        </motion.div>
    );

    // --- Personal Space ---
    const renderPersonal = () => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6">
            <SectionHeader title="Spiritual Space" emoji="🪷" onBack={() => setActiveSection('home')} />

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                {[
                    { label: 'Saved Bhajans', value: favoriteTracks.length, emoji: '❤️ ' },
                    { label: 'Sessions', value: meditationHistory.length, emoji: '🧘 ' },
                    { label: 'Daily Streak', value: `${dailyStreak.count} 🔥`, emoji: '' },
                    { label: 'Total Time', value: `${totalMeditationMinutes}m`, emoji: '⏳ ' },
                ].map(stat => (
                    <div key={stat.label} className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-4 text-center shadow-xs">
                        <p className="text-2xl font-bold font-serif text-[#2D0B0E]">{stat.emoji}{stat.value}</p>
                        <p className="text-xs text-[#7A5B3E] font-serif mt-1">{stat.label}</p>
                    </div>
                ))}
            </div>

            {/* Daily Streak Banner */}
            {dailyStreak.count > 0 && (
                <div className="bg-[#FAF5ED] border border-[#D4AF37]/50 rounded-2xl p-4 mb-8 text-center">
                    <p className="text-lg font-serif font-bold text-[#6B1717]">🔥 You meditated {dailyStreak.count} day{dailyStreak.count > 1 ? 's' : ''} in a row!</p>
                    <p className="text-xs text-[#7A5B3E] font-serif mt-1">Total: {Math.floor(totalMeditationMinutes / 60)}h {totalMeditationMinutes % 60}m of sacred mindfulness</p>
                </div>
            )}

            {/* Favorites */}
            <div className="mb-8">
                <h3 className="text-lg font-serif font-bold text-[#2D0B0E] mb-3">❤️ Saved Bhajans</h3>
                {favoriteTracks.length > 0 ? (
                    <div className="space-y-2">
                        {favoriteTracks.map(t => <TrackCard key={t.id} track={t} compact />)}
                    </div>
                ) : (
                    <div className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-8 text-center">
                        <p className="text-[#7A5B3E] font-serif text-sm">No favorites yet. Tap the ❤️ on any track to save it.</p>
                    </div>
                )}
            </div>

            {/* Recent Sessions */}
            <div>
                <h3 className="text-lg font-serif font-bold text-[#2D0B0E] mb-3">📜 Recent Sessions</h3>
                {meditationHistory.length > 0 ? (
                    <div className="space-y-2">
                        {meditationHistory.slice(-5).reverse().map((h, i) => {
                            const track = tracks.find(t => t.id === h.trackId);
                            return (
                                <div key={i} className="flex items-center gap-3 p-3 bg-[#FFFDF9] border border-[#E8DFC9] rounded-xl">
                                    <div className="w-10 h-10 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] flex items-center justify-center text-sm">🎵</div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-serif font-bold text-[#2D0B0E] truncate">{track?.title || 'Meditation'}</p>
                                        <p className="text-xs text-[#7A5B3E] font-serif">{h.date} • {h.minutes} min</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-8 text-center">
                        <p className="text-[#7A5B3E] font-serif text-sm">Start meditating to build your spiritual history.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );

    // --- Track List View (for day/deity/purpose/festival sub-views) ---
    const renderTrackList = (trackList: MeditationTrack[], title: string, emoji: string) => (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="p-6">
            <SectionHeader title={title} emoji={emoji} onBack={() => setActiveSection('home')} />
            {trackList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {trackList.map(t => <TrackCard key={t.id} track={t} compact />)}
                </div>
            ) : (
                <div className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-12 text-center">
                    <p className="text-[#7A5B3E] font-serif text-base">No tracks found for this section.</p>
                </div>
            )}
        </motion.div>
    );

    // --- HOME VIEW ---
    const renderHome = () => (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-10">

            {/* === HEADER === */}
            <header className="text-center pt-4 pb-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] text-xs font-serif font-bold mb-3 shadow-xs">
                    <span>🪷</span> Dhyana & Shanti • Sacred Sound
                </div>
                <h1 className="text-4xl md:text-5xl font-bold text-[#2D0B0E] font-serif mb-2">Meditation Zone</h1>
                <p className="text-[#7A5B3E] font-serif text-sm italic">"Find Peace Through Divine Sound"</p>

                {/* Quick Actions */}
                <div className="flex justify-center gap-3 mt-5">
                    <button
                        onClick={() => setActiveSection('personal')}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#3B0F0F] font-serif text-xs font-semibold hover:bg-[#FAF5ED] transition-all shadow-xs cursor-pointer"
                    >
                        <Icon name="heart" className="w-3.5 h-3.5 text-[#6B1717]" /> Saved Bhajans
                    </button>
                    <button
                        onClick={() => setActiveSection('timer')}
                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#3B0F0F] font-serif text-xs font-semibold hover:bg-[#FAF5ED] transition-all shadow-xs cursor-pointer"
                    >
                        <Icon name="clock" className="w-3.5 h-3.5 text-[#6B1717]" /> Meditation Timer
                    </button>
                </div>
            </header>

            {/* === SEARCH BAR === */}
            <div className="relative max-w-md mx-auto">
                <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9E8E7A]" />
                <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search mantras, deities, bhajans..."
                    className="w-full pl-11 pr-10 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#2D0B0E] placeholder-[#9E8E7A] font-serif text-sm focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/30 transition-all shadow-xs"
                />
                {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[#FAF5ED] text-[#9E8E7A] cursor-pointer">
                        <Icon name="x" className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Search Results */}
            {searchQuery && (
                <div>
                    <p className="text-xs font-serif text-[#7A5B3E] mb-3">{searchResults.length} results for "{searchQuery}"</p>
                    <div className="space-y-2">
                        {searchResults.map(t => <TrackCard key={t.id} track={t} compact />)}
                    </div>
                </div>
            )}

            {/* === FEATURED / RECOMMENDATION === */}
            {!searchQuery && getTimeRecommendation && (
                <section>
                    <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">
                        {new Date().getHours() < 12 ? '🌅 Morning Recommendation' : '🌙 Evening Recommendation'}
                    </p>
                    <motion.button
                        onClick={() => playTrack(getTimeRecommendation)}
                        className="w-full relative overflow-hidden rounded-3xl group border border-[#E8DFC9] shadow-sm cursor-pointer"
                        whileHover={{ scale: 1.01 }}
                    >
                        <div className="relative aspect-[2.2/1] overflow-hidden rounded-3xl">
                            <img src={getTimeRecommendation.imageUrl} alt={getTimeRecommendation.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                            <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
                                <p className="text-2xl md:text-3xl font-bold text-white font-serif mb-1 drop-shadow-md">{getTimeRecommendation.title}</p>
                                <p className="text-sm text-white/80 font-serif mb-4">{getTimeRecommendation.artist}</p>
                                <div className="flex items-center gap-3">
                                    <div className="w-11 h-11 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                                        <Icon name="play" className="w-5 h-5 ml-0.5" />
                                    </div>
                                    <div className="flex gap-2">
                                        {[10, 20, 30].map(min => (
                                            <span key={min} className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-sm text-xs text-white/90 border border-white/20 font-serif">⏱️ {min} min</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.button>
                </section>
            )}

            {!searchQuery && (
                <>
                    {/* === TODAY'S DEITY === */}
                    <section>
                        <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">✨ Today's Divine Energy</p>
                        <button
                            onClick={() => {
                                setSelectedDay(todayDayWise);
                                setActiveSection('day');
                            }}
                            className="w-full bg-gradient-to-r from-[#3B0F0F] to-[#6B1717] border border-[#D4AF37]/40 rounded-2xl p-6 text-left group hover:shadow-lg transition-all relative overflow-hidden text-white cursor-pointer"
                        >
                            <div className="absolute top-0 right-0 text-8xl opacity-10 -mr-4 -mt-4">{todayDayWise.symbol}</div>
                            <p className="text-[#D4AF37] text-xs font-serif font-bold uppercase tracking-wider">{todayDayWise.day}</p>
                            <p className="text-2xl font-bold font-serif mt-1">{todayDayWise.symbol} {todayDayWise.deity} Meditation</p>
                            <p className="text-white/80 font-serif text-xs sm:text-sm mt-1">Tap to explore {todayDayWise.deity} bhajans, mantras & meditation</p>
                        </button>
                    </section>

                    {/* === DAY-WISE BHAJANS === */}
                    <section>
                        <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">🎵 Day-Wise Divine Bhajans</p>
                        <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar">
                            {DAY_WISE_DATA.map((day, i) => (
                                <motion.button
                                    key={day.day}
                                    onClick={() => { setSelectedDay(day); setActiveSection('day'); }}
                                    className={`flex-shrink-0 w-28 bg-[#FFFDF9] border rounded-2xl p-4 text-center transition-all cursor-pointer shadow-xs ${todayIndex === (i === 6 ? 0 : i + 1) ? 'border-[#6B1717] ring-2 ring-[#6B1717]/20 bg-[#FAF5ED]' : 'border-[#E8DFC9] hover:border-[#D4AF37]'}`}
                                    whileHover={{ y: -3 }}
                                >
                                    <span className="text-3xl block mb-2">{day.symbol}</span>
                                    <p className="text-[#2D0B0E] font-serif font-bold text-sm">{day.day.slice(0, 3)}</p>
                                    <p className="text-[#7A5B3E] font-serif text-xs">{day.deity}</p>
                                </motion.button>
                            ))}
                        </div>
                    </section>

                    {/* === GOD-WISE LIBRARY === */}
                    <section>
                        <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">🪷 God-Wise Meditation Library</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {DEITY_DATA.map(d => (
                                <motion.button
                                    key={d.deity}
                                    onClick={() => { setSelectedDeity(d.deity); setActiveSection('deity'); }}
                                    className="bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37] rounded-2xl p-4 text-left group hover:shadow-md transition-all cursor-pointer shadow-xs"
                                    whileHover={{ scale: 1.02 }}
                                >
                                    <span className="text-3xl block mb-2">{d.emoji}</span>
                                    <p className="text-[#2D0B0E] font-serif font-bold text-sm">{d.label}</p>
                                    <p className="text-[#7A5B3E] font-serif text-xs mt-0.5">{tracks.filter(t => t.deity === d.deity).length} tracks</p>
                                </motion.button>
                            ))}
                        </div>
                    </section>

                    {/* === PURPOSE-BASED === */}
                    <section>
                        <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">🌿 Purpose-Based Meditation</p>
                        <div className="flex gap-3 overflow-x-auto pb-2 -mx-2 px-2 hide-scrollbar">
                            {PURPOSE_DATA.map(p => (
                                <motion.button
                                    key={p.id}
                                    onClick={() => { setSelectedPurpose(p.id); setActiveSection('purpose'); }}
                                    className="flex-shrink-0 w-36 bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37] rounded-2xl p-4 text-left hover:shadow-md transition-all cursor-pointer shadow-xs"
                                    whileHover={{ y: -3 }}
                                >
                                    <span className="text-3xl block mb-2">{p.emoji}</span>
                                    <p className="text-[#2D0B0E] font-serif font-bold text-sm">{p.label}</p>
                                    <p className="text-[#7A5B3E] font-serif text-[11px] mt-1">{p.desc}</p>
                                </motion.button>
                            ))}
                        </div>
                    </section>

                    {/* === FESTIVAL MUSIC === */}
                    <section>
                        <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold mb-3">🪔 Festival & Occasion Music</p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {FESTIVAL_PLAYLISTS.map(f => (
                                <motion.button
                                    key={f.id}
                                    onClick={() => { setSelectedFestival(f); setActiveSection('festival'); }}
                                    className="bg-[#FFFDF9] border border-[#E8DFC9] hover:border-[#D4AF37] rounded-2xl p-4 text-left group hover:shadow-md transition-all cursor-pointer shadow-xs"
                                    whileHover={{ scale: 1.02 }}
                                >
                                    <span className="text-3xl block mb-2">{f.emoji}</span>
                                    <p className="text-[#2D0B0E] font-serif font-bold text-sm">{f.name}</p>
                                    <p className="text-[#7A5B3E] font-serif text-xs mt-1">{f.tracks.length} sacred tracks</p>
                                </motion.button>
                            ))}
                        </div>
                    </section>

                    {/* === ALL TRACKS === */}
                    <section>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs text-[#6B1717] uppercase tracking-widest font-serif font-bold">🎶 All Tracks ({tracks.length})</p>
                            {tracks.length > 6 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllTracks(!showAllTracks)}
                                    className="text-xs text-[#6B1717] hover:text-[#851D1D] font-serif font-semibold underline underline-offset-4 cursor-pointer"
                                >
                                    {showAllTracks ? 'Show less ↑' : `Show all ${tracks.length} ↓`}
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {(showAllTracks ? tracks : tracks.slice(0, 6)).map(t => <TrackCard key={t.id} track={t} />)}
                        </div>
                        {tracks.length > 6 && (
                            <div className="mt-6 text-center">
                                <button
                                    type="button"
                                    onClick={() => setShowAllTracks(!showAllTracks)}
                                    className="px-6 py-2.5 rounded-full bg-[#FFFDF9] border border-[#E8DFC9] text-[#6B1717] hover:bg-[#FAF5ED] font-serif text-xs font-semibold shadow-xs transition-all cursor-pointer hover:border-[#D4AF37]"
                                >
                                    {showAllTracks ? 'Show less tracks ↑' : `View all ${tracks.length} tracks ↓`}
                                </button>
                            </div>
                        )}
                    </section>

                    {/* === FLOATING MINI PLAYER === */}
                    {currentTrack && activeSection === 'home' && (
                        <motion.div
                            initial={{ y: 80, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-3rem)] max-w-lg"
                        >
                            <button
                                onClick={() => setActiveSection('player')}
                                className="w-full flex items-center gap-3 p-3 bg-[#FFFDF9]/95 backdrop-blur-xl border border-[#E8DFC9] rounded-2xl shadow-xl hover:border-[#D4AF37] transition-all cursor-pointer"
                            >
                                <img src={currentTrack.imageUrl} alt="" className="w-12 h-12 rounded-xl object-cover" />
                                <div className="flex-1 min-w-0 text-left">
                                    <p className="text-sm font-serif font-bold text-[#2D0B0E] truncate">{currentTrack.title}</p>
                                    <p className="text-xs text-[#7A5B3E] font-serif truncate">{currentTrack.artist}</p>
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
                                    className="w-10 h-10 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white flex items-center justify-center flex-shrink-0 cursor-pointer shadow-md"
                                >
                                    <Icon name={isPlaying ? 'pause' : 'play'} className={`w-4 h-4 ${!isPlaying ? 'ml-0.5' : ''}`} />
                                </button>
                            </button>
                        </motion.div>
                    )}
                </>
            )}
        </motion.div>
    );

    return (
        <div ref={scrollRef} className="min-h-screen bg-[#FAF5ED] text-[#2D0B0E] relative overflow-hidden font-serif">
            {/* Ambient Visual Effects */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <BreathingOrb />
                {[0, 3, 7, 11, 16].map((d, i) => <FloatingLotus key={i} delay={d} />)}
                {/* Subtle mandala warmth */}
                <div className="absolute inset-0 opacity-[0.03]" style={{
                    backgroundImage: 'radial-gradient(circle at center, rgba(212,175,55,0.4) 1px, transparent 1px)',
                    backgroundSize: '32px 32px',
                }} />
            </div>

            {/* Content */}
            <div className="relative z-10 max-w-6xl mx-auto">
                <AnimatePresence mode="wait">
                    {activeSection === 'player' && renderPlayer()}
                    {activeSection === 'timer' && renderTimer()}
                    {activeSection === 'personal' && renderPersonal()}
                    {activeSection === 'day' && selectedDay && renderTrackList(filteredTracksByDay, `${selectedDay.symbol} ${selectedDay.day} • ${selectedDay.deity}`, '')}
                    {activeSection === 'deity' && selectedDeity && renderTrackList(filteredTracksByDeity, `${DEITY_DATA.find(d => d.deity === selectedDeity)?.emoji || ''} ${selectedDeity} Meditation`, '')}
                    {activeSection === 'purpose' && selectedPurpose && renderTrackList(filteredTracksByPurpose, PURPOSE_DATA.find(p => p.id === selectedPurpose)?.label || '', PURPOSE_DATA.find(p => p.id === selectedPurpose)?.emoji || '')}
                    {activeSection === 'festival' && selectedFestival && renderTrackList(filteredTracksByFestival, selectedFestival.name, selectedFestival.emoji)}
                    {activeSection === 'home' && renderHome()}
                </AnimatePresence>
            </div>
        </div>
    );
};
