/**
 * Sloka Audio Engine
 * Provides sacred temple acoustics:
 *  - 4-string Tanpura drone simulation (Sa-Pa-Sa-Sa)
 *  - Temple Bell / Singing Bowl chime on chant initiation & completion
 *  - Voice synthesis helper for Vedic chanting cadence
 */

export class SlokaAudioEngine {
    private ctx: AudioContext | null = null;
    private masterGain: GainNode | null = null;
    private tanpuraOscs: OscillatorNode[] = [];
    private tanpuraGains: GainNode[] = [];
    private tanpuraLfos: OscillatorNode[] = [];
    private isTanpuraPlaying = false;

    private getContext(): AudioContext {
        if (!this.ctx || this.ctx.state === 'closed') {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            this.ctx = new AudioContextClass();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.ctx;
    }

    /**
     * Start sacred Tanpura drone
     * Base frequency: 136.1 Hz (Sacred Om cosmic frequency)
     * Strings: Pa (204.15 Hz), Sa' (272.2 Hz), Sa' (272.2 Hz), Sa (136.1 Hz)
     */
    startTanpura(baseFreq: number = 136.1): void {
        this.stopTanpura();
        const ctx = this.getContext();

        this.masterGain = ctx.createGain();
        this.masterGain.gain.setValueAtTime(0, ctx.currentTime);
        this.masterGain.connect(ctx.destination);

        // Low-pass filter to give warm temple resonance
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, ctx.currentTime);
        filter.Q.setValueAtTime(1.2, ctx.currentTime);
        filter.connect(this.masterGain);

        // 4 strings of a classical tanpura
        const strings = [
            { freq: baseFreq * 1.5, rate: 0.22, delay: 0.0, gain: 0.12 },   // Pa (Fifth)
            { freq: baseFreq * 2.0, rate: 0.24, delay: 0.5, gain: 0.10 },   // Sa' (Higher Octave)
            { freq: baseFreq * 2.0, rate: 0.23, delay: 1.0, gain: 0.10 },   // Sa' (Higher Octave)
            { freq: baseFreq * 1.0, rate: 0.20, delay: 1.5, gain: 0.18 },   // Kharaj Sa (Root fundamental)
        ];

        strings.forEach((str) => {
            const osc = ctx.createOscillator();
            osc.type = 'triangle'; // Richer overtones than sine
            osc.frequency.setValueAtTime(str.freq, ctx.currentTime);

            // Subtle harmonic layer
            const harmonicOsc = ctx.createOscillator();
            harmonicOsc.type = 'sine';
            harmonicOsc.frequency.setValueAtTime(str.freq * 2, ctx.currentTime);

            const strGain = ctx.createGain();
            strGain.gain.setValueAtTime(str.gain, ctx.currentTime);

            // LFO for rhythmic plucking / breathing effect
            const lfo = ctx.createOscillator();
            lfo.type = 'sine';
            lfo.frequency.setValueAtTime(str.rate, ctx.currentTime);

            const lfoGain = ctx.createGain();
            lfoGain.gain.setValueAtTime(str.gain * 0.4, ctx.currentTime);

            lfo.connect(lfoGain);
            lfoGain.connect(strGain.gain);

            osc.connect(strGain);
            harmonicOsc.connect(strGain);
            strGain.connect(filter);

            osc.start();
            harmonicOsc.start();
            lfo.start();

            this.tanpuraOscs.push(osc, harmonicOsc);
            this.tanpuraLfos.push(lfo);
            this.tanpuraGains.push(strGain);
        });

        // Sub-bass Om foundation
        const subOsc = ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(baseFreq / 2, ctx.currentTime);
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.08, ctx.currentTime);
        subOsc.connect(subGain);
        subGain.connect(filter);
        subOsc.start();
        this.tanpuraOscs.push(subOsc);
        this.tanpuraGains.push(subGain);

        // Smooth fade in
        this.masterGain.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 1.5);
        this.isTanpuraPlaying = true;
    }

    /**
     * Stop Tanpura with smooth fade out
     */
    stopTanpura(): void {
        if (!this.ctx || !this.masterGain || !this.isTanpuraPlaying) return;

        const ctx = this.ctx;
        const now = ctx.currentTime;

        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0, now + 1.2);

        setTimeout(() => {
            this.tanpuraOscs.forEach(o => { try { o.stop(); } catch { } });
            this.tanpuraLfos.forEach(o => { try { o.stop(); } catch { } });
            this.tanpuraOscs = [];
            this.tanpuraLfos = [];
            this.tanpuraGains = [];
            this.isTanpuraPlaying = false;
        }, 1300);
    }

    /**
     * Play resonant temple singing bowl / bronze bell chime
     */
    playTempleBell(): void {
        const ctx = this.getContext();
        const now = ctx.currentTime;

        const bellGain = ctx.createGain();
        bellGain.gain.setValueAtTime(0.35, now);
        bellGain.gain.exponentialRampToValueAtTime(0.001, now + 5.5);
        bellGain.connect(ctx.destination);

        // Bell fundamental and authentic inharmonic partials
        const partials = [
            { freq: 432, gain: 0.35, decay: 5.0 },
            { freq: 864, gain: 0.18, decay: 4.0 },
            { freq: 1195, gain: 0.14, decay: 3.0 },
            { freq: 1728, gain: 0.08, decay: 2.2 },
            { freq: 2592, gain: 0.04, decay: 1.5 },
        ];

        partials.forEach(p => {
            const osc = ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(p.freq, now);
            osc.frequency.linearRampToValueAtTime(p.freq * 0.998, now + p.decay);

            const g = ctx.createGain();
            g.gain.setValueAtTime(p.gain, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + p.decay);

            osc.connect(g);
            g.connect(bellGain);

            osc.start(now);
            osc.stop(now + p.decay + 0.1);
        });
    }

    get isPlaying(): boolean {
        return this.isTanpuraPlaying;
    }

    destroy(): void {
        this.stopTanpura();
        setTimeout(() => {
            if (this.ctx && this.ctx.state !== 'closed') {
                this.ctx.close().catch(() => { });
            }
        }, 1500);
    }
}

export const slokaAudioEngine = new SlokaAudioEngine();
