/**
 * Gentle ambient background music engine.
 *
 * To swap in your own soundtrack later, set `CUSTOM_AUDIO_URL` to a relative
 * path inside `public/` (e.g., './music/theme.mp3') or a hosted audio URL.
 */
const CUSTOM_AUDIO_URL: string | null = null;

// Warm F major 7 / Dm9 / Bb maj7 / C9 progression (gentle piano/harp frequencies in Hz)
const CHORD_PROGRESSION: number[][] = [
  [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
  [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
  [116.54, 174.61, 220.0, 293.66, 349.23], // Bbmaj7
  [130.81, 196.0, 246.94, 293.66, 329.63], // Cadd9
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private intervalId: number | null = null;
  private chordIndex = 0;
  private noteIndex = 0;
  private isPlaying = false;

  private ensureAudioContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;
    filter.Q.value = 0.6;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    filter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);
    this.outputNode = filter;
  }

  private outputNode: AudioNode | null = null;

  private playSoftNote(freq: number, duration: number, volume: number) {
    if (!this.ctx || !this.outputNode) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.linearRampToValueAtTime(volume, now + 0.35);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(volume * 0.14, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.7);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(noteGain);
    noteGain.connect(this.outputNode);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.1);
    overtone.stop(now + duration + 0.1);
  }

  private tickArpeggio() {
    if (!this.isPlaying || !this.ctx || this.ctx.state !== 'running') return;
    const chord = CHORD_PROGRESSION[this.chordIndex];

    // Play bass drone gently at start of each chord bar
    if (this.noteIndex === 0) {
      this.playSoftNote(chord[0], 5.8, 0.13);
    }

    const freq = chord[this.noteIndex % chord.length];
    this.playSoftNote(freq * (this.noteIndex >= 4 ? 2 : 1), 3.6, 0.085);

    this.noteIndex += 1;
    if (this.noteIndex >= 5) {
      this.noteIndex = 0;
      this.chordIndex = (this.chordIndex + 1) % CHORD_PROGRESSION.length;
    }
  }

  public async start(): Promise<boolean> {
    if (CUSTOM_AUDIO_URL) {
      if (!this.audioEl) {
        this.audioEl = new Audio(CUSTOM_AUDIO_URL);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.28;
      }
      try {
        await this.audioEl.play();
        this.isPlaying = true;
        return true;
      } catch {
        return false;
      }
    }

    try {
      this.ensureAudioContext();
      if (!this.ctx || !this.masterGain) return false;
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.32, now + 1.2);

      this.isPlaying = true;
      if (this.intervalId === null) {
        this.tickArpeggio();
        this.intervalId = window.setInterval(() => this.tickArpeggio(), 1150);
      }
      return true;
    } catch {
      return false;
    }
  }

  public stop(): void {
    this.isPlaying = false;

    if (this.audioEl) {
      this.audioEl.pause();
    }

    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }
}

export const ambientAudio = new AmbientAudioEngine();
