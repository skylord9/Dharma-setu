// Synthesizes authentic sacred temple sounds using browser Web Audio API
// No external asset downloads required! Zero latency, works offline.

class TempleAudioManager {
    private ctx: AudioContext | null = null;
    private isMuted: boolean = false;

    private getContext(): AudioContext | null {
        if (typeof window === 'undefined') return null;
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
        return this.ctx;
    }

    public playTempleBell() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        // Brass temple bell resonance partials (432 Hz Pythagorean sacred tuning)
        const partials = [
            { freq: 432, gain: 0.65, decay: 4.2 },
            { freq: 864, gain: 0.35, decay: 3.2 },
            { freq: 1296, gain: 0.22, decay: 2.4 },
            { freq: 1728, gain: 0.15, decay: 1.8 },
            { freq: 2592, gain: 0.08, decay: 1.2 },
            { freq: 3456, gain: 0.04, decay: 0.8 },
        ];

        partials.forEach(({ freq, gain, decay }) => {
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gainNode.gain.setValueAtTime(gain, now);
            gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

            osc.connect(gainNode);
            gainNode.connect(ctx.destination);

            osc.start(now);
            osc.stop(now + decay);
        });
    }

    public playDiyaLight() {
        if (this.isMuted) return;
        const ctx = this.getContext();
        if (!ctx) return;

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(528, now);
        osc.frequency.exponentialRampToValueAtTime(792, now + 0.3);

        gainNode.gain.setValueAtTime(0.2, now);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 1.2);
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
