// Web Audio API music synthesizer + HTML5 audio stream support
// When a streamUrl is provided, routes through MediaElementSource → EQ → Analyser
// Falls back to generative synthesis when no stream URL is available

type OscType = OscillatorType;

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
export const EQ_LABELS = ["32", "64", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"];

export const EQ_PRESETS: Record<string, number[]> = {
  Flat:        [0,  0,  0,  0,  0,  0,  0,  0,  0,  0],
  "Bass Boost":[6,  5,  3,  1,  0,  0,  0,  0,  0,  0],
  "Treble Boost":[0, 0,  0,  0,  0,  0,  1,  2,  4,  6],
  Vocal:       [0,  0,  0,  2,  3,  3,  2,  1,  0, -1],
  Rock:        [4,  3,  1,  0, -1,  0,  1,  2,  3,  4],
  Electronic:  [5,  4,  1, -1, -2,  0,  0,  2,  3,  4],
  Jazz:        [0,  0,  0,  2,  3,  2,  0,  0,  1,  2],
  Classical:   [0,  0,  0,  0,  0,  1,  2,  2,  2,  1],
};

interface GenreProfile {
  bpm: number;
  scale: number[];
  root: number;
  bassOsc: OscType;
  melodyOsc: OscType;
  padOsc: OscType;
  bassGain: number;
  melodyGain: number;
  padGain: number;
  reverbWet: number;
  filterFreq: number;
  filterQ: number;
}

const GENRE_PROFILES: Record<string, GenreProfile> = {
  "Pop": { bpm:118,scale:[0,2,4,5,7,9,11],root:60,bassOsc:"sine",melodyOsc:"sine",padOsc:"sine",bassGain:0.5,melodyGain:0.25,padGain:0.18,reverbWet:0.3,filterFreq:3500,filterQ:1.2 },
  "Hip-Hop": { bpm:88,scale:[0,3,5,7,10,12],root:55,bassOsc:"sawtooth",melodyOsc:"triangle",padOsc:"sawtooth",bassGain:0.65,melodyGain:0.2,padGain:0.12,reverbWet:0.2,filterFreq:700,filterQ:2.0 },
  "R&B": { bpm:96,scale:[0,2,3,5,7,9,10],root:58,bassOsc:"sine",melodyOsc:"triangle",padOsc:"sine",bassGain:0.55,melodyGain:0.22,padGain:0.2,reverbWet:0.4,filterFreq:2200,filterQ:1.0 },
  "Rock": { bpm:138,scale:[0,2,3,5,7,8,10],root:52,bassOsc:"sawtooth",melodyOsc:"sawtooth",padOsc:"square",bassGain:0.6,melodyGain:0.28,padGain:0.15,reverbWet:0.15,filterFreq:1800,filterQ:2.5 },
  "Electronic": { bpm:128,scale:[0,2,3,5,7,8,10],root:57,bassOsc:"sawtooth",melodyOsc:"sawtooth",padOsc:"square",bassGain:0.6,melodyGain:0.28,padGain:0.15,reverbWet:0.35,filterFreq:2800,filterQ:3.0 },
  "Latin": { bpm:110,scale:[0,2,4,5,7,9,11],root:62,bassOsc:"triangle",melodyOsc:"sine",padOsc:"triangle",bassGain:0.5,melodyGain:0.3,padGain:0.16,reverbWet:0.25,filterFreq:3000,filterQ:1.5 },
  "K-Pop": { bpm:124,scale:[0,2,4,5,7,9,11],root:64,bassOsc:"sine",melodyOsc:"sine",padOsc:"sine",bassGain:0.45,melodyGain:0.3,padGain:0.2,reverbWet:0.35,filterFreq:4000,filterQ:1.0 },
  "Jazz": { bpm:96,scale:[0,2,3,5,7,9,10,12],root:57,bassOsc:"sine",melodyOsc:"sine",padOsc:"triangle",bassGain:0.4,melodyGain:0.25,padGain:0.18,reverbWet:0.5,filterFreq:1800,filterQ:0.8 },
  "Classical": { bpm:76,scale:[0,2,4,5,7,9,11],root:60,bassOsc:"sine",melodyOsc:"sine",padOsc:"triangle",bassGain:0.35,melodyGain:0.3,padGain:0.22,reverbWet:0.55,filterFreq:2500,filterQ:0.7 },
  "Indie": { bpm:112,scale:[0,2,4,5,7,9,11],root:60,bassOsc:"triangle",melodyOsc:"sine",padOsc:"triangle",bassGain:0.45,melodyGain:0.25,padGain:0.2,reverbWet:0.4,filterFreq:2800,filterQ:1.0 },
  "Country": { bpm:102,scale:[0,2,4,5,7,9,11],root:64,bassOsc:"triangle",melodyOsc:"triangle",padOsc:"sine",bassGain:0.45,melodyGain:0.3,padGain:0.15,reverbWet:0.3,filterFreq:2200,filterQ:1.0 },
  "Afrobeats": { bpm:105,scale:[0,2,4,7,9],root:60,bassOsc:"sine",melodyOsc:"triangle",padOsc:"sine",bassGain:0.58,melodyGain:0.28,padGain:0.16,reverbWet:0.25,filterFreq:2600,filterQ:1.2 },
  "Bollywood": { bpm:110,scale:[0,2,4,5,7,9,11],root:62,bassOsc:"sine",melodyOsc:"sine",padOsc:"triangle",bassGain:0.5,melodyGain:0.28,padGain:0.18,reverbWet:0.3,filterFreq:3000,filterQ:1.2 },
  "Reggaeton": { bpm:98,scale:[0,2,3,5,7,8,10],root:57,bassOsc:"sawtooth",melodyOsc:"sine",padOsc:"sine",bassGain:0.65,melodyGain:0.25,padGain:0.15,reverbWet:0.2,filterFreq:2500,filterQ:1.5 },
  "J-Pop": { bpm:128,scale:[0,2,4,5,7,9,11],root:64,bassOsc:"sine",melodyOsc:"sine",padOsc:"sine",bassGain:0.45,melodyGain:0.3,padGain:0.2,reverbWet:0.4,filterFreq:4200,filterQ:1.0 },
};

const DEFAULT_PROFILE: GenreProfile = GENRE_PROFILES["Pop"];

function midiToFreq(midi: number): number { return 440 * Math.pow(2, (midi - 69) / 12); }

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 0) / 0xffffffff);
  };
}

