
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { I18nContent, ChatMessage, ChatRoom as ChatRoomType } from '../types';
import * as api from '../services/apiService';
import { OnlineUser } from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { Icon } from './Icon';
import { PLACEHOLDER_IMAGE_URL } from '../constants';

interface ChatRoomProps {
    roomId: number;
    t: I18nContent;
}

export const ChatRoom = ({ roomId, t }: ChatRoomProps) => {
    const [room, setRoom] = useState<ChatRoomType | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
    const [showMembers, setShowMembers] = useState(false);

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);
    const lastMessageIdRef = useRef<number>(0);

    // Track the latest message ID for incremental polling
    const updateLastMessageId = useCallback((msgs: ChatMessage[]) => {
        if (msgs.length > 0) {
            const maxId = Math.max(...msgs.map(m => m.id));
            if (maxId > lastMessageIdRef.current) {
                lastMessageIdRef.current = maxId;
            }
        }
    }, []);

    useEffect(() => {
        let isCancelled = false;

        // Poll for NEW messages only (incremental)
        const pollNewMessages = async () => {
            if (document.hidden || lastMessageIdRef.current === 0) return;
            try {
                const newMsgs = await api.getNewMessagesSince(roomId, lastMessageIdRef.current);
                if (!isCancelled && newMsgs.length > 0) {
                    setMessages(prev => {
                        const existingIds = new Set(prev.map(m => m.id));
                        const trulyNew = newMsgs.filter(m => !existingIds.has(m.id));
                        if (trulyNew.length === 0) return prev;
                        const updated = [...prev, ...trulyNew];
                        updateLastMessageId(trulyNew);
                        return updated;
                    });
                }
            } catch {
                // Silent fail on poll
            }
        };

        // Heartbeat for presence
        const sendHeartbeat = async () => {
            if (!currentUser?.token) return;
            try {
                const online = await api.sendPresenceHeartbeat(roomId, currentUser.token);
                if (!isCancelled) setOnlineUsers(online);
            } catch {
                // Silent fail
            }
        };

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
                else addToast("Chat room not found.", 'error');

                setMessages(initialMsgs);
                updateLastMessageId(initialMsgs);

                // Initial heartbeat
                if (currentUser?.token) {
                    const online = await api.sendPresenceHeartbeat(roomId, currentUser.token);
                    if (!isCancelled) setOnlineUsers(online);
                }
            } catch {
                if (!isCancelled) addToast("Could not load chat room details.", 'error');
            } finally {
                if (!isCancelled) setIsLoading(false);
            }
        };

        fetchInitialData();
        const pollInterval = setInterval(pollNewMessages, 2000);
        const heartbeatInterval = setInterval(sendHeartbeat, 10000);

        return () => {
            isCancelled = true;
            clearInterval(pollInterval);
            clearInterval(heartbeatInterval);
            // Leave room on unmount
            if (currentUser?.token) {
                api.leaveRoom(roomId, currentUser.token);
            }
        };
    }, [roomId, addToast, currentUser?.token, updateLastMessageId]);

    useEffect(() => {
        const container = chatContainerRef.current;
        if (container) {
            const isScrolledNearBottom = container.scrollHeight - container.clientHeight <= container.scrollTop + 200;
            if (isScrolledNearBottom) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentUser || isSending) return;

        const text = newMessage.trim();
        const optimisticMessage: ChatMessage = {
            id: Date.now(),
            roomId,
            userId: currentUser.id,
            userName: currentUser.name,
            timestamp: new Date().toISOString(),
            text,
        };

        setMessages(prev => [...prev, optimisticMessage]);
        setNewMessage('');
        setIsSending(true);

        try {
            await api.postChatMessage(roomId, text, currentUser);
        } catch (error) {
            addToast(error instanceof Error ? error.message : "Failed to send message.", 'error');
            setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
        } finally {
            setIsSending(false);
        }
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
            <div className="flex flex-col justify-center items-center h-full bg-[#FAF5ED] gap-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-[#D4AF37]/20 rounded-full blur-2xl animate-pulse" />
                    <Icon name="lotus" className="w-14 h-14 text-[#6B1717] animate-spin relative z-10" />
                </div>
                <p className="text-[#8C7A6B] text-sm font-serif tracking-widest uppercase">Entering sacred circle...</p>
            </div>
        );
    }

    if (!room) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-[#FAF5ED] p-8">
                <div className="w-20 h-20 bg-[#6B1717]/10 rounded-full flex items-center justify-center mb-6 border border-[#6B1717]/20">
                    <Icon name="x" className="w-10 h-10 text-[#6B1717]" />
                </div>
                <p className="text-xl text-[#3B0F0F] font-serif font-bold mb-2">Circle Not Found</p>
                <p className="text-[#7A6B58] text-sm mb-6">This satsang circle may have been moved or removed.</p>
                <button onClick={onBack} className="px-6 py-2.5 bg-[#6B1717] text-white font-bold rounded-full hover:bg-[#8B2500] transition-colors text-sm shadow-md">
                    Back to Satsang
                </button>
            </div>
        );
    }

    const roomName = t[room.name as keyof I18nContent] || room.name;
    const roomDesc = t[room.description as keyof I18nContent] || room.description;

    // Group messages and detect date boundaries
    let lastDate = '';

    return (
        <div className="h-full flex flex-col bg-[#FAF5ED] relative overflow-hidden">
            {/* Subtle ambient motifs */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-[#6B1717]/5 rounded-full blur-[80px] pointer-events-none" />

            {/* Header */}
            <header className="flex-shrink-0 relative z-10 bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E8DFC9] px-4 py-3 shadow-xs">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <button onClick={onBack} className="p-2 hover:bg-[#FAF5ED] rounded-xl transition-colors border border-transparent hover:border-[#E8DFC9]">
                            <Icon name="chevron-left" className="w-5 h-5 text-[#6B1717]" />
                        </button>
                        <div className="w-10 h-10 bg-[#6B1717]/10 rounded-xl flex items-center justify-center border border-[#6B1717]/20">
                            <Icon name={room.icon} className="w-5 h-5 text-[#6B1717]" />
                        </div>
                        <div>
                            <h1 className="text-base font-serif font-bold text-[#3B0F0F] leading-tight flex items-center gap-1.5">
                                <span>{roomName}</span>
                                <span className="text-xs text-[#D4AF37]">ॐ</span>
                            </h1>
                            <p className="text-[11px] text-[#7A6B58] leading-tight mt-0.5 max-w-[200px] sm:max-w-none truncate">{roomDesc}</p>
                        </div>
                    </div>

                    <button
                        onClick={() => setShowMembers(!showMembers)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-[#FAF5ED] hover:bg-[#F3ECE0] rounded-full border border-[#E8DFC9] transition-all"
                    >
                        <div className="flex -space-x-1.5">
                            {onlineUsers.slice(0, 3).map(u => (
                                <img key={u.id} src={u.avatarUrl || PLACEHOLDER_IMAGE_URL} alt={u.name} className="w-6 h-6 rounded-full border-2 border-[#FFFDF9] object-cover" />
                            ))}
                        </div>
                        <span className="text-xs text-[#2D5A27] font-semibold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                            {onlineUsers.length} Devotees
                        </span>
                    </button>
                </div>

                {/* Online members panel */}
                {showMembers && onlineUsers.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#E8DFC9] animate-fade-in">
                        <p className="text-[10px] uppercase tracking-widest text-[#8C7A6B] mb-2 font-serif font-semibold">Devotees Present</p>
                        <div className="flex flex-wrap gap-2">
                            {onlineUsers.map(u => (
                                <div
                                    key={u.id}
                                    className="flex items-center gap-1.5 px-2.5 py-1 bg-[#FFFDF9] rounded-full border border-[#E8DFC9] shadow-xs"
                                >
                                    <img src={u.avatarUrl || PLACEHOLDER_IMAGE_URL} alt={u.name} className="w-5 h-5 rounded-full object-cover" />
                                    <span className="text-xs text-[#3B0F0F] font-medium">{u.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </header>

            {/* Messages */}
            <div ref={chatContainerRef} className="flex-grow overflow-y-auto px-4 py-4 space-y-1 relative z-10">
                {messages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center py-12">
                        <div className="w-16 h-16 bg-[#FFFDF9] rounded-full flex items-center justify-center mb-4 border border-[#E8DFC9] shadow-xs">
                            <Icon name="om" className="w-8 h-8 text-[#D4AF37]" />
                        </div>
                        <p className="text-[#3B0F0F] text-sm font-serif font-semibold">This sacred circle is peaceful and quiet.</p>
                        <p className="text-[#7A6B58] text-xs mt-1">Be the first to share your spiritual thoughts.</p>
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

                    return (
                        <React.Fragment key={msg.id}>
                            {showDateSep && (
                                <div className="flex items-center gap-3 py-4">
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                    <span className="text-[10px] font-serif tracking-widest text-[#8C7A6B] uppercase font-semibold">{currentDate}</span>
                                    <div className="flex-1 h-[1px] bg-[#E8DFC9]" />
                                </div>
                            )}
                            <div className={`flex items-end gap-2.5 ${isGrouped ? 'mt-0.5' : 'mt-3'} ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                                {/* Avatar for others */}
                                {!isOwn && (
                                    <div className={`flex-shrink-0 ${isGrouped ? 'invisible' : ''}`}>
                                        <img src={avatarUrl} alt={msg.userName} className="w-8 h-8 rounded-full object-cover border border-[#E8DFC9] shadow-xs" />
                                    </div>
                                )}

                                <div className={`max-w-[75%] sm:max-w-md ${isOwn ? 'order-1' : 'order-2'}`}>
                                    {/* Username for others, only on first of group */}
                                    {!isOwn && !isGrouped && (
                                        <p className="text-[11px] font-bold text-[#6B1717] mb-1 ml-1">
                                            {msg.userName}
                                        </p>
                                    )}
                                    <div className={`px-4 py-2.5 ${
                                        isOwn
                                            ? 'bg-[#6B1717] text-white rounded-2xl rounded-br-xs shadow-sm font-sans'
                                            : 'bg-[#FFFDF9] text-[#3B0F0F] rounded-2xl rounded-bl-xs border border-[#E8DFC9] shadow-xs'
                                    }`}>
                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                    </div>
                                    <p className={`text-[10px] text-[#8C7A6B] mt-1 px-1 ${isOwn ? 'text-right' : 'text-left'}`}>
                                        {formatTimestamp(msg.timestamp)}
                                    </p>
                                </div>

                                {/* Avatar for self */}
                                {isOwn && (
                                    <div className={`flex-shrink-0 order-2 ${isGrouped ? 'invisible' : ''}`}>
                                        <img src={currentUser?.avatarUrl || PLACEHOLDER_IMAGE_URL} alt={currentUser?.name} className="w-8 h-8 rounded-full object-cover border-2 border-[#6B1717]/40 shadow-xs" />
                                    </div>
                                )}
                            </div>
                        </React.Fragment>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 relative z-10 bg-[#FFFDF9]/95 backdrop-blur-md border-t border-[#E8DFC9] p-3 sm:p-4 shadow-sm">
                {!currentUser ? (
                    <div className="text-center py-2">
                        <p className="text-[#7A6B58] text-sm">
                            <button onClick={() => openModal('login')} className="text-[#6B1717] font-bold hover:underline">Sign in</button>
                            {' '}to join the spiritual conversation
                        </p>
                    </div>
                ) : (
                    <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                        <div className="flex-grow relative">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder={t.satsangTypeMessage}
                                className="w-full px-4 py-3 bg-[#FAF5ED] border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#6B1717]/20 focus:border-[#6B1717] focus:bg-[#FFFDF9] outline-none transition-all text-[#3B0F0F] placeholder:text-[#8C7A6B] text-sm shadow-inner"
                                disabled={isSending}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isSending || !newMessage.trim()}
                            className="flex-shrink-0 w-11 h-11 bg-[#6B1717] hover:bg-[#8B2500] text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-md hover:-translate-y-0.5 disabled:opacity-30 disabled:hover:shadow-none disabled:hover:translate-y-0 active:scale-95"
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
