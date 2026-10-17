import { useState, useEffect, useCallback, useRef } from 'react';

type SupportedLanguage = 'en-US' | 'en-IN' | 'hi-IN' | 'te-IN';

interface TTSOptions {
    lang?: SupportedLanguage;
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (error: SpeechSynthesisErrorEvent) => void;
}

export function useTTS() {
    const [isSupported, setIsSupported] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const synthRef = useRef<SpeechSynthesis | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            setIsSupported(true);
            synthRef.current = window.speechSynthesis;

            // Load voices
            const loadVoices = () => {
                const availableVoices = window.speechSynthesis.getVoices();
                if (availableVoices.length > 0) {
                    setVoices(availableVoices);
                }
            };

            loadVoices(); // Try immediately

            // Chrome needs this event to load voices
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = loadVoices;
            }
        }

        return () => {
            if (synthRef.current) {
                synthRef.current.cancel();
            }
        };
    }, []);

    const speak = useCallback((text: string, options?: TTSOptions) => {
        if (!synthRef.current || !isSupported) return;

        // Cancel any ongoing speech
        synthRef.current.cancel();
        setIsSpeaking(false);

        if (!text) return;

        const utterance = new SpeechSynthesisUtterance(text);

        // Apply options
        utterance.lang = options?.lang || 'en-US';
        utterance.rate = options?.rate ?? 0.9;
        utterance.pitch = options?.pitch ?? 1.0;

        // High-quality voice matching (prefer Natural, Google, Indian voices)
        if (voices.length > 0) {
            const targetLang = (options?.lang || 'en-US').toLowerCase();
            const isIndianRequest = targetLang.includes('hi') || targetLang.includes('te') || targetLang.includes('in');

            const bestVoice =
                // 1. Exact language match with Natural/Online/Google
                voices.find(v => v.lang.toLowerCase().includes(targetLang) && (v.name.includes('Natural') || v.name.includes('Online') || v.name.includes('Google'))) ||
                // 2. Any exact language match (Hindi/Telugu/Indian)
                voices.find(v => v.lang.toLowerCase().includes(targetLang)) ||
                // 3. Indian Hindi/Regional voices if looking for Indian chant
                (isIndianRequest ? voices.find(v => v.lang.toLowerCase().includes('hi') || v.name.toLowerCase().includes('hindi') || v.name.includes('Swara') || v.name.includes('Hemant')) : null) ||
                // 4. Indian English voice as natural cultural fallback
                (isIndianRequest ? voices.find(v => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india')) : null) ||
                // 5. Any high quality Google voice
                voices.find(v => v.name.includes('Google'));

            if (bestVoice) {
                utterance.voice = bestVoice;
                // If using an English voice for Devanagari text, Romanized text will be spoken
            }
        }

        utterance.onstart = () => {
            setIsSpeaking(true);
            options?.onStart?.();
        };

        utterance.onend = () => {
            setIsSpeaking(false);
            options?.onEnd?.();
        };

        utterance.onerror = (e) => {
            console.error("TTS Error:", e);
            setIsSpeaking(false);
            options?.onError?.(e);
        };

        synthRef.current.speak(utterance);
    }, [isSupported, voices]);

    const stop = useCallback(() => {
        if (synthRef.current) {
            synthRef.current.cancel();
            setIsSpeaking(false);
        }
    }, []);

    return {
        speak,
        stop,
        isSupported,
        isSpeaking,
        voicesLoaded: voices.length > 0
    };
}
