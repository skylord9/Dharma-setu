import React, { useState, useEffect, useRef, useCallback } from 'react';
import { I18nContent, ChatMessage, ChatRoom as ChatRoomType } from '../types';
import * as api from '../services/apiService';
import { OnlineUser } from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { wsClient } from '../services/websocketClient';
import { templeAudio } from '../utils/templeAudio';

interface ChatRoomProps {
    roomId: number;
    t: I18nContent;
}

const SACRED_REACTIONS = ['🙏', '🕉️', '🪷', '🪔', '🚩', '🔱', '🌺', '❤️'];

const CHANT_CATEGORIES = [
    {
        id: 'all',
        label: 'सर्व मन्त्राः (All)',
        chants: [
            'हर हर महादेव 🔱',
            'जय श्री राम 🏹',
            'राधे राधे 🪷',
            'ॐ नमः शिवाय 🕉️',
            'जय माता दी 🚩',
            'हरे कृष्ण 🪈',
            'ॐ नमो नारायणाय 🐚',
            'ॐ शान्तिः शान्तिः शान्तिः 🪷'
        ]
    },
    {
        id: 'shiva',
        label: 'शिव (Shiva)',
        chants: [
            'हर हर महादेव 🔱',
            'ॐ नमः शिवाय 🕉️',
            'कर्पूरगौरं करुणावतारम् 🪔',
            'ॐ त्र्यम्बकं यजामहे सुगन्धिम् 🌿',
            'जय शम्भो 🔱'
        ]
    },
    {
        id: 'krishna',
        label: 'कृष्ण / विष्णु',
        chants: [
            'जय श्री राम 🏹',
            'राधे राधे 🪷',
            'हरे कृष्ण हरे राम 🪈',
            'ॐ नमो भगवते वासुदेवाय 🪷',
            'ॐ नमो नारायणाय 🐚'
        ]
    },
    {
        id: 'devi',
        label: 'शक्ति (Devi)',
        chants: [
            'जय माता दी 🚩',
            'सर्वमङ्गल माङ्गल्ये शिवे सर्वार्थ साधिके 🌺',
            'ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे 🔱',
            'या देवी सर्वभूतेषु मातृरूपेण संस्थिता 🪷'
        ]
    },
    {
        id: 'shanti',
        label: 'शान्ति & कल्याण',
        chants: [
            'ॐ शान्तिः शान्तिः शान्तिः 🕉️',
            'सर्वे भवन्तु सुखिनः 🪷',
            'लोकाः समस्ताः सुखिनो भवन्तु 🙏',
            'असतो मा सद्गमय 🪔'
        ]
    }
];

const ROOM_MANTRAS: Record<number, { shloka: string; translation: string; deity: string }> = {
    1: {
        shloka: 'ॐ असतो मा सद्गमय । तमसो मा ज्योतिर्गमय । मृत्योर्मा अमृतं गमय ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',
        translation: 'Lead us from the unreal to the Real, from darkness to divine Light, from mortality to Immortality.',
        deity: 'सर्वेश्वर (Supreme Divinity)'
    },
    2: {
        shloka: 'योगेन चित्तस्य पदेन वाचां मलं शरीरस्य च वैद्यकेन । योऽपाकरोत्प्रवरं मुनीनां पतञ्जलिं प्राञ्जलिरानतोऽस्मि ॥',
        translation: 'Salutations to sage Patanjali, who purified mind through Yoga, speech through grammar, and body through medicine.',
        deity: 'सद्गुरु पतञ्जलि (Yoga Sadhana)'
    },
    3: {
        shloka: 'हरे राम हरे राम राम राम हरे हरे । हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे ॥',
        translation: 'The sacred Maha-Mantra: Purifier of inner consciousness and fountain of transcendental Bhakti.',
        deity: 'श्री राधा-कृष्ण (Bhakti Sangeet)'
    },
    4: {
        shloka: 'न हि ज्ञानेन सदृशं पवित्रमिह विद्यते । तत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति ॥',
        translation: 'In this world there is nothing so sanctifying as supreme knowledge (Bhagavad Gita 4.38).',
        deity: 'श्री वेदव्यास (Scripture Study)'
    },
    5: {
        shloka: 'गावो ममाग्रतो नित्यं गावः पृष्ठत एव च । गावो मे हृदये सन्तु गवां मध्ये वसाम्यहम् ॥',
        translation: 'May Gau Mata reside before me, behind me, and within my heart forever.',
        deity: 'कामधेनु (Gau Seva)'
    },
    6: {
        shloka: 'धर्मो रक्षति रक्षितः । धर्म एव हतो हन्ति तस्माद्धर्मो न हन्तव्यः ॥',
        translation: 'Dharma protects those who uphold Dharma. Sacred Mandir restoration is eternal civilizational duty.',
        deity: 'धर्म रक्षक (Temple Rebuilding)'
    }
};

const DEFAULT_MANTRA = {
    shloka: 'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥',
    translation: 'May the Divine Solar Light inspire and illuminate our inner intellect toward truth and devotion.',
    deity: 'दिव्य सत्संग मण्डलम्'
};

