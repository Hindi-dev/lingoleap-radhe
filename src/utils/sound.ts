// Synthesized UI sound effects using Web Audio API (no external audio assets required)

class SoundEffects {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    delay: number = 0,
    volume: number = 0.14
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  }

  public tap() {
    this.playTone(520, 0.05, 'sine', 0, 0.06);
  }

  public correct() {
    this.playTone(523.25, 0.12, 'triangle', 0, 0.15); // C5
    this.playTone(659.25, 0.18, 'triangle', 0.08, 0.16); // E5
  }

  public wrong() {
    this.playTone(220, 0.14, 'sawtooth', 0, 0.09);
    this.playTone(175, 0.22, 'sawtooth', 0.1, 0.09);
  }

  public complete() {
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((note, idx) => {
      this.playTone(note, 0.22, 'triangle', idx * 0.09, 0.16);
    });
  }
}

export const sfx = new SoundEffects();
