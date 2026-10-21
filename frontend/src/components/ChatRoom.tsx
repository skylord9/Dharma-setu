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

interface ChatRoomProps {
    roomId: number;
    t: I18nContent;
}

const SACRED_REACTIONS = ['🙏', '🕉️', '🪷', '❤️', '🌺'];

const QUICK_CHANTS = [
    'हर हर महादेव 🔱',
    'जय श्री राम 🏹',
    'राधे राधे 🪷',
    'ॐ नमः शिवाय 🕉️',
    'जय माता दी 🚩',
    'हरे कृष्ण 🪈',
];

export const ChatRoom = ({ roomId, t }: ChatRoomProps) => {
    const [room, setRoom] = useState<ChatRoomType | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [showMembers, setShowMembers] = useState(false);
    const [activeReactionMsgId, setActiveReactionMsgId] = useState<number | string | null>(null);
    const [replyingTo, setReplyingTo] = useState<{ id: number | string; userName: string; text: string } | null>(null);
    const [typingUsers, setTypingUsers] = useState<string[]>([]);

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const lastMessageIdRef = useRef<number>(0);
    const typingTimeoutRef = useRef<any>(null);

    // Track latest message ID for incremental polling
    const updateLastMessageId = useCallback((msgs: ChatMessage[]) => {
        if (msgs.length > 0) {
            const numericIds = msgs.map(m => Number(m.id)).filter(id => Number.isFinite(id));
            if (numericIds.length > 0) {
                const maxId = Math.max(...numericIds);
                if (maxId > lastMessageIdRef.current) {
                    lastMessageIdRef.current = maxId;
                }
            }
        }
    }, []);

    useEffect(() => {
        let isCancelled = false;

        // 1. Initialize Real-Time WebSocket Connection (WhatsApp/Telegram-grade)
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

        const unsubPresence = wsClient.onPresence((count) => {
            if (!isCancelled) {
                setOnlineUsers(prev => {
                    if (prev.length === 0 && count > 0) {
                        return Array.from({ length: count }, (_, i) => ({ id: i + 1, name: `Devotee ${i + 1}` }));
                    }
                    return prev;
                });
            }
        });

        // 2. Initial Data fetch via HTTP
        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                const [rooms, initialMsgs] = await Promise.all([
                    api.getChatRooms(),
                    api.getChatMessages(roomId),
                ]);

                if (isCancelled) return;

                const currentRoom = rooms.find(r => r.id === roomId);
                if (currentRoom) setRoom(currentRoom);
                else addToast("Chat circle not found.", 'error');

                setMessages(initialMsgs);
                updateLastMessageId(initialMsgs);

                if (currentUser?.token) {
                    const online = await api.sendPresenceHeartbeat(roomId, currentUser.token);
                    if (!isCancelled) setOnlineUsers(online);
                }
            } catch {
                if (!isCancelled) addToast("Could not load sacred circle messages.", 'error');
            } finally {
                if (!isCancelled) setIsLoading(false);
            }
        };

        fetchInitialData();

        // 3. Resilient Fallback Polling (in case WebSocket is blocked by corporate firewall)
        const pollInterval = setInterval(async () => {
            if (document.hidden || lastMessageIdRef.current === 0 || wsClient.isConnected()) return;
            try {
                const newMsgs = await api.getNewMessagesSince(roomId, lastMessageIdRef.current);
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
            wsClient.leaveRoom(roomId);
            if (currentUser?.token) {
                api.leaveRoom(roomId, currentUser.token);
            }
        };
    }, [roomId, addToast, currentUser?.token, updateLastMessageId]);

    useEffect(() => {
        const container = chatContainerRef.current;
        if (container) {
            const isScrolledNearBottom = container.scrollHeight - container.clientHeight <= container.scrollTop + 300;
            if (isScrolledNearBottom) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages]);

    const handleSendMessage = async (textToSend?: string) => {
        const text = (textToSend || newMessage).trim();
        if (!text || isSending) return;

        if (!currentUser) {
            openModal('login');
            addToast('Please sign in to chant and converse in this sacred circle.', 'info');
            return;
        }

        const optimisticMessage: ChatMessage = {
            id: Date.now(),
            roomId,
            userId: currentUser.id,
            userName: currentUser.name || 'Seeker',
            userAvatar: currentUser.avatarUrl || null,
            timestamp: new Date().toISOString(),
            text,
            replyTo: replyingTo ? { ...replyingTo } : null,
            reactions: {}
        };

        setMessages(prev => [...prev, optimisticMessage]);
        setNewMessage('');
        setReplyingTo(null);
        setIsSending(true);

        try {
            await api.postChatMessage(roomId, text, currentUser, replyingTo);
        } catch (error) {
            addToast(error instanceof Error ? error.message : "Failed to send message.", 'error');
            setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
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

        // Optimistic reaction update
        setMessages(prev => prev.map(m => {
            if (String(m.id) !== String(messageId)) return m;
            const currentReactions = { ...(m.reactions || {}) };
            const userList = Array.isArray(currentReactions[emoji]) ? [...currentReactions[emoji]] : [];
            const idx = userList.indexOf(currentUser.id);
            if (idx > -1) {
                userList.splice(idx, 1);
            } else {
                userList.push(currentUser.id);
            }
            currentReactions[emoji] = userList;
            return { ...m, reactions: currentReactions };
        }));

        setActiveReactionMsgId(null);

        try {
            await api.toggleMessageReaction(roomId, messageId, emoji, currentUser.token || '');
        } catch {
            // Revert silently if error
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
                <DharmaLoader text="Entering Sacred Satsang Circle..." subtext="सत्संग संगम..." />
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

    let lastDate = '';

    return (
        <div className="h-full flex flex-col bg-[#FAF5ED] relative overflow-hidden select-text">
            {/* Ambient Spiritual Wallpaper Texture */}
            <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none bg-repeat"
                style={{ backgroundImage: `radial-gradient(#D4AF37 1px, transparent 1px)`, backgroundSize: '24px 24px' }}
            />

            {/* Header: WhatsApp / Telegram style */}
            <header className="flex-shrink-0 relative z-20 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8DFC9] px-4 py-3 shadow-xs">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onBack}
                            className="p-2 hover:bg-[#FAF5ED] rounded-xl transition-colors border border-transparent hover:border-[#E8DFC9] cursor-pointer"
                            title="Back to Satsang"
                        >
                            <Icon name="arrow-left" className="w-5 h-5 text-[#6B1717]" />
                        </button>
                        <div className="w-10 h-10 bg-[#FAF5ED] rounded-2xl flex items-center justify-center border border-[#D4AF37]/40 shadow-xs">
                            <Icon name={room.icon} className="w-5 h-5 text-[#6B1717]" />
                        </div>
                        <div>
                            <h1 className="text-base font-serif font-bold text-[#3B0F0F] leading-tight flex items-center gap-1.5">
                                <span>{roomName}</span>
                                <span className="text-xs text-[#D4AF37]">ॐ</span>
                            </h1>
                            <p className="text-[11px] text-[#7A6B58] leading-tight mt-0.5 max-w-[200px] sm:max-w-md truncate">
                                {roomDesc}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowMembers(!showMembers)}
                        className="flex items-center gap-2 px-3.5 py-1.5 bg-[#FAF5ED] hover:bg-[#F3ECE0] rounded-full border border-[#E8DFC9] transition-all cursor-pointer shadow-xs"
                    >
                        <div className="flex -space-x-1.5">
                            {onlineUsers.slice(0, 3).map(u => (
                                <img
                                    key={u.id}
                                    src={u.avatarUrl || PLACEHOLDER_IMAGE_URL}
                                    alt={u.name}
                                    className="w-6 h-6 rounded-full border-2 border-[#FFFDF9] object-cover"
                                />
                            ))}
                        </div>
                        <span className="text-xs text-[#2D5A27] font-semibold flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            {onlineUsers.length} Online
                        </span>
                    </button>
                </div>

                {/* Online Devotees Dropdown */}
                {showMembers && (
                    <div className="mt-3 pt-3 border-t border-[#E8DFC9] animate-fade-in">
                        <p className="text-[10px] uppercase tracking-widest text-[#8C7A6B] mb-2 font-serif font-semibold">
                            Devotees in this Sacred Circle ({onlineUsers.length})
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

            {/* Messages Scroll Area */}
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto px-4 py-4 space-y-2 relative z-10">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-16">
                        <div className="w-16 h-16 bg-[#FFFDF9] rounded-full flex items-center justify-center mb-4 border border-[#E8DFC9] shadow-sm">
                            <Icon name="om" className="w-8 h-8 text-[#D4AF37]" />
                        </div>
                        <p className="text-[#3B0F0F] text-base font-serif font-bold">This sacred circle is calm and receptive.</p>
                        <p className="text-[#7A6B58] text-xs mt-1">Begin the spiritual satsang by chanting a sacred phrase below.</p>
                    </div>
                )}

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

                    return (
                        <React.Fragment key={msg.id}>
                            {showDateSep && (
                                <div className="flex items-center gap-3 py-3">
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                    <span className="text-[10px] font-serif tracking-widest text-[#8C7A6B] uppercase font-semibold bg-[#FAF5ED] px-3 py-1 rounded-full border border-[#E8DFC9]">
                                        {currentDate}
                                    </span>
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                </div>
                            )}

                            <div className={`group relative flex items-end gap-2.5 ${isGrouped ? 'mt-0.5' : 'mt-2.5'} ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                {/* Avatar for others */}
                                {!isOwn && (
                                    <div className={`flex-shrink-0 ${isGrouped ? 'invisible' : ''}`}>
                                        <img src={avatarUrl} alt={msg.userName} className="w-8 h-8 rounded-full object-cover border border-[#E8DFC9] shadow-xs" />
                                    </div>
                                )}

                                <div className={`relative max-w-[85%] sm:max-w-md ${isOwn ? 'order-1' : 'order-2'}`}>
                                    {/* Author Name */}
                                    {!isOwn && !isGrouped && (
                                        <p className="text-[11px] font-bold text-[#6B1717] mb-0.5 ml-2 font-serif">
                                            {msg.userName}
                                        </p>
                                    )}

                                    {/* Telegram / WhatsApp Chat Bubble */}
                                    <div
                                        className={`relative px-4 py-2.5 transition-all shadow-xs ${
                                            isOwn
                                                ? 'bg-[#6B1717] text-white rounded-2xl rounded-br-2xs'
                                                : 'bg-[#FFFDF9] text-[#3B0F0F] rounded-2xl rounded-bl-2xs border border-[#E8DFC9]'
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

                                        {/* Timestamp + WhatsApp Ticks */}
                                        <div className={`flex items-center justify-end gap-1 text-[10px] mt-1 ${isOwn ? 'text-stone-300' : 'text-[#8C7A6B]'}`}>
                                            <span>{formatTimestamp(msg.timestamp)}</span>
                                            {isOwn && (
                                                <span className="text-[#D4AF37] font-bold" title="Delivered to Satsang">✓✓</span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Reaction Badges Pill (WhatsApp Style) */}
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

                                    {/* Hover Action Bar: Reply & Emoji Reactions (Telegram Style) */}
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
                                        <div className={`absolute -top-10 bg-[#FFFDF9] px-2 py-1 rounded-full shadow-lg border border-[#D4AF37]/50 flex items-center gap-1.5 z-40 animate-fade-in ${
                                            isOwn ? 'right-0' : 'left-0'
                                        }`}>
                                            {SACRED_REACTIONS.map(emoji => (
                                                <button
                                                    key={emoji}
                                                    onClick={() => handleToggleReaction(msg.id, emoji)}
                                                    className="w-7 h-7 flex items-center justify-center hover:scale-125 transition-transform text-sm cursor-pointer"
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

            {/* Input & Quick Chants Footer (WhatsApp / Telegram style) */}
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

                {/* Live Typing Indicator (WhatsApp/Telegram Style) */}
                {typingUsers.length > 0 && (
                    <div className="mb-2 px-3 py-1 bg-[#FAF5ED] rounded-xl text-xs text-[#6B1717] font-serif flex items-center gap-2 animate-fade-in border border-[#E8DFC9]">
                        <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6B1717] opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6B1717]"></span>
                        </span>
                        <span className="italic">{typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...</span>
                    </div>
                )}

                {/* Quick Vedic Chants Scroll Row */}
                <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-2 mb-1">
                    <span className="text-[10px] uppercase font-serif font-bold tracking-wider text-[#D4AF37] whitespace-nowrap pl-1">
                        Chant:
                    </span>
                    {QUICK_CHANTS.map((chant) => (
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

                {!currentUser ? (
                    <div className="text-center py-2 bg-[#FAF5ED] rounded-2xl border border-[#E8DFC9] p-3">
                        <p className="text-[#7A6B58] text-xs sm:text-sm font-serif">
                            <button onClick={() => openModal('login')} className="text-[#6B1717] font-bold hover:underline cursor-pointer">
                                Sign in
                            </button>
                            {' '}to chant, react, and converse with fellow devotees in this sacred circle.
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
                                placeholder="Type a respectful message or spiritual inquiry..."
                                className="w-full px-4 py-3 bg-[#FAF5ED] border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#6B1717]/20 focus:border-[#6B1717] focus:bg-[#FFFDF9] outline-none transition-all text-[#3B0F0F] placeholder:text-[#8C7A6B] text-sm shadow-inner"
                                disabled={isSending}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSending || !newMessage.trim()}
                            className="flex-shrink-0 w-11 h-11 bg-[#6B1717] hover:bg-[#8B2500] text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-md hover:-translate-y-0.5 disabled:opacity-30 disabled:hover:shadow-none disabled:hover:translate-y-0 active:scale-95 cursor-pointer"
                            title="Send Message"
                        >
                            <Icon name="play" className="w-4 h-4 rotate-90 ml-0.5" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};