const getVedicPeriod = (isoString: string) => {
    try {
        const date = new Date(isoString);
        const h = date.getHours();
        if (h >= 4 && h < 6) return 'ब्रह्ममुहूर्त';
        if (h >= 6 && h < 12) return 'प्रातःकाल';
        if (h >= 12 && h < 16) return 'मध्याह्न';
        if (h >= 16 && h < 19) return 'सन्ध्याकाल';
        return 'रात्रि';
    } catch {
        return '';
    }
};

export const ChatRoom = ({ roomId, t }: ChatRoomProps) => {
    const [room, setRoom] = useState<ChatRoomType | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [showMembers, setShowMembers] = useState(false);
    const [activeReactionMsgId, setActiveReactionMsgId] = useState<number | string | null>(null);
    const [replyingTo, setReplyingTo] = useState<{ id: number | string; userName: string; text: string } | null>(null);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);

    // Devotional State
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [isDiyaLit, setIsDiyaLit] = useState(false);
    const [petals, setPetals] = useState<Array<{ id: number; left: number; duration: number; delay: number; symbol: string; size: number }>>([]);
    const [selectedChantCat, setSelectedChantCat] = useState('all');

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lastMessageIdRef = useRef<string | number | null>(null);
    const typingTimeoutRef = useRef<any>(null);

    // Track latest message ID for incremental polling
    const updateLastMessageId = useCallback((msgs: ChatMessage[]) => {
        if (msgs.length > 0) lastMessageIdRef.current = msgs[msgs.length - 1].id;
    }, []);

    useEffect(() => {
        let isCancelled = false;
        lastMessageIdRef.current = null;
        setOnlineUsers([]);

        // 1. Initialize Real-Time WebSocket Connection
        wsClient.connect(currentUser?.token);
        wsClient.joinRoom(roomId);

        const unsubMsg = wsClient.onMessage((msg) => {
            if (msg.roomId === roomId && !isCancelled) {
                setMessages(prev => {
                    const exists = prev.some(m => String(m.id) === String(msg.id));
                    if (exists) return prev;
                    return [...prev, msg];
                });
                updateLastMessageId([msg]);
            }
        });

        const unsubReaction = wsClient.onReaction((msgId, reactions) => {
            if (!isCancelled) {
                setMessages(prev => prev.map(m => String(m.id) === String(msgId) ? { ...m, reactions } : m));
            }
        });

        const unsubTyping = wsClient.onTyping((userId, userName, isTyping) => {
            if (userId !== currentUser?.id && !isCancelled) {
                setTypingUsers(prev => {
                    if (isTyping && !prev.includes(userName)) return [...prev, userName];
                    if (!isTyping) return prev.filter(u => u !== userName);
                    return prev;
                });
            }
        });

        const refreshPresence = async () => {
            if (!currentUser?.token) return;
            const online = await api.sendPresenceHeartbeat(roomId, currentUser.token);
            if (!isCancelled) setOnlineUsers(online);
        };
        const unsubPresence = wsClient.onPresence(() => { void refreshPresence(); });
        const presenceInterval = setInterval(refreshPresence, 15000);

        // 2. Initial Data fetch via HTTP
        const fetchInitialData = async () => {
            setIsLoading(true);
            setLoadFailed(false);
            try {
                const [rooms, initialMsgs] = await Promise.all([
                    api.getChatRooms(),
                    api.getChatMessages(roomId),
                ]);

                if (isCancelled) return;

                const currentRoom = rooms.find(r => r.id === roomId);
                if (currentRoom) setRoom(currentRoom);
                else addToast("Chat circle not found.", 'error');

                setMessages(previous => {
                    const received = new Map(initialMsgs.map(message => [String(message.id), message]));
                    for (const message of previous) received.set(String(message.id), message);
                    return Array.from(received.values()).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
                });
                updateLastMessageId(initialMsgs);

                if (currentUser?.token) {
                    const online = await api.sendPresenceHeartbeat(roomId, currentUser.token);
                    if (!isCancelled) setOnlineUsers(online);
                }
            } catch {
                if (!isCancelled) setLoadFailed(true);
            } finally {
                if (!isCancelled) setIsLoading(false);
            }
        };

        fetchInitialData();

        // 3. Resilient Fallback Polling
        const pollInterval = setInterval(async () => {
            if (document.hidden || wsClient.isConnected()) return;
            try {
                const newMsgs = lastMessageIdRef.current === null
                    ? await api.getChatMessages(roomId)
                    : await api.getNewMessagesSince(roomId, lastMessageIdRef.current);
                if (!isCancelled && newMsgs.length > 0) {
                    setMessages(prev => {
                        const existingIds = new Set(prev.map(m => String(m.id)));
                        const trulyNew = newMsgs.filter(m => !existingIds.has(String(m.id)));
                        if (trulyNew.length === 0) return prev;
                        updateLastMessageId(trulyNew);
                        return [...prev, ...trulyNew];
                    });
                }
            } catch { /* Silent */ }
        }, 4000);

        return () => {
            isCancelled = true;
            unsubMsg();
            unsubReaction();
            unsubTyping();
            unsubPresence();
            clearInterval(pollInterval);
            clearInterval(presenceInterval);
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
            wsClient.leaveRoom(roomId);
            if (currentUser?.token) {
                api.leaveRoom(roomId, currentUser.token);
            }
        };
    }, [roomId, addToast, currentUser?.token, updateLastMessageId, loadAttempt]);

    useEffect(() => {
        const container = chatContainerRef.current;
        if (container) {
            const isScrolledNearBottom = container.scrollHeight - container.clientHeight <= container.scrollTop + 300;
            if (isScrolledNearBottom) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages]);

    // ── Devotional Sound & Visual Actions ──

    const handleRingBell = () => {
        templeAudio.playTempleBell();
        setIsBellRinging(true);
        setTimeout(() => setIsBellRinging(false), 1200);
        addToast('🔔 घण्टानाद गुंजितम् — Sacred Temple Bell resonated across the circle!', 'info');
    };

    const handleOfferDiya = () => {
        templeAudio.playDiyaLight();
        setIsDiyaLit(true);
        setTimeout(() => setIsDiyaLit(false), 6000);
        addToast('🪔 दीपज्योतिः नमस्तुते — Sacred Aarti Deepam offered to the circle!', 'success');
    };

    const handleOfferFlowers = () => {
        templeAudio.playDiyaLight();
        const symbols = ['🪷', '🌸', '🌼', '🌺', '🍃'];
        const newPetals = Array.from({ length: 24 }, (_, i) => ({
            id: Date.now() + i,
            left: Math.random() * 90 + 5,
            duration: 3 + Math.random() * 2,
            delay: Math.random() * 0.8,
            symbol: symbols[Math.floor(Math.random() * symbols.length)],
            size: 18 + Math.floor(Math.random() * 16)
        }));
        setPetals(newPetals);
        setTimeout(() => setPetals([]), 5500);
        addToast('🪷 पुष्पाञ्जलि समर्पयामि — Fresh sacred flowers showered with reverence!', 'success');
    };

    const handleSendMessage = async (textToSend?: string) => {
        const text = (textToSend || newMessage).trim();
        if (!text || isSending) return;

        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to chant and converse in this sacred circle.', 'info');
            return;
        }

        setIsSending(true);

        try {
            const saved = await api.postChatMessage(roomId, text, currentUser, replyingTo);
            setMessages(previous => previous.some(message => String(message.id) === String(saved.id))
                ? previous : [...previous, saved]);
            setNewMessage('');
            setReplyingTo(null);
        } catch (error) {
            addToast(error instanceof Error ? error.message : "Failed to send message.", 'error');

        } finally {
            setIsSending(false);
            if (inputRef.current) inputRef.current.focus();
        }
    };

    const handleToggleReaction = async (messageId: number | string, emoji: string) => {
        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to react to messages.', 'info');
            return;
        }

        setActiveReactionMsgId(null);

        try {
            const reactions = await api.toggleMessageReaction(roomId, messageId, emoji, currentUser.token || '');
            setMessages(previous => previous.map(message =>
                String(message.id) === String(messageId) ? { ...message, reactions } : message));
        } catch (error) {
            addToast(error instanceof Error ? error.message : 'Could not update the reaction.', 'error');
        }
    };

    const handleReplyClick = (msg: ChatMessage) => {
        setReplyingTo({
            id: msg.id,
            userName: msg.userName,
            text: msg.text.slice(0, 100)
        });
        if (inputRef.current) inputRef.current.focus();
    };

    const onBack = () => { window.location.hash = '#/satsang'; };

    const formatTimestamp = (isoString: string) => {
        return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDateSeparator = (isoString: string) => {
        const date = new Date(isoString);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
        return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-full min-h-[60vh] bg-[#FAF5ED]">
                <DharmaLoader text="Entering Sacred Satsang Circle..." subtext="प्रविशामि सत्संग संगमम्..." />
            </div>
        );
    }

    if (loadFailed) {
        return (
            <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
                <h2 className="text-xl font-bold">Could not open this circle</h2>
                <button type="button" onClick={() => setLoadAttempt(attempt => attempt + 1)} className="min-h-11 rounded-full bg-[#6B1717] px-5 text-sm font-semibold text-white">
                    Try again
                </button>
                <button type="button" onClick={onBack} className="min-h-11 underline">Back to Satsang</button>
            </div>
        );
    }

    if (!room) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-[#FAF5ED] p-8">
                <div className="w-20 h-20 bg-[#6B1717]/10 rounded-full flex items-center justify-center mb-6 border border-[#6B1717]/20">
                    <Icon name="x" className="w-10 h-10 text-[#6B1717]" />
                </div>
                <p className="text-xl text-[#3B0F0F] font-serif font-bold mb-2">Sacred Circle Not Found</p>
                <p className="text-[#7A6B58] text-sm mb-6">This satsang circle may have been archived.</p>
                <button onClick={onBack} className="px-6 py-2.5 bg-[#6B1717] text-white font-bold rounded-full hover:bg-[#8B2500] transition-colors text-sm shadow-md cursor-pointer">
                    Back to Satsang Hub
                </button>
            </div>
        );
    }

    const roomName = t[room.name as keyof I18nContent] || room.name;
    const roomDesc = t[room.description as keyof I18nContent] || room.description;
    const currentMantra = ROOM_MANTRAS[roomId] || DEFAULT_MANTRA;
    const activeChants = CHANT_CATEGORIES.find(c => c.id === selectedChantCat)?.chants || CHANT_CATEGORIES[0].chants;

    let lastDate = '';

    return (
        <div className="h-full flex flex-col bg-[#FAF5ED] relative overflow-hidden select-text">
            {/* Ambient Spiritual Wallpaper Texture */}
            <div
                className="absolute inset-0 opacity-[0.035] pointer-events-none bg-repeat"
                style={{ backgroundImage: `radial-gradient(#D4AF37 1.5px, transparent 1.5px)`, backgroundSize: '24px 24px' }}
            />

            {/* Sacred Diya Glow Halo Overlay (When user lights Diya) */}
            {isDiyaLit && (
                <div className="absolute inset-0 bg-radial from-amber-400/20 via-orange-400/5 to-transparent pointer-events-none animate-pulse z-30 transition-opacity duration-1000" />
            )}

            {/* Falling Sacred Petals (Pushpanjali Overlay) */}
            {petals.length > 0 && (
                <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
                    {petals.map(p => (
                        <span
                            key={p.id}
                            className="absolute block animate-fall opacity-90 drop-shadow-sm select-none"
                            style={{
                                left: `${p.left}%`,
                                top: '-40px',
                                fontSize: `${p.size}px`,
                                animationDuration: `${p.duration}s`,
                                animationDelay: `${p.delay}s`,
                                animationTimingFunction: 'ease-in-out',
                                animationIterationCount: 1,
                            }}
                        >
                            {p.symbol}
                        </span>
                    ))}
                </div>
            )}

            {/* Header: Sacred Temple Altar Style */}
            <header className="flex-shrink-0 relative z-20 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8DFC9] px-4 py-3 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-[#FAF5ED] rounded-xl transition-colors border border-transparent hover:border-[#E8DFC9] cursor-pointer"
                            title="Back to Satsang"
                        >
                            <Icon name="arrow-left" className="w-5 h-5 text-[#6B1717]" />
                        </button>

                        <div className="relative">
                            <div className="w-10 h-10 bg-[#FAF5ED] rounded-2xl flex items-center justify-center border border-[#D4AF37]/50 shadow-xs">
                                <Icon name={room.icon} className="w-5 h-5 text-[#6B1717]" />
                            </div>
                            <span className="absolute -bottom-1 -right-1 text-[10px] bg-[#6B1717] text-amber-200 px-1 rounded-full font-serif font-bold border border-amber-300">
                                ॐ
                            </span>
                        </div>

                        <div>
                            <h1 className="text-sm sm:text-base font-serif font-bold text-[#3B0F0F] leading-tight flex items-center gap-1.5">
                                <span className="text-[#D4AF37] text-xs">॥</span>
                                <span>{roomName}</span>
                                <span className="text-[#D4AF37] text-xs">॥</span>
                            </h1>
                            <p className="text-[11px] text-[#7A6B58] leading-tight mt-0.5 max-w-[160px] sm:max-w-md truncate">
                                {roomDesc}
                            </p>
                        </div>
                    </div>

                    {/* Altar Offerings Quick Bar in Header */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                        {/* Ring Temple Bell */}
                        <button
                            onClick={handleRingBell}
                            className="p-2 rounded-full border border-amber-300/60 bg-[#FFFDF9] hover:bg-amber-50 text-[#8B2500] shadow-xs transition-all duration-300 cursor-pointer flex items-center gap-1 relative hover:scale-105 active:scale-95"
                            title="Ring Temple Bell (घण्टानाद)"
                        >
                            {isBellRinging && (
                                <span className="absolute -inset-1 rounded-full border border-amber-400 animate-bell-resonance pointer-events-none" />
                            )}
                            <span className={`text-sm inline-block ${isBellRinging ? 'animate-bell-ring' : ''}`}>🔔</span>
                            <span className="hidden sm:inline text-[11px] font-serif font-bold text-[#6B1717]">घण्टा</span>
                        </button>

                        {/* Light Diya */}
                        <button
                            onClick={handleOfferDiya}
                            className="p-2 rounded-full border border-amber-300/60 bg-[#FFFDF9] hover:bg-amber-50 text-[#8B2500] shadow-xs transition-all duration-300 cursor-pointer flex items-center gap-1 relative hover:scale-105 active:scale-95"
                            title="Offer Aarti Diya (दीपदान)"
                        >
                            {isDiyaLit && (
                                <span className="absolute -inset-1.5 rounded-full animate-aarti-aura pointer-events-none" />
                            )}
                            <span className={`text-sm inline-block ${isDiyaLit ? 'animate-diya-bloom' : 'animate-diya-flame'}`}>🪔</span>
                            <span className="hidden sm:inline text-[11px] font-serif font-bold text-[#6B1717]">दीप</span>
                        </button>

                        {/* Shower Flowers */}
                        <button
                            onClick={handleOfferFlowers}
                            className="p-2 rounded-full border border-amber-300/60 bg-[#FFFDF9] hover:bg-amber-50 text-[#8B2500] shadow-xs hover:scale-105 transition-all duration-300 cursor-pointer flex items-center gap-1"
                            title="Offer Pushpanjali (पुष्पाञ्जलि)"
                        >
                            <span className="text-sm">🪷</span>
                            <span className="hidden sm:inline text-[11px] font-serif font-bold text-[#6B1717]">पुष्प</span>
                        </button>

                        {/* Devotees Online Counter */}
                        <button
                            onClick={() => setShowMembers(!showMembers)}
                            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#FAF5ED] hover:bg-[#F3ECE0] rounded-full border border-[#E8DFC9] transition-all cursor-pointer shadow-xs ml-1"
                        >
                            <div className="flex -space-x-1.5">
                                {onlineUsers.slice(0, 2).map(u => (
                                    <img
                                        key={u.id}
                                        src={u.avatarUrl || PLACEHOLDER_IMAGE_URL}
                                        alt={u.name}
                                        className="w-5 h-5 rounded-full border-2 border-[#FFFDF9] object-cover"
                                    />
                                ))}
                            </div>
                            <span className="text-[11px] sm:text-xs text-[#2D5A27] font-semibold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {onlineUsers.length}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Online Devotees Dropdown */}
                {showMembers && (
                    <div className="mt-3 pt-3 border-t border-[#E8DFC9] animate-fade-in">
                        <p className="text-[10px] uppercase tracking-widest text-[#8C7A6B] mb-2 font-serif font-semibold">
                            Devotees present in this Sacred Circle ({onlineUsers.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {onlineUsers.map(u => (
                                <div
                                    key={u.id}
                                    className="flex items-center gap-1.5 px-3 py-1 bg-[#FFFDF9] rounded-full border border-[#E8DFC9] shadow-2xs"
                                >
                                    <img src={u.avatarUrl || PLACEHOLDER_IMAGE_URL} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                                    <span className="text-xs text-[#3B0F0F] font-medium">{u.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </header>

            {/* Messages & Altar Scroll Area */}
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto px-4 py-4 space-y-2 relative z-10">
                {/* When No Messages: Render the Deeply Devotional Garbhagriha Altar */}
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4 py-8 animate-fade-in">
                        {/* Sacred Mandir Altar Box */}
                        <div className="relative max-w-xl w-full bg-gradient-to-b from-[#FFFDF9] via-[#FAF5ED] to-[#FFFDF9] rounded-3xl border-2 border-[#D4AF37]/50 p-6 sm:p-8 shadow-xl">
                            {/* Decorative Corner Filigrees */}
                            <div className="absolute top-3 left-3 text-amber-500/70 text-xs select-none">⚜</div>
                            <div className="absolute top-3 right-3 text-amber-500/70 text-xs select-none">⚜</div>
                            <div className="absolute bottom-3 left-3 text-amber-500/70 text-xs select-none">⚜</div>
                            <div className="absolute bottom-3 right-3 text-amber-500/70 text-xs select-none">⚜</div>

                            {/* Ornate Living Diya Flame Altar Centerpiece */}
                            <div className="relative w-28 h-28 mx-auto mb-4 flex items-center justify-center">
                                {/* Golden Radiance Breathing Rings */}
                                <div className={`absolute inset-0 rounded-full bg-amber-400/20 blur-xl transition-all duration-700 pointer-events-none ${isDiyaLit ? 'scale-150 bg-amber-400/40 blur-2xl' : 'animate-pulse'}`} />
                                {isDiyaLit && (
                                    <div className="absolute -inset-4 rounded-full animate-aarti-aura pointer-events-none" />
                                )}
                                <div className="absolute -inset-2 rounded-full border border-amber-400/30 animate-spin-slow pointer-events-none" />

                                {/* Traditional Brass Diya SVG */}
                                <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-md overflow-visible">
                                    {/* Diya Base / Bowl */}
                                    <ellipse cx="50" cy="72" rx="36" ry="14" fill="#D4AF37" stroke="#8B6914" strokeWidth="2" />
                                    <ellipse cx="50" cy="70" rx="32" ry="10" fill="#B8860B" />
                                    <path d="M 20 68 Q 50 82 80 68 Q 50 90 20 68" fill="#8B5A2B" />
                                    {/* Oil Surface */}
                                    <ellipse cx="50" cy="69" rx="26" ry="6" fill="#DAA520" />
                                    {/* Wick */}
                                    <line x1="50" y1="68" x2="50" y2="52" stroke="#4A2E12" strokeWidth="3" strokeLinecap="round" />
                                    {/* Living Aarti Flame with Organic Flickering Animation */}
                                    <g className={isDiyaLit ? 'animate-diya-bloom origin-bottom' : 'animate-diya-flame origin-bottom'}>
                                        <path
                                            d="M 50 18 Q 36 40 46 54 Q 50 58 54 54 Q 64 40 50 18 Z"
                                            fill="url(#flameGradient)"
                                        />
                                        <path
                                            d="M 50 28 Q 43 43 48 52 Q 50 54 52 52 Q 57 43 50 28 Z"
                                            fill="#FFFBE8"
                                            className="opacity-95"
                                        />
                                        {/* Golden Aura Bindu inside flame */}
                                        <circle cx="50" cy="46" r="3" fill="#FFFFFF" />
                                    </g>
                                    <defs>
                                        <radialGradient id="flameGradient" cx="50%" cy="80%" r="70%">
                                            <stop offset="0%" stopColor="#FFF785" />
                                            <stop offset="35%" stopColor="#FFA500" />
                                            <stop offset="85%" stopColor="#FF4500" />
                                            <stop offset="100%" stopColor="transparent" />
                                        </radialGradient>
                                    </defs>
                                </svg>
                            </div>

                            {/* Sanctum Subtitle */}
                            <span className="text-[11px] font-serif uppercase tracking-widest text-[#8C6D53] font-bold bg-[#FAF5ED] px-3.5 py-1 rounded-full border border-[#E8DFC9] inline-block mb-3">
                                ॥ {currentMantra.deity} ॥
                            </span>

                            {/* Sacred Sanskrit Shloka */}
                            <p className="font-serif font-bold text-lg sm:text-xl text-[#3B0F0F] leading-relaxed mb-2 px-2">
                                {currentMantra.shloka}
                            </p>

                            {/* English Spiritual Translation */}
                            <p className="text-xs sm:text-sm text-[#7A5B43] font-serif italic max-w-md mx-auto mb-6 leading-relaxed">
                                "{currentMantra.translation}"
                            </p>

                            {/* Interactive Sacred Altar Offerings */}
                            <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-[#E8DFC9]/80 mb-6">
                                <button
                                    onClick={handleRingBell}
                                    className="px-4 py-2 rounded-full bg-[#FFFDF9] hover:bg-amber-50 border border-amber-300/80 text-[#6B1717] font-serif font-bold text-xs shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
                                >
                                    <span className="text-base">🔔</span>
                                    <span>घण्टा वादनम् (Ring Bell)</span>
                                </button>

                                <button
                                    onClick={handleOfferDiya}
                                    className="px-4 py-2 rounded-full bg-[#FFFDF9] hover:bg-amber-50 border border-amber-300/80 text-[#6B1717] font-serif font-bold text-xs shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
                                >
                                    <span className="text-base">🪔</span>
                                    <span>दीपदानम् (Offer Aarti)</span>
                                </button>

                                <button
                                    onClick={handleOfferFlowers}
                                    className="px-4 py-2 rounded-full bg-[#FFFDF9] hover:bg-amber-50 border border-amber-300/80 text-[#6B1717] font-serif font-bold text-xs shadow-xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
                                >
                                    <span className="text-base">🪷</span>
                                    <span>पुष्पाञ्जलि (Offer Lotus)</span>
                                </button>
                            </div>

                            {/* Opening Vedic Chants on Altar */}
                            <div>
                                <p className="text-[11px] font-serif text-[#8C6D53] uppercase tracking-wider font-semibold mb-2">
                                    Awaken this Sacred Circle with an Auspicious Chant:
                                </p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {['हर हर महादेव 🔱', 'जय श्री राम 🏹', 'राधे राधे 🪷', 'ॐ नमः शिवाय 🕉️', 'ॐ शान्तिः 🪷'].map(chant => (
                                        <button
                                            key={chant}
                                            onClick={() => handleSendMessage(chant)}
                                            className="px-3 py-1.5 rounded-full bg-white hover:bg-[#6B1717] text-[#5C3A21] hover:text-white border border-[#E8DFC9] hover:border-[#6B1717] font-serif text-xs font-semibold shadow-2xs hover:shadow transition-all cursor-pointer"
                                        >
                                            {chant}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Messages Stream */}
                {messages.map((msg, idx) => {
                    const isOwn = msg.userId === currentUser?.id;
                    const currentDate = formatDateSeparator(msg.timestamp);
                    const showDateSep = currentDate !== lastDate;
                    if (showDateSep) lastDate = currentDate;

                    const prevMsg = idx > 0 ? messages[idx - 1] : null;
                    const isGrouped = prevMsg && prevMsg.userId === msg.userId && !showDateSep;
                    const avatarUrl = msg.userAvatar || PLACEHOLDER_IMAGE_URL;

                    const reactions = msg.reactions || {};
                    const reactionEntries = Object.entries(reactions).filter(([_, users]) => users && users.length > 0);
                    const vedicPeriod = getVedicPeriod(msg.timestamp);

                    return (
                        <React.Fragment key={msg.id}>
                            {showDateSep && (
                                <div className="flex items-center gap-3 py-3">
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                    <span className="text-[10px] font-serif tracking-widest text-[#8C7A6B] uppercase font-semibold bg-[#FAF5ED] px-3.5 py-1 rounded-full border border-[#E8DFC9] flex items-center gap-1.5">
                                        <span className="text-amber-500">ॐ</span>
                                        <span>{currentDate}</span>
                                        <span className="text-amber-500">ॐ</span>
                                    </span>
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                </div>
                            )}

                            <div className={`group relative flex items-end gap-2.5 ${isGrouped ? 'mt-0.5' : 'mt-3'} ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                {/* Avatar for others */}
                                {!isOwn && (
                                    <div className={`flex-shrink-0 ${isGrouped ? 'invisible' : ''}`}>
                                        <img src={avatarUrl} alt={msg.userName} className="w-8 h-8 rounded-full object-cover border border-[#E8DFC9] shadow-xs" />
                                    </div>
                                )}

                                <div className={`relative max-w-[85%] sm:max-w-md ${isOwn ? 'order-1' : 'order-2'}`}>
                                    {/* Author Name + Auspicious Symbol */}
                                    {!isOwn && !isGrouped && (
                                        <p className="text-[11px] font-bold text-[#6B1717] mb-0.5 ml-2 font-serif flex items-center gap-1">
                                            <span className="text-amber-600 text-[10px]">॥ श्री ॥</span>
                                            <span>{msg.userName}</span>
                                        </p>
                                    )}

                                    {/* Sacred Message Bubble */}
                                    <div
                                        className={`relative px-4 py-2.5 transition-all shadow-xs border ${
                                            isOwn
                                                ? 'bg-[#6B1717] text-white rounded-2xl rounded-br-2xs border-[#851D1D]'
                                                : 'bg-[#FFFDF9] text-[#3B0F0F] rounded-2xl rounded-bl-2xs border-[#E8DFC9]'
                                        }`}
                                    >
                                        {/* Quoted Message / Reply Preview Banner */}
                                        {msg.replyTo && (
                                            <div className={`mb-2 pl-2.5 py-1 rounded-lg text-xs border-l-4 leading-tight ${
                                                isOwn
                                                    ? 'bg-black/20 border-[#D4AF37] text-stone-200'
                                                    : 'bg-[#FAF5ED] border-[#6B1717] text-[#5C3A21]'
                                            }`}>
                                                <p className="font-bold text-[11px] text-[#D4AF37]">{msg.replyTo.userName}</p>
                                                <p className="truncate line-clamp-1 italic">{msg.replyTo.text}</p>
                                            </div>
                                        )}

                                        <p className="text-sm leading-relaxed whitespace-pre-wrap select-text">{msg.text}</p>

                                        {/* Vedic Sandhya Period + Timestamp + Auspicious Ticks */}
                                        <div className={`flex items-center justify-end gap-1.5 text-[10px] mt-1 ${isOwn ? 'text-stone-300' : 'text-[#8C7A6B]'}`}>
                                            {vedicPeriod && (
                                                <span className="font-serif italic opacity-75">{vedicPeriod}</span>
                                            )}
                                            <span>•</span>
                                            <span>{formatTimestamp(msg.timestamp)}</span>
                                            {isOwn && (
                                                <span className="text-[#D4AF37] font-bold" title="Delivered to Satsang">✓✓</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Sacred Reaction Badges Pill */}
                                    {reactionEntries.length > 0 && (
                                        <div className={`flex flex-wrap gap-1 mt-1 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                            {reactionEntries.map(([emoji, users]) => {
                                                const hasReacted = currentUser && users.includes(currentUser.id);
                                                return (
                                                    <button
                                                        key={emoji}
                                                        onClick={() => handleToggleReaction(msg.id, emoji)}
                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition-all cursor-pointer ${
                                                            hasReacted
                                                                ? 'bg-[#6B1717]/10 border-[#6B1717] text-[#6B1717] font-bold scale-105'
                                                                : 'bg-[#FFFDF9] border-[#E8DFC9] text-[#5C3A21] hover:bg-[#FAF5ED]'
                                                        }`}
                                                    >
                                                        <span>{emoji}</span>
                                                        <span className="text-[10px] font-semibold">{users.length}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Hover Action Bar: Reply & Sacred Reactions */}
                                    <div className={`absolute top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 z-30 ${
                                        isOwn ? '-left-20' : '-right-20'
                                    }`}>
                                        <button
                                            onClick={() => handleReplyClick(msg)}
                                            className="p-1.5 bg-[#FFFDF9] hover:bg-[#FAF5ED] text-[#6B1717] rounded-full shadow-md border border-[#E8DFC9] transition-transform hover:scale-110 cursor-pointer"
                                            title="Reply in thread"
                                        >
                                            <Icon name="chat" className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                            onClick={() => setActiveReactionMsgId(activeReactionMsgId === msg.id ? null : msg.id)}
                                            className="p-1.5 bg-[#FFFDF9] hover:bg-[#FAF5ED] text-[#D4AF37] rounded-full shadow-md border border-[#E8DFC9] transition-transform hover:scale-110 cursor-pointer"
                                            title="Add Sacred Reaction"
                                        >
                                            <span>🙏</span>
                                        </button>
                                    </div>

                                    {/* Floating Sacred Reaction Picker */}
                                    {activeReactionMsgId === msg.id && (
                                        <div className={`absolute -top-10 bg-[#FFFDF9] px-2.5 py-1 rounded-full shadow-lg border border-[#D4AF37]/60 flex items-center gap-1.5 z-40 animate-fade-in ${
                                            isOwn ? 'right-0' : 'left-0'
                                        }`}>
                                            {SACRED_REACTIONS.map(emoji => (
                                                <button
                                                    key={emoji}
                                                    onClick={() => handleToggleReaction(msg.id, emoji)}
                                                    className="w-7 h-7 flex items-center justify-center hover:scale-130 transition-transform text-sm cursor-pointer"
                                                >
                                                    {emoji}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Avatar for self */}
                                {isOwn && (
                                    <div className={`flex-shrink-0 order-2 ${isGrouped ? 'invisible' : ''}`}>
                                        <img
                                            src={currentUser?.avatarUrl || PLACEHOLDER_IMAGE_URL}
                                            alt={currentUser?.name}
                                            className="w-8 h-8 rounded-full object-cover border-2 border-[#6B1717]/40 shadow-xs"
                                        />
                                    </div>
                                )}
                            </div>
                        </React.Fragment>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Sacred Input & Chants Footer */}
            <div className="flex-shrink-0 relative z-20 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E8DFC9] p-3 sm:p-4 shadow-sm">
                {/* Replying-To Quote Preview Banner */}
                {replyingTo && (
                    <div className="mb-2 p-2 px-3 bg-[#FAF5ED] rounded-xl border border-[#D4AF37]/50 flex items-center justify-between text-xs animate-fade-in">
                        <div className="border-l-4 border-[#6B1717] pl-2 text-left">
                            <span className="font-serif font-bold text-[#6B1717] block">Replying to {replyingTo.userName}</span>
                            <span className="text-[#7A5B43] line-clamp-1 italic">{replyingTo.text}</span>
                        </div>
                        <button
                            onClick={() => setReplyingTo(null)}
                            className="p-1 hover:bg-[#E8DFC9] rounded-full text-[#7A5B43] transition-colors cursor-pointer"
                            title="Cancel reply"
                        >
                            <Icon name="x" className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}

                {/* Live Typing Indicator */}
                {typingUsers.length > 0 && (
                    <div className="mb-2 px-3 py-1 bg-[#FAF5ED] rounded-xl text-xs text-[#6B1717] font-serif flex items-center gap-2 animate-fade-in border border-[#E8DFC9]">
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6B1717] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6B1717]"></span>
                        </span>
                        <span className="italic">{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing sacred thoughts...</span>
                    </div>
                )}

                {/* Vedic Quick Chants Categories & Pills */}
                <div className="mb-2">
                    {/* Category Selector Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1.5 mb-1.5">
                        {CHANT_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                type="button"
                                onClick={() => setSelectedChantCat(cat.id)}
                                className={`text-[10px] font-serif font-bold whitespace-nowrap px-2.5 py-0.5 rounded-full border transition-all cursor-pointer ${
                                    selectedChantCat === cat.id
                                        ? 'bg-[#6B1717] text-white border-[#6B1717]'
                                        : 'bg-[#FFFDF9] text-[#7A5B43] border-[#E8DFC9] hover:border-[#D4AF37]'
                                }`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>

                    {/* Chants Scroll Row */}
                    <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                        <span className="text-[10px] uppercase font-serif font-bold tracking-wider text-[#D4AF37] whitespace-nowrap pl-1">
                            Chant:
                        </span>
                        {activeChants.map((chant) => (
                            <button
                                key={chant}
                                type="button"
                                onClick={() => handleSendMessage(chant)}
                                className="text-xs font-serif whitespace-nowrap px-3 py-1 rounded-full bg-[#FAF5ED] hover:bg-[#6B1717] text-[#5C3A21] hover:text-white border border-[#E8DFC9] hover:border-[#6B1717] transition-all duration-300 cursor-pointer shadow-2xs"
                            >
                                {chant}
                            </button>
                        ))}
                    </div>
                </div>

                {!currentUser ? (
                    <div className="text-center py-2.5 bg-gradient-to-r from-[#FAF5ED] via-[#FFFDF9] to-[#FAF5ED] rounded-2xl border border-[#D4AF37]/50 p-3 shadow-2xs">
                        <p className="text-[#5C3A21] text-xs sm:text-sm font-serif">
                            <span className="text-[#D4AF37] font-bold mr-1">ॐ</span>
                            <button onClick={() => openModal('login')} className="text-[#6B1717] font-bold hover:underline cursor-pointer">
                                Sign in
                            </button>
                            {' '}to offer chants, light holy deepam, and converse with fellow devotees in this sacred circle.
                        </p>
                    </div>
                ) : (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSendMessage();
                        }}
                        className="flex items-center gap-2.5"
                    >
                        <div className="flex-grow relative">
                            <input
                                ref={inputRef}
                                type="text"
                                value={newMessage}
                                onChange={(e) => {
                                    setNewMessage(e.target.value);
                                    wsClient.sendTyping(true);
                                    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                                    typingTimeoutRef.current = setTimeout(() => {
                                        wsClient.sendTyping(false);
                                    }, 2000);
                                }}
                                placeholder="Share a sacred mantra, spiritual reflection, or question..."
                                className="w-full px-4 py-3 bg-[#FAF5ED] border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#6B1717]/20 focus:border-[#6B1717] focus:bg-[#FFFDF9] outline-none transition-all text-[#3B0F0F] placeholder:text-[#8C7A6B] text-sm shadow-inner"
                                disabled={isSending}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSending || !newMessage.trim()}
                            className="flex-shrink-0 w-11 h-11 bg-[#6B1717] hover:bg-[#8B2500] text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-md hover:-translate-y-0.5 disabled:opacity-30 disabled:hover:shadow-none disabled:hover:translate-y-0 active:scale-95 cursor-pointer"
                            title="Send Sacred Message"
                        >
                            <Icon name="play" className="w-4 h-4 rotate-90 ml-0.5" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};
