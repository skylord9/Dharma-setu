// Synthesizes authentic sacred temple acoustics using browser Web Audio API.
// 1. Ashtadhatu (eight-metal) Indian Temple Bell (घण्टानाद / Ghantanaad):
//    - Low-frequency clapper impact body (no harsh electronic clicks)
//    - Dual-mode inharmonic bronze partials with genuine acoustic beating (Hum, Prime, Tierce, Quint, Nominal)
//    - Stone Mandapam spatial reverberation network
// 2. Sacred Aarti Diya Chime (दीपदानम् / Divine Light Illumination):
//    - Pure celestial singing bell chime (Harmonic Fifth: C6 + G6 + C7)
//    - Soft warm 528 Hz Solfeggio foundation (Sanskrit: तमसो मा ज्योतिर्गमय)
//    - Zero external asset downloads; zero latency, completely offline and responsive.

class TempleAudioManager {
    private ctx: AudioContext | null = null;
    private isMuted: boolean = false;
    private masterGain: GainNode | null = null;
    private compressor: DynamicsCompressorNode | null = null;

    private getContext(): AudioContext | null {
        if (typeof window === 'undefined') return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();

                // High-fidelity dynamics compressor to prevent clipping and give warm analog presence
                this.compressor = this.ctx.createDynamicsCompressor();
                this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
                this.compressor.knee.setValueAtTime(10, this.ctx.currentTime);
                this.compressor.ratio.setValueAtTime(4.5, this.ctx.currentTime);
                this.compressor.attack.setValueAtTime(0.002, this.ctx.currentTime);
                this.compressor.release.setValueAtTime(0.28, this.ctx.currentTime);

                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

                this.compressor.connect(this.masterGain);
                this.masterGain.connect(this.ctx.destination);
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    /**
     * Plays authentic Ashtadhatu Bronze Temple Bell (मन्दिर घण्टानाद).
     * Eliminates harsh electronic clicks; features deep physical resonance,
     * minor-third tierce overtone, and dual-mode acoustic beating.
     */
    public playTempleBell() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx || !this.compressor) return;

        const now = ctx.currentTime;

        // ── 1. Soft Physical Clapper Impact (Heavy bronze clapper striking rim) ──
        // Low-frequency physical thump (warmth and weight)
        const clapperThumpOsc = ctx.createOscillator();
        const clapperThumpGain = ctx.createGain();
        clapperThumpOsc.type = 'sine';
        clapperThumpOsc.frequency.setValueAtTime(140, now);
        clapperThumpOsc.frequency.exponentialRampToValueAtTime(70, now + 0.05);

