import { useState, useEffect, useRef, useCallback } from 'react';
import { MeditationAudioEngine } from '../utils/meditationAudio';
import { useToast } from '../contexts/ToastContext';

export const useMeditationAudio = (timerMinutes: number, logMeditationSession: (minutes: number) => void) => {
    const { addToast } = useToast();
    const [timerActive, setTimerActive] = useState(false);
    const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
    const [timerMode, setTimerMode] = useState<'silent' | 'bell' | 'mantra'>('bell');
    const [isPlaying, setIsPlaying] = useState(false);
    const [activeAmbients, setActiveAmbients] = useState<string[]>([]);
    
    const audioEngineRef = useRef<MeditationAudioEngine | null>(null);

    useEffect(() => {
        audioEngineRef.current = new MeditationAudioEngine();
        return () => {
            audioEngineRef.current?.destroy();
            audioEngineRef.current = null;
        };
    }, []);

    useEffect(() => {
        if (!timerActive || timerSecondsLeft <= 0) return;
        const interval = setInterval(() => {
            setTimerSecondsLeft(prev => {
                if (prev <= 1) {
                    setTimerActive(false);
                    setIsPlaying(false);
                    audioEngineRef.current?.playSingingBowl();
                    addToast('Meditation timer complete. Namaste!', 'success');
                    logMeditationSession(timerMinutes);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timerActive, timerSecondsLeft, timerMinutes, addToast, logMeditationSession]);

    const toggleAmbient = useCallback((id: string) => {
        const engine = audioEngineRef.current;
        if (engine) engine.toggleAmbient(id);
        setActiveAmbients(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
    }, []);

    return {
        timerActive, setTimerActive,
        timerSecondsLeft, setTimerSecondsLeft,
        timerMode, setTimerMode,
        isPlaying, setIsPlaying,
        activeAmbients, toggleAmbient,
        audioEngineRef
    };
};
