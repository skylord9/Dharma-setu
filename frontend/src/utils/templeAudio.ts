// Synthesizes authentic sacred temple sounds using browser Web Audio API
// Mathematically modeled based on real Ashtadhatu (eight-metal) bronze temple bell acoustics.
// Inharmonic partials, physical clapper strike transient, dual-mode beating, and stone mandapam reverb.
// Zero external asset downloads required! Zero latency, works completely offline.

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
                
                // Master dynamics compressor to ensure smooth acoustic presence without digital clipping
                this.compressor = this.ctx.createDynamicsCompressor();
                this.compressor.threshold.setValueAtTime(-18, this.ctx.currentTime);
                this.compressor.knee.setValueAtTime(12, this.ctx.currentTime);
                this.compressor.ratio.setValueAtTime(6, this.ctx.currentTime);
                this.compressor.attack.setValueAtTime(0.003, this.ctx.currentTime);
                this.compressor.release.setValueAtTime(0.35, this.ctx.currentTime);

                this.masterGain = this.ctx.createGain();
                this.masterGain.gain.setValueAtTime(0.9, this.ctx.currentTime);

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
     * Plays authentic Ashtadhatu Bronze Temple Bell (घण्टानाद / Ghantanaad).
     * Features:
     * 1. Metallic clapper impact transient (sharp physical attack)
     * 2. Inharmonic modal partials (Hum, Prime, Minor-Third Tierce, Quint, Nominal, Super-Octaves)
     * 3. Acoustic beating (fluttering 1.8 Hz undulation between orthogonal modes)
     * 4. Multi-tap stone mandapam spatial reverberation
     */
    public playTempleBell() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx || !this.compressor) return;

        const now = ctx.currentTime;

        // ── 1. Metallic Clapper Strike Transient (Impact 'Clink/Clang' in first 35ms) ──
        const strikeGain = ctx.createGain();
        strikeGain.gain.setValueAtTime(0.45, now);
        strikeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        // Clapper strike high-frequency metallic resonators
        [2840, 3620, 4780, 6150].forEach((freq) => {
            const strikeOsc = ctx.createOscillator();
            strikeOsc.type = 'triangle';
            strikeOsc.frequency.setValueAtTime(freq, now);
            strikeOsc.connect(strikeGain);
            strikeOsc.start(now);
            strikeOsc.stop(now + 0.05);
        });
        strikeGain.connect(this.compressor);

        // ── 2. Inharmonic Ashtadhatu Bell Partials with Dual-Mode Acoustic Beating ──
        // Real heavy bronze bells have inharmonic modes: Hum (0.5x), Prime (1.0x), Tierce (~1.19x minor 3rd),
        // Quint (~1.5x), Nominal (2.0x), and super-octaves.
        // Slight frequency detuning between paired modes produces the sacred rolling 'wouuu-wouuu' flutter.
        const bellPartials = [
            // Deep lingering Hum Tone (octave below fundamental)
            { freq: 216.0, gain: 0.60, decay: 6.8, type: 'sine' as OscillatorType },
            { freq: 217.4, gain: 0.40, decay: 6.5, type: 'sine' as OscillatorType }, // 1.4 Hz beat

            // Prime / Fundamental Tone
            { freq: 432.0, gain: 0.85, decay: 5.6, type: 'sine' as OscillatorType },
            { freq: 433.8, gain: 0.60, decay: 5.4, type: 'sine' as OscillatorType }, // 1.8 Hz beat

            // Tierce (The iconic Minor Third partial that gives bronze bells their authentic timbre)
            { freq: 513.8, gain: 0.68, decay: 4.8, type: 'sine' as OscillatorType },
            { freq: 515.2, gain: 0.45, decay: 4.6, type: 'sine' as OscillatorType }, // 1.4 Hz beat

            // Quint (Fifth)
            { freq: 647.5, gain: 0.52, decay: 4.2, type: 'sine' as OscillatorType },

            // Nominal (Octave above prime)
            { freq: 864.0, gain: 0.58, decay: 3.6, type: 'sine' as OscillatorType },
            { freq: 866.5, gain: 0.35, decay: 3.4, type: 'sine' as OscillatorType }, // 2.5 Hz beat

            // Super-Octave & High Partials
            { freq: 1188.0, gain: 0.38, decay: 2.8, type: 'sine' as OscillatorType },
            { freq: 1296.0, gain: 0.28, decay: 2.4, type: 'sine' as OscillatorType },
            { freq: 1728.0, gain: 0.22, decay: 1.8, type: 'sine' as OscillatorType },
            { freq: 2350.0, gain: 0.14, decay: 1.2, type: 'sine' as OscillatorType },
            { freq: 3120.0, gain: 0.08, decay: 0.8, type: 'sine' as OscillatorType },
        ];

        // ── 3. Temple Mandapam Acoustic Reverb Network (Multi-tap spatial feedback) ──
        const reverbInput = ctx.createGain();
        reverbInput.gain.setValueAtTime(0.35, now);

        const delayTaps = [0.038, 0.072, 0.115, 0.165];
        delayTaps.forEach((delayTime, idx) => {
            const delay = ctx.createDelay();
            delay.delayTime.setValueAtTime(delayTime, now);

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2200 - idx * 300, now);

            const feedback = ctx.createGain();
            feedback.gain.setValueAtTime(0.28 - idx * 0.04, now);

            reverbInput.connect(delay);
            delay.connect(filter);
            filter.connect(feedback);
            feedback.connect(delay);

            filter.connect(this.compressor!);
        });

        // Instantiate and trigger each bell partial
        bellPartials.forEach(({ freq, gain, decay, type }) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);

            // Natural exponential acoustic decay curve
            gainNode.gain.setValueAtTime(gain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

            osc.connect(gainNode);

            // Direct sound to compressor + acoustic reverb wash
            gainNode.connect(this.compressor!);
            gainNode.connect(reverbInput);

            osc.start(now);
            osc.stop(now + decay);
        });
    }

    /**
     * Plays gentle sacred deepam spark / diya lighting chime (528 Hz Love/Creation frequency).
     */
    public playDiyaLight() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx || !this.compressor) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, now);
        osc.frequency.exponentialRampToValueAtTime(1056, now + 0.4);

        gainNode.gain.setValueAtTime(0.25, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

        osc.connect(gainNode);
        gainNode.connect(this.compressor);

        osc.start(now);
        osc.stop(now + 1.4);
    }

    /**
     * Plays continuous double-bell toll (Dong... Dong!) for major ceremonies or aartis.
     */
    public playDoubleChime() {
        this.playTempleBell();
        setTimeout(() => {
            this.playTempleBell();
        }, 900);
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