function playNote(ctx: AudioContext, dest: AudioNode, freq: number, oscType: OscType, gain: number, time: number, duration: number) {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = oscType;
  osc.frequency.setValueAtTime(freq, time);
  osc.detune.setValueAtTime((Math.random() - 0.5) * 8, time);
  const attack = Math.min(0.04, duration * 0.1);
  const release = Math.min(0.12, duration * 0.3);
  gainNode.gain.setValueAtTime(0, time);
  gainNode.gain.linearRampToValueAtTime(gain, time + attack);
  gainNode.gain.setValueAtTime(gain, time + duration - release);
  gainNode.gain.linearRampToValueAtTime(0, time + duration);
  osc.connect(gainNode);
  gainNode.connect(dest);
  osc.start(time);
  osc.stop(time + duration + 0.05);
}

function playKick(ctx: AudioContext, dest: AudioNode, time: number, gain: number) {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
  gainNode.gain.setValueAtTime(gain, time);
  gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
  osc.connect(gainNode);
  gainNode.connect(dest);
  osc.start(time);
  osc.stop(time + 0.3);
}

function playHihat(ctx: AudioContext, dest: AudioNode, time: number, gain: number) {
  const bufferSize = ctx.sampleRate * 0.05;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const hipass = ctx.createBiquadFilter();
  hipass.type = "highpass";
  hipass.frequency.value = 6000;
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(gain * 0.4, time);
  gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
  src.connect(hipass);
  hipass.connect(gainNode);
  gainNode.connect(dest);
  src.start(time);
  src.stop(time + 0.06);
}

