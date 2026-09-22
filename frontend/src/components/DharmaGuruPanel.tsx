import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Icon } from './Icon';
import { streamDharmaResponse } from '../services/dharmaEngine';

const QUICK_CHIPS = [
  { label: '🕉️ Vedas', q: 'Tell me about the four Vedas' },
  { label: '📖 Gita', q: 'What is the Bhagavad Gita about?' },
  { label: '🔥 Karma', q: 'Explain the law of Karma' },
  { label: '🧘 Yoga', q: 'What are the eight limbs of Yoga?' },
  { label: '🛕 Temples', q: 'What is the significance of Hindu temples?' },
  { label: '✨ Moksha', q: 'How does one attain Moksha?' },
  { label: '🎆 Festivals', q: 'Tell me about Hindu festivals' },
  { label: '🌿 Ayurveda', q: 'What is Ayurveda?' },
  { label: '🙏 Deities', q: 'Who are the major Hindu deities?' },
  { label: '📿 Mantras', q: 'Explain the science of Mantras' },
];

const SUGGESTED_QUESTIONS = [
  'What are the four Mahavakyas of the Upanishads?',
  'Explain the concept of Dharma in daily life',
  'What is the significance of the Gayatri Mantra?',
  'Tell me about the Dashavatara of Vishnu',
  'How does Kundalini Yoga work?',
  'What are the 16 Samskaras?',
  'Explain Advaita Vedanta philosophy',
  'What is the significance of Om?',
  'Tell me about Lord Shiva and his symbolism',
  'What is Bhakti Yoga?',
  'Explain the caste system vs Varna Dharma',
  'What is the Panchangam?',
];

interface ChatMessage {
  role: 'user' | 'guru';
  text: string;
  timestamp: number;
}

