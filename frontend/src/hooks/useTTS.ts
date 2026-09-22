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

        // Try to find a high-quality voice for the target language (like Google's cloud voices if available)
        if (voices.length > 0) {
            const targetLang = utterance.lang.toLowerCase();
            const bestVoice = 
                voices.find(v => v.lang.toLowerCase().includes(targetLang) && v.name.includes('Google')) ||
                voices.find(v => v.lang.toLowerCase().includes(targetLang));
                
            if (bestVoice) {
                utterance.voice = bestVoice;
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
