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
        <div className="flex flex-col h-full bg-[#0a0b10] relative overflow-hidden font-sans rounded-2xl">
            {/* Subtle ambient glows for cinematic effect */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />

            <div ref={chatContainerRef} className="flex-grow overflow-y-auto mb-4 pr-2 pl-2 relative z-10 custom-scrollbar">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 my-4 animate-fade-in ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'guru' && (
                            <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center flex-shrink-0 mt-1 shadow-[0_0_15px_rgba(255,255,255,0.05)]">
                                <Icon name="cosmic-logo" className="w-5 h-5 text-primary" />
                            </div>
                        )}
                        <div className={`max-w-[85%] sm:max-w-md ${msg.role === 'user' ? 'order-2' : ''} group relative`}>
                            <div className={`p-4 shadow-sm backdrop-blur-md relative leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-gradient-to-br from-primary to-primary/80 text-white rounded-[20px] rounded-br-sm shadow-[0_4px_15px_rgba(234,88,12,0.2)] border border-primary/20' 
                                : 'bg-white/[0.03] text-stone-200 rounded-[20px] rounded-bl-sm border border-white/[0.06] font-serif'
                            }`}>
                                <p className="whitespace-pre-wrap text-[15px]">
                                    {msg.text}
                                    {isLoading && msg.role === 'guru' && index === messages.length - 1 && <span className="inline-block w-1.5 h-4 ml-1 bg-primary animate-pulse"></span>}
                                </p>
                                {msg.role === 'guru' && !isLoading && (
                                    <button
                                        onClick={() => handleBookmark(msg.text)}
                                        className="absolute -right-3 -bottom-3 p-2 bg-[#12131a] rounded-full shadow-lg border border-white/[0.06] text-primary opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-95 hover:bg-white/[0.05]"
                                        title="Save this divine insight"
                                    >
                                        <Icon name={(bookmarks || []).some(b => b.text === msg.text) ? "heart-filled" : "heart"} className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                        {msg.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] flex items-center justify-center flex-shrink-0 mt-1">
                                <Icon name="user-circle" className="w-5 h-5 text-stone-400" />
                            </div>
                        )}
                    </div>
                ))}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="flex justify-start animate-fade-in">
                        <div className="max-w-sm p-4 rounded-[20px] rounded-bl-sm mb-2 bg-white/[0.02] border border-white/[0.04]">
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                                <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                        </div>
                    </div>
                )}
                {error && (
                    <div className="text-center text-red-400 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm font-mono tracking-wide mt-2">
                        {error}
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {recommendations.length > 0 && (
                <div className="flex-shrink-0 mt-4 border-t border-white/[0.06] pt-4 relative z-10 px-2">
                    <h4 className="font-serif text-sm tracking-widest uppercase mb-3 text-primary/80">Divine Recommendations</h4>
                    <div className="flex overflow-x-auto space-x-4 pb-2 custom-scrollbar">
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

            <div className="flex-shrink-0 relative z-10 p-4 border-t border-white/[0.06] bg-white/[0.01] backdrop-blur-xl">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-3">
                    <div className="relative flex-grow">
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={t.aiGuruPlaceholder}
                            className="w-full py-3.5 px-5 bg-white/[0.03] border border-white/[0.08] rounded-2xl focus:ring-1 focus:ring-primary/30 focus:border-primary/40 focus:bg-white/[0.05] outline-none transition-all text-white placeholder:text-stone-600 text-sm font-sans"
                            disabled={isLoading}
                        />
                    </div>
                    <button
                        id="ai-guru-submit"
                        type="submit"
                        disabled={isLoading || !query.trim()}
                        className="flex-shrink-0 bg-gradient-to-br from-primary to-secondary text-white w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_20px_rgba(234,88,12,0.3)] hover:-translate-y-0.5 disabled:opacity-30 disabled:hover:shadow-none disabled:hover:translate-y-0 active:scale-95 border border-white/10"
                    >
                        <Icon name="play" className="w-5 h-5 rotate-90 ml-0.5" />
                    </button>
                </form>
            </div>
        </div>
    );
};