function createReverb(ctx: AudioContext): ConvolverNode {
  const convolver = ctx.createConvolver();
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * 1.5;
  const impulse = ctx.createBuffer(2, length, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.5);
    }
  }
  convolver.buffer = impulse;
  return convolver;
}

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private eqBands: BiquadFilterNode[] = [];
  private analyser: AnalyserNode | null = null;

  // Synthesis mode
  private scheduledUntil = 0;
  private timerId: number | null = null;
  private running = false;
  private profile: GenreProfile = DEFAULT_PROFILE;
  private rand: () => number = seededRandom(1);
  private readonly lookahead = 0.2;
  private readonly scheduleInterval = 100;
  private bassPattern: number[] = [];
  private melodyPattern: number[] = [];
  private padPattern: number[] = [];
  private beatIndex = 0;

  // Stream mode
  private audioEl: HTMLAudioElement | null = null;
  private mediaSource: MediaElementAudioSourceNode | null = null;
  private _streamMode = false;
  private _streamEnded = false;

  // Error callback — set by PlayerContext
  onStreamError: (() => void) | null = null;

  initialize() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.8;

    let prev: AudioNode = this.masterGain;
    this.eqBands = [];
    for (const freq of EQ_FREQUENCIES) {
      const band = this.ctx.createBiquadFilter();
      band.type = "peaking";
      band.frequency.value = freq;
      band.Q.value = 1.4;
      band.gain.value = 0;
      prev.connect(band);
      prev = band;
      this.eqBands.push(band);
    }

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 512;
    this.analyser.smoothingTimeConstant = 0.85;
    prev.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  getAnalyser(): AnalyserNode | null { return this.analyser; }
  setEQGain(bandIndex: number, gainDb: number) {
    if (this.eqBands[bandIndex]) this.eqBands[bandIndex].gain.value = Math.max(-12, Math.min(12, gainDb));
  }
  getEQGains(): number[] { return this.eqBands.map(b => b.gain.value); }
  applyEQPreset(name: string) {
    const preset = EQ_PRESETS[name];
    if (!preset) return;
    preset.forEach((gain, i) => this.setEQGain(i, gain));
  }

  // ── Stream mode ────────────────────────────────────────────────────────────

  playStream(url: string, volume: number): void {
    this.initialize();
    if (!this.ctx || !this.masterGain) return;

    // Stop synthesis
    this._stopSynthesis();

    // Resume AudioContext if suspended
    if (this.ctx.state === "suspended") this.ctx.resume();

    // Clean up previous stream
    this._cleanupStream();

    this._streamEnded = false;
    this._streamMode = true;

    this.audioEl = new Audio();
    this.audioEl.preload = "auto";
    this.audioEl.crossOrigin = "anonymous";
    this.audioEl.volume = 1;

    // Create media element source BEFORE setting src (avoids double-decode)
    this.mediaSource = this.ctx.createMediaElementSource(this.audioEl);
    this.mediaSource.connect(this.masterGain);

    this.audioEl.addEventListener("ended", () => { this._streamEnded = true; });
    const thisEl = this.audioEl;
    this.audioEl.addEventListener("error", (e) => {
      // Guard: ignore errors from stale audio elements. When _cleanupStream()
      // sets the old element's src="", the browser fires an async "error" event
      // on it — if we don't filter it out, that stale error sets isPlaying=false
      // right after a new song starts, making the player show "paused" while audio plays.
      if (e.target !== thisEl || thisEl !== this.audioEl) return;
      console.warn("AudioEngine stream error:", e);
      this.onStreamError?.();
    });

    this.masterGain.gain.setValueAtTime(volume * 0.85, this.ctx.currentTime);

    this.audioEl.src = url;
    this.audioEl.play().catch((err) => {
      console.warn("AudioEngine play() rejected:", err);
    });
  }

  isStreamMode(): boolean { return this._streamMode; }
  isStreamEnded(): boolean { return this._streamEnded; }
  getStreamCurrentTime(): number { return this.audioEl?.currentTime ?? 0; }
  getStreamDuration(): number { return this.audioEl?.duration ?? 0; }

  seekStream(pct: number, durationSec: number): void {
    if (this.audioEl && durationSec > 0) {
      this.audioEl.currentTime = Math.max(0, Math.min(pct, 1)) * durationSec;
    }
  }

  private _cleanupStream(): void {
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = "";
      try { this.audioEl.load(); } catch {}
      this.audioEl = null;
    }
    if (this.mediaSource) {
      try { this.mediaSource.disconnect(); } catch {}
      this.mediaSource = null;
    }
    this._streamMode = false;
    this._streamEnded = false;
  }

  // ── Synthesis mode ─────────────────────────────────────────────────────────

  private _stopSynthesis(): void {
    this.running = false;
    if (this.timerId !== null) { clearInterval(this.timerId); this.timerId = null; }
  }

  private buildPatterns(genre: string, songId: number) {
    const profile = GENRE_PROFILES[genre] || DEFAULT_PROFILE;
    this.profile = profile;
    this.rand = seededRandom(songId * 31337);
    const { scale, root } = profile;
    const rand = this.rand;
    this.bassPattern = Array.from({ length: 8 }, () => {
      const choices = [root - 24, root - 24 + 7, root - 24 + 5, root - 24 + 12];
      return choices[Math.floor(rand() * choices.length)];
    });
    this.melodyPattern = Array.from({ length: 16 }, () => {
      const degree = Math.floor(rand() * scale.length);
      const oct = Math.floor(rand() * 2);
      return root + scale[degree] + oct * 12;
    });
    const chordTones = [root - 12, root - 12 + scale[Math.min(2, scale.length-1)], root - 12 + scale[Math.min(4, scale.length-1)]];
    this.padPattern = Array.from({ length: 4 }, (_, i) => chordTones[i % chordTones.length]);
    this.beatIndex = 0;
  }

  start(genre: string, songId: number, volume: number) {
    this.initialize();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") this.ctx.resume();

    // Stop stream mode
    this._cleanupStream();

    this._stopSynthesis();
    this.buildPatterns(genre, songId);
    this.masterGain.gain.setValueAtTime(volume * 0.85, this.ctx.currentTime);
    this.scheduledUntil = this.ctx.currentTime;
    this.running = true;
    this.beatIndex = 0;
    this.scheduleAhead();
    this.timerId = window.setInterval(() => { if (this.running) this.scheduleAhead(); }, this.scheduleInterval);
  }

  private scheduleAhead() {
    if (!this.ctx || !this.masterGain || !this.running) return;
    const { bpm, bassOsc, melodyOsc, padOsc, bassGain, melodyGain, padGain, reverbWet, filterFreq, filterQ } = this.profile;
    const beatDuration = 60 / bpm;
    const now = this.ctx.currentTime;
    const until = now + this.lookahead;

    const reverb = createReverb(this.ctx);
    const reverbGain = this.ctx.createGain();
    reverbGain.gain.value = reverbWet;
    reverb.connect(reverbGain);
    reverbGain.connect(this.masterGain);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = filterQ;
    filter.connect(this.masterGain);
    filter.connect(reverb);

    while (this.scheduledUntil < until) {
      const t = this.scheduledUntil;
      const bi = this.beatIndex;

      if (bi % 4 === 0) playKick(this.ctx, this.masterGain, t, 0.55);
      if (bi % 2 === 0) playHihat(this.ctx, this.masterGain, t, 0.6);
      if (bi % 4 === 3) playHihat(this.ctx, this.masterGain, t + beatDuration * 0.5, 0.35);

      const bassMidi = this.bassPattern[bi % this.bassPattern.length];
      playNote(this.ctx, filter, midiToFreq(bassMidi), bassOsc, bassGain, t, beatDuration * 0.8);

      if (bi % 2 === 0) {
        const padMidi = this.padPattern[(bi / 2) % this.padPattern.length];
        [padMidi, padMidi + 4, padMidi + 7].forEach(m => {
          playNote(this.ctx!, filter, midiToFreq(m), padOsc, padGain * 0.5, t, beatDuration * 1.8);
        });
      }

      if (this.rand() > 0.45) {
        const melIdx = bi % this.melodyPattern.length;
        const melFreq = midiToFreq(this.melodyPattern[melIdx]);
        playNote(this.ctx, filter, melFreq, melodyOsc, melodyGain, t + beatDuration * (this.rand() * 0.3), beatDuration * 0.55);
      }

      this.scheduledUntil += beatDuration;
      this.beatIndex++;
    }
  }

  // ── Shared controls ────────────────────────────────────────────────────────

  stop() {
    this._stopSynthesis();
    this._cleanupStream();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.08);
    }
  }

  setVolume(v: number) {
    if (this.ctx && this.masterGain) this.masterGain.gain.setValueAtTime(v * 0.85, this.ctx.currentTime);
    if (this._streamMode && this.audioEl) this.audioEl.volume = 1; // always full; Web Audio controls level
  }

  resume() {
    this.ctx?.resume();
    if (this._streamMode && this.audioEl) {
      this.audioEl.play().catch(() => {});
    }
  }

  suspend() {
    if (this._streamMode) {
      this.audioEl?.pause();
    } else {
      this.ctx?.suspend();
    }
  }

  isRunning() { return this.running || this._streamMode; }
}

export const audioEngine = new AudioEngine();