export const DharmaGuruPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [query, setQuery] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [suggestedQ, setSuggestedQ] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Rotate suggested question
  useEffect(() => {
    const idx = Math.floor(Math.random() * SUGGESTED_QUESTIONS.length);
    setSuggestedQ(SUGGESTED_QUESTIONS[idx]);
    const interval = setInterval(() => {
      setSuggestedQ(SUGGESTED_QUESTIONS[Math.floor(Math.random() * SUGGESTED_QUESTIONS.length)]);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = { role: 'user', text: trimmed, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsStreaming(true);

    // Add empty guru message to stream into
    const guruMsg: ChatMessage = { role: 'guru', text: '', timestamp: Date.now() };
    setMessages(prev => [...prev, guruMsg]);

    try {
      await streamDharmaResponse(
        trimmed,
        (chunk) => {
          setMessages(prev => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === 'guru') {
              updated[updated.length - 1] = { ...last, text: last.text + chunk };
            }
            return updated;
          });
        },
        () => setIsStreaming(false)
      );
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === 'guru') {
          updated[updated.length - 1] = { ...last, text: '🙏 Apologies, I encountered an issue. Please try asking again.' };
        }
        return updated;
      });
      setIsStreaming(false);
    }
  }, [isStreaming]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(query);
  };

  // Collapsed floating button
  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 md:bottom-8 md:right-8 z-30 group"
        aria-label="Open Dharma Guru"
      >
        <div className="relative w-16 h-16 rounded-full shadow-2xl flex items-center justify-center overflow-hidden transition-transform group-hover:scale-110 group-active:scale-95"
          style={{ background: 'linear-gradient(135deg, #C4521A 0%, #D49A36 50%, #8B4000 100%)' }}>
          <Icon name="cosmic-logo" className="w-8 h-8 text-white" />
          <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ background: 'radial-gradient(circle, #D49A36 0%, transparent 70%)' }} />
        </div>
        <span className="absolute -top-1 -left-2 bg-white text-[#C4521A] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md border border-orange-200 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
          Ask Dharma Guru
        </span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 md:bottom-6 md:right-6 z-40 w-full md:w-[440px] md:max-h-[85vh] flex flex-col animate-fade-in"
      style={{ fontFamily: 'Georgia, serif' }}>
      
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 rounded-t-2xl md:rounded-t-3xl shadow-lg"
        style={{ background: 'linear-gradient(135deg, #5C3D1E 0%, #8B4000 50%, #C4521A 100%)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20">
            <Icon name="cosmic-logo" className="w-5 h-5 text-amber-200" />
          </div>
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide">Dharma Guru</h3>
            <p className="text-amber-200/80 text-[10px]">Your Sanatana Dharma Guide • 100% Local AI</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors p-1">
            <Icon name="x" className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Chat Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FDF8F0] min-h-[300px] max-h-[55vh] md:max-h-[50vh]"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#D49A36 transparent' }}>
        
        {messages.length === 0 && (
          <div className="text-center py-6 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #FFF5EB, #FAE6CC)' }}>
              <Icon name="om" className="w-8 h-8 text-[#C4521A]" />
            </div>
            <div>
              <h4 className="text-[#5C3D1E] font-bold text-lg">Pranams! 🙏</h4>
              <p className="text-[#8B6040] text-sm mt-1 max-w-xs mx-auto leading-relaxed">
                I can answer any question about Sanatana Dharma — scriptures, deities, philosophy, practices, and more.
              </p>
            </div>

            {/* Suggested question */}
            <button
              onClick={() => handleSend(suggestedQ)}
              className="mx-auto px-4 py-2.5 rounded-xl bg-white border border-[#EDD9BE] text-[#5C3D1E] text-xs font-medium hover:bg-[#FFF5EB] hover:border-[#C4521A] transition-all shadow-sm text-left max-w-[280px]"
            >
              <span className="text-[#C4521A] font-bold block mb-0.5">✨ Try asking:</span>
              <span className="italic">{suggestedQ}</span>
            </button>

            {/* Quick chips */}
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {QUICK_CHIPS.slice(0, 6).map(chip => (
                <button key={chip.label}
                  onClick={() => handleSend(chip.q)}
                  className="px-3 py-1.5 rounded-full text-[10px] font-bold bg-white border border-[#EDD9BE] text-[#5C3D1E] hover:bg-[#C4521A] hover:text-white hover:border-[#C4521A] transition-all shadow-sm"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            {msg.role === 'guru' && (
              <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-1"
                style={{ background: 'linear-gradient(135deg, #C4521A, #D49A36)' }}>
                <Icon name="cosmic-logo" className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'user'
                ? 'bg-[#C4521A] text-white rounded-br-md'
                : 'bg-white text-[#2E1A0A] border border-[#EDD9BE] rounded-bl-md'
            }`}>
              <p className="whitespace-pre-wrap">{msg.text}
                {isStreaming && msg.role === 'guru' && i === messages.length - 1 && (
                  <span className="inline-block w-1.5 h-4 bg-[#C4521A] ml-1 animate-pulse" />
                )}
              </p>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Quick chips row (when chat has messages) */}
      {messages.length > 0 && (
        <div className="bg-[#FDF8F0] border-t border-[#EDD9BE]/50 px-3 py-2 overflow-x-auto flex gap-1.5" style={{ scrollbarWidth: 'none' }}>
          {QUICK_CHIPS.map(chip => (
            <button key={chip.label}
              onClick={() => handleSend(chip.q)}
              disabled={isStreaming}
              className="flex-shrink-0 px-2.5 py-1 rounded-full text-[9px] font-bold bg-white border border-[#EDD9BE] text-[#5C3D1E] hover:bg-[#C4521A] hover:text-white transition-all disabled:opacity-50"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Area */}
      <form onSubmit={handleSubmit}
        className="flex items-center gap-2 px-4 py-3 bg-white border-t border-[#EDD9BE] rounded-b-none md:rounded-b-3xl shadow-lg">
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Ask about Sanatana Dharma..."
          disabled={isStreaming}
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF0E6] border border-[#EDD9BE] text-[#2E1A0A] text-sm placeholder-[#9B7040]/60 focus:outline-none focus:border-[#C4521A] focus:ring-1 focus:ring-[#C4521A] transition-all disabled:opacity-50"
        />
        <button type="submit" disabled={isStreaming || !query.trim()}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all disabled:opacity-40 shadow-md"
          style={{ background: 'linear-gradient(135deg, #C4521A, #8B4000)' }}>
          {isStreaming ? <Icon name="lotus" className="w-4 h-4 animate-spin" /> : <Icon name="chevron-right" className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
};
