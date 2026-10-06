import React, { useState, useRef, useEffect } from 'react';
// FIX: Import Language enum for typed API calls.
import { I18nContent, Temple, Book, Pooja, ShoppingRecommendation, Language } from '../types';
import { streamDevaGptResponse } from '../services/aiService';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';
import { ProductRecommendationCard } from './ProductRecommendationCard';
import { useModal } from '../contexts/ModalContext';

interface AIGuruProps {
    t: I18nContent;
    temple?: Temple;
    book?: Book;
    pooja?: Pooja;
    pillar?: any;
    // FIX: Add optional onBookPooja prop to handle booking from within a modal context.
    onBookPooja?: (pooja: Pooja) => void;
    onBuyItem?: () => void;
    language?: Language;
}

interface Message {
    role: 'user' | 'guru';
    text: string;
}

const CHAT_HISTORY_KEY = 'dharma-setu-chat-history';

export const AIGuru = ({ t, temple, book, pooja, pillar, onBookPooja, onBuyItem, language }: AIGuruProps) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();

    const getGreeting = () => {
        const name = currentUser?.name.split(' ')[0] || 'Bhakta';
        const greetingPrefix = language === Language.TE ? '🙏 స్వాగతం!' : language === Language.HI ? '🙏 स्वागतम!' : '🙏 Swagatam!';
        const sevakText = language === Language.TE ? 'నేను మీ డిజిటల్ సేవకుడిని, దేవా-జిపిటి.' : language === Language.HI ? 'मैं आपका डिजिटल सेवक, देवा-जीपीटी हूँ।' : 'I am Deva-GPT, your digital sevak.';
        
        if (pillar) {
            return `${greetingPrefix} I can assist you with ${pillar.title}. ${pillar.details}`;
        }
        if (temple) {
            return `${greetingPrefix} ${sevakText} Ask me anything about ${temple.name}.`;
        }
        if (book) {
            return `${greetingPrefix} ${name}ji! ${sevakText} How may I assist you with your reading of ${book.name}?`;
        }
        if (pooja) {
            return `🙏 Pranam! I can provide more details about the ${pooja.name} ritual. What would you like to know?`;
        }
        return `${greetingPrefix} ${sevakText}\n\nI can also set your **Spiritual Task Plan** in this app.\nTell me:\n1) How many minutes you want to meditate daily\n2) Whether you want to learn slokas/padyas\n3) Morning or evening preference\n\nI will generate your personalized routine.`;
    };

    const [messages, setMessages] = useState<Message[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [recommendations, setRecommendations] = useState<ShoppingRecommendation[]>([]);
    const [allPoojas, setAllPoojas] = useState<Pooja[]>([]);
    const [userBookings, setUserBookings] = useState<any[]>([]);
    const [bookmarks, setBookmarks] = useState<any[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        api.getPoojas(Language.EN).then(setAllPoojas);
        if (currentUser?.token) {
            api.getUserBookings(currentUser.id, currentUser.token).then(setUserBookings).catch(() => addToast('Could not load your bookings for context.', 'error'));
            api.getBookmarks(currentUser.id, currentUser.token).then(setBookmarks).catch(() => addToast('Could not load your bookmarks.', 'error'));

            if (!temple && !book && !pooja && !pillar) {
                api.getChatHistory(currentUser.id, currentUser.token).then(history => {
                    if (history && history.length > 0) {
                        setMessages(history);
                    } else {
                        setMessages([{ role: 'guru', text: getGreeting() }]);
                    }
                }).catch(() => {
                    setMessages([{ role: 'guru', text: getGreeting() }]);
                });
            } else {
                setMessages([{ role: 'guru', text: getGreeting() }]);
            }
        } else {
            setMessages([{ role: 'guru', text: getGreeting() }]);
        }
    }, [currentUser, temple, book, pooja, pillar]);

    useEffect(() => {
        const container = chatContainerRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages, isLoading]);

    useEffect(() => {
        if (!temple && !book && !pooja && !pillar && currentUser?.token && messages.length > 1) {
            api.saveChatHistory(messages, currentUser.token).catch(() => {});
        }
    }, [messages, temple, book, pooja, pillar, currentUser]);

    const handleBookmark = async (text: string) => {
        if (!currentUser?.token) {
            openModal('login');
            return;
        }
        try {
            const contextStr = temple ? `Temple: ${temple.name}` : book ? `Scripture: ${book.name}` : pooja ? `Pooja: ${pooja.name}` : 'General Chat';
            const { bookmark } = await api.saveBookmark(text, contextStr, currentUser.token);
            setBookmarks(prev => [...prev, bookmark]);
        } catch (err) {
            addToast('Failed to save bookmark', 'error');
        }
    };

    const handleQuerySubmit = async (queryString: string) => {
        if (!queryString.trim() || isLoading) return;

        setRecommendations([]); // Clear previous recommendations
        const newUserMessage: Message = { role: 'user', text: queryString };

        const historyForApi = messages
            .slice(1)
            .filter(m => m.text && m.text.trim())
            .map((m): { role: 'user' | 'model', parts: { text: string }[] } => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.text.trim() }]
            }));

        setMessages(prev => [...prev, newUserMessage, { role: 'guru', text: '' }]);
        setQuery('');
        setError('');
        setIsLoading(true);

        let accumulatedText = '';

        try {
            const onChunk = (chunk: string) => {
                accumulatedText += chunk;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.role === 'guru') {
                        newMessages[newMessages.length - 1] = {
                            ...lastMessage,
                            text: lastMessage.text + chunk
                        };
                    }
                    return newMessages;
                });
            };

            const onComplete = () => {
                setIsLoading(false);
                const separator = '||DHARMA_SHOPPER_ACTION||';
                if (accumulatedText.includes(separator)) {
                    const parts = accumulatedText.split(separator);
                    const conversationalText = parts[0].trim();
                    const jsonPart = parts[1];

                    setMessages(prev => {
                        const newMessages = [...prev];
                        const lastMessage = newMessages[newMessages.length - 1];
                        if (lastMessage && lastMessage.role === 'guru') {
                            newMessages[newMessages.length - 1] = {
                                ...lastMessage,
                                text: conversationalText
                            };
                        }
                        return newMessages;
                    });

                    try {
                        const cleanJson = jsonPart.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                        const parsedRecs = JSON.parse(cleanJson);
                        if (Array.isArray(parsedRecs)) {
                            setRecommendations(parsedRecs);
                        }
                    } catch (e) {
                        console.error("Failed to parse AI recommendations:", e, "JSON Part:", jsonPart);
                    }
                }
            };

            await streamDevaGptResponse(
                queryString,
                historyForApi,
                { temple, book, pooja, pillar, user: currentUser, userBookings, language },
                onChunk,
                onComplete
            );
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
                const errorMessage: Message = { role: 'guru', text: err.message };
                setMessages(prev => [...prev.slice(0, -1), errorMessage]);
            }
            setIsLoading(false);
        }
    };

    // FIX: This local handler is for when AIGuru is used outside a modal.
    const localHandlePoojaBooking = (pooja: Pooja) => {
        if (!currentUser) {
            openModal('login');
        } else {
            openModal('poojaBooking', { pooja });
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleQuerySubmit(query);
    };

    return (
        <div className="flex flex-col h-full bg-[#FFFDF9] relative overflow-hidden font-sans rounded-3xl border border-[#E8DFC9] shadow-[0_8px_30px_rgba(140,109,53,0.08)]">
            {/* Subtle ambient glows for warm effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />

            <div ref={chatContainerRef} className="flex-grow overflow-y-auto mb-4 p-4 relative z-10 custom-scrollbar">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 my-4 animate-message-arrive ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'guru' && (
                            <div className={`w-9 h-9 rounded-full bg-gradient-to-br from-[#801C1C] to-[#4A0E0E] flex items-center justify-center flex-shrink-0 mt-1 shadow-sm border border-amber-400/40 text-amber-300 text-sm transition-all ${
                                isLoading && index === messages.length - 1 ? 'ring-2 ring-amber-400/70 animate-celestial-halo' : ''
                            }`}>
                                🪷
                            </div>
                        )}
                        <div className={`max-w-[85%] sm:max-w-md ${msg.role === 'user' ? 'order-2' : ''} group relative`}>
                            <div className={`p-4 shadow-xs relative leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-[#6B1717] text-white rounded-[22px] rounded-br-sm shadow-md font-serif text-sm' 
                                : 'bg-[#FAF5ED] text-[#3B0F0F] rounded-[22px] rounded-bl-sm border border-[#E8DFC9] font-serif shadow-xs'
                            }`}>
                                <p className="whitespace-pre-wrap text-[15px]">
                                    {msg.text}
                                    {isLoading && msg.role === 'guru' && index === messages.length - 1 && <span className="inline-block w-1.5 h-4 ml-1 bg-[#6B1717] animate-pulse"></span>}
                                </p>
                                {msg.role === 'guru' && !isLoading && (
                                    <button
                                        onClick={() => handleBookmark(msg.text)}
                                        className="absolute -right-3 -bottom-3 p-2 bg-white rounded-full shadow-md border border-[#E8DFC9] text-[#8C6D35] opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95 hover:text-[#6B1717] cursor-pointer"
                                        title="Save this divine insight"
                                    >
                                        <Icon name={(bookmarks || []).some(b => b.text === msg.text) ? "heart-filled" : "heart"} className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                        {msg.role === 'user' && (
                            <div className="w-9 h-9 rounded-full bg-amber-100 border border-amber-300/80 flex items-center justify-center flex-shrink-0 mt-1 shadow-xs">
                                <Icon name="user-circle" className="w-5 h-5 text-[#8C6D35]" />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="flex justify-start animate-message-arrive">
                        <div className="max-w-sm p-3.5 rounded-[22px] rounded-bl-sm mb-2 bg-[#FAF5ED] border border-[#E8DFC9] shadow-xs">
                            <div className="flex gap-2 items-center px-1 py-0.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-600 to-[#6B1717] animate-typing-dot" style={{ animationDelay: '0ms' }} />
                                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-amber-500 to-[#801C1C] animate-typing-dot" style={{ animationDelay: '180ms' }} />
                                <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 animate-typing-dot" style={{ animationDelay: '360ms' }} />
                            </div>
                        </div>
                    </div>
                )}
                {error && (
                    <div className="text-center text-rose-700 p-3 bg-rose-50 border border-rose-200 rounded-2xl text-sm font-serif mt-2">
                        {error}
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {recommendations.length > 0 && (
                <div className="flex-shrink-0 mt-2 border-t border-[#E8DFC9] pt-4 relative z-10 px-4 bg-[#FAF5ED]/50">
                    <h4 className="font-serif text-xs font-bold tracking-widest uppercase mb-3 text-[#8C6D35]">Divine Recommendations</h4>
                    <div className="flex overflow-x-auto space-x-4 pb-3 custom-scrollbar">
                        {recommendations.map((rec, index) => (
                            <ProductRecommendationCard
                                key={index}
                                recommendation={rec}
                                allPoojas={allPoojas}
                                t={t}
                                onBookPooja={onBookPooja || localHandlePoojaBooking}
                                onViewImage={() => openModal('imageDetail', { imageUrl: rec.imageUrl, altText: rec.itemName })}
                                onBuyItem={onBuyItem || (() => openModal('aiShopper'))}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="flex-shrink-0 relative z-10 p-4 border-t border-[#E8DFC9] bg-[#FAF5ED]/80 backdrop-blur-md">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-3">
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t.aiGuruPlaceholder}
                            className="w-full py-3 px-5 bg-white border border-[#E8DFC9] rounded-full focus:ring-2 focus:ring-[#6B1717]/20 focus:border-[#6B1717] outline-none transition-all text-[#3B0F0F] placeholder:text-[#8D6E63] text-sm font-serif shadow-xs"
                            disabled={isLoading}
                        />
                    </div>
                    <button
                        id="ai-guru-submit"
                        type="submit"
                        disabled={isLoading || !query.trim()}
                        className="flex-shrink-0 bg-[#6B1717] hover:bg-[#801C1C] text-white w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-40 active:scale-95 border border-amber-400/30 cursor-pointer"
                    >
                        <Icon name="play" className="w-4 h-4 rotate-90 ml-0.5 text-amber-200" />
                    </button>
                </form>
            </div>
        </div>
    );
};