        clapperThumpGain.gain.setValueAtTime(0.001, now);
        clapperThumpGain.gain.linearRampToValueAtTime(0.42, now + 0.004);
        clapperThumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);

        clapperThumpOsc.connect(clapperThumpGain);
        clapperThumpGain.connect(this.compressor);
        clapperThumpOsc.start(now);
        clapperThumpOsc.stop(now + 0.07);

        // Warm metallic ring transient (tuned mid frequencies, not harsh screech)
        [680, 1120, 1680].forEach((freq, idx) => {
            const metalOsc = ctx.createOscillator();
            const metalGain = ctx.createGain();
            metalOsc.type = 'triangle';
            metalOsc.frequency.setValueAtTime(freq, now);

            metalGain.gain.setValueAtTime(0.001, now);
            metalGain.gain.linearRampToValueAtTime(0.18 - idx * 0.04, now + 0.003);
            metalGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

            metalOsc.connect(metalGain);
            metalGain.connect(this.compressor!);
            metalOsc.start(now);
            metalOsc.stop(now + 0.09);
        });

        // ── 2. Inharmonic Ashtadhatu Bell Partials with Dual-Mode Acoustic Beating ──
        // Fundamental f0 = 349.2 Hz (F4, Vedic sacred resonance)
        const bellPartials = [
            // Deep lingering Hum Tone (~0.5x f0) with gentle 1.2 Hz acoustic beat
            { freq: 174.6, gain: 0.55, decay: 6.8, type: 'sine' as OscillatorType },
            { freq: 175.8, gain: 0.38, decay: 6.5, type: 'sine' as OscillatorType },

            // Prime / Fundamental Tone (1.0x f0) with 1.5 Hz beat
            { freq: 349.2, gain: 0.75, decay: 5.6, type: 'sine' as OscillatorType },
            { freq: 350.7, gain: 0.52, decay: 5.2, type: 'sine' as OscillatorType },

            // Tierce / Minor Third (~1.19x f0) - iconic Indian bronze timbre
            { freq: 415.2, gain: 0.58, decay: 4.8, type: 'sine' as OscillatorType },
            { freq: 416.6, gain: 0.36, decay: 4.5, type: 'sine' as OscillatorType },

            // Quint / Fifth (~1.5x f0)
            { freq: 523.2, gain: 0.44, decay: 4.0, type: 'sine' as OscillatorType },

            // Nominal / Octave (2.0x f0) with 2.2 Hz beat
            { freq: 698.4, gain: 0.42, decay: 3.4, type: 'sine' as OscillatorType },
            { freq: 700.6, gain: 0.28, decay: 3.1, type: 'sine' as OscillatorType },

            // Super-Octave & High Harmonic Bells
            { freq: 960.0, gain: 0.26, decay: 2.4, type: 'sine' as OscillatorType },
            { freq: 1220.0, gain: 0.18, decay: 1.8, type: 'sine' as OscillatorType },
            { freq: 1540.0, gain: 0.12, decay: 1.3, type: 'sine' as OscillatorType },
            { freq: 2080.0, gain: 0.07, decay: 0.8, type: 'sine' as OscillatorType },
        ];

        // ── 3. Temple Mandapam Spatial Acoustic Reverb Network ──
        const reverbInput = ctx.createGain();
        reverbInput.gain.setValueAtTime(0.32, now);

        const delayTaps = [0.042, 0.086, 0.138];
        delayTaps.forEach((delayTime, idx) => {
            const delay = ctx.createDelay();
            delay.delayTime.setValueAtTime(delayTime, now);

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1800 - idx * 350, now);

            const feedback = ctx.createGain();
            feedback.gain.setValueAtTime(0.24 - idx * 0.04, now);

            reverbInput.connect(delay);
            delay.connect(filter);
            filter.connect(feedback);
            feedback.connect(delay);

            filter.connect(this.compressor!);
        });

        // Trigger each bell partial with smooth 3ms attack to avoid digital clicks
        bellPartials.forEach(({ freq, gain, decay, type }) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            // Click-free exponential envelope
            gainNode.gain.setValueAtTime(0.001, now);
            gainNode.gain.linearRampToValueAtTime(gain, now + 0.004);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

            osc.connect(gainNode);
            gainNode.connect(this.compressor!);
            gainNode.connect(reverbInput);

            osc.start(now);
            osc.stop(now + decay + 0.05);
        });
    }

    /**
     * Plays peaceful sacred Aarti Diya Chime (दीपदानम् / Celestial Light Spark).
     * Replaces artificial electronic pitch bends with a serene, harmonic singing chime
     * (C6 + G6 + C7) and warm 528 Hz meditative tone.
     */
    public playDiyaLight() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx || !this.compressor) return;

        const now = ctx.currentTime;

        // Divine Singing Chime Harmonics (Pure, peaceful, peaceful temple chime)
        const chimeHarmonics = [
            { freq: 528.0, gain: 0.16, decay: 1.8 },   // Warm Solfeggio heart foundation
            { freq: 1046.5, gain: 0.32, decay: 2.2 },  // C6 (Primary peaceful bell tone)
            { freq: 1048.2, gain: 0.20, decay: 2.0 },  // C6 subtle chorus beat
            { freq: 1567.98, gain: 0.26, decay: 1.8 }, // G6 (Divine fifth)
            { freq: 2093.0, gain: 0.14, decay: 1.2 },  // C7 (Crystalline sparkle)
            { freq: 3136.0, gain: 0.06, decay: 0.7 },  // G7 (Delicate ether shimmer)
        ];

        chimeHarmonics.forEach(({ freq, gain, decay }) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            // Gentle soft-touch attack (4ms) and peaceful exponential decay
            gainNode.gain.setValueAtTime(0.001, now);
            gainNode.gain.linearRampToValueAtTime(gain, now + 0.005);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

            osc.connect(gainNode);
            gainNode.connect(this.compressor!);

            osc.start(now);
            osc.stop(now + decay + 0.05);
        });
    }

    /**
     * Plays continuous double-bell toll (Dong... Dong!) for major ceremonies or aartis.
     */
    public playDoubleChime() {
        this.playTempleBell();
        setTimeout(() => {
            this.playTempleBell();
        }, 950);
    }

    public toggleMute(): boolean {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    public getMuted(): boolean {
        return this.isMuted;
    }
}

export const templeAudio = new TempleAudioManager();
