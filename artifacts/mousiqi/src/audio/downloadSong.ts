// Render a song's genre synthesis via OfflineAudioContext and download as WAV

type OscType = OscillatorType;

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
};

const DEFAULT_PROFILE = GENRE_PROFILES["Pop"];

function midiToFreq(midi: number): number { return 440 * Math.pow(2, (midi - 69) / 12); }

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return ((s >>> 0) / 0xffffffff);
  };
}

function scheduleNote(ctx: OfflineAudioContext, dest: AudioNode, freq: number, type: OscType, gain: number, time: number, duration: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const attack = Math.min(0.04, duration * 0.1);
  const release = Math.min(0.12, duration * 0.3);
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(gain, time + attack);
  g.gain.setValueAtTime(gain, time + duration - release);
  g.gain.linearRampToValueAtTime(0, time + duration);
  osc.connect(g);
  g.connect(dest);
  osc.start(time);
  osc.stop(time + duration + 0.05);
}

function scheduleKick(ctx: OfflineAudioContext, dest: AudioNode, time: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);
  g.gain.setValueAtTime(0.55, time);
  g.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
  osc.connect(g); g.connect(dest);
  osc.start(time); osc.stop(time + 0.3);
}

function audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length;
  const arrayBuffer = new ArrayBuffer(44 + length * numChannels * 2);
  const view = new DataView(arrayBuffer);

  function writeStr(offset: number, s: string) { for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i)); }
  function writeU32(offset: number, v: number) { view.setUint32(offset, v, true); }
  function writeU16(offset: number, v: number) { view.setUint16(offset, v, true); }

  writeStr(0, "RIFF");
  writeU32(4, 36 + length * numChannels * 2);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  writeU32(16, 16);
  writeU16(20, 1); // PCM
  writeU16(22, numChannels);
  writeU32(24, sampleRate);
  writeU32(28, sampleRate * numChannels * 2);
  writeU16(32, numChannels * 2);
  writeU16(34, 16);
  writeStr(36, "data");
  writeU32(40, length * numChannels * 2);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return arrayBuffer;
}

export async function downloadSong(genre: string, songId: number, title: string, artist: string, durationSec = 30): Promise<void> {
  const profile = GENRE_PROFILES[genre] || DEFAULT_PROFILE;
  const sampleRate = 44100;
  const ctx = new OfflineAudioContext(2, sampleRate * durationSec, sampleRate);

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.75;
  masterGain.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = profile.filterFreq;
  filter.Q.value = profile.filterQ;
  filter.connect(masterGain);

  const rand = seededRandom(songId * 31337);
  const { scale, root, bassOsc, melodyOsc, padOsc, bassGain, melodyGain, padGain } = profile;
  const beatDuration = 60 / profile.bpm;

  const bassPattern = Array.from({ length: 8 }, () => {
    const choices = [root - 24, root - 24 + 7, root - 24 + 5, root - 24 + 12];
    return choices[Math.floor(rand() * choices.length)];
  });
  const melodyPattern = Array.from({ length: 16 }, () => {
    const degree = Math.floor(rand() * scale.length);
    const oct = Math.floor(rand() * 2);
    return root + scale[degree] + oct * 12;
  });
  const chordTones = [root - 12, root - 12 + scale[Math.min(2, scale.length - 1)], root - 12 + scale[Math.min(4, scale.length - 1)]];
  const padPattern = Array.from({ length: 4 }, (_, i) => chordTones[i % chordTones.length]);

  let t = 0;
  let bi = 0;
  while (t < durationSec) {
    if (bi % 4 === 0) scheduleKick(ctx, masterGain, t);
    const bassMidi = bassPattern[bi % bassPattern.length];
    scheduleNote(ctx, filter, midiToFreq(bassMidi), bassOsc, bassGain, t, beatDuration * 0.8);
    if (bi % 2 === 0) {
      const padMidi = padPattern[(bi / 2) % padPattern.length];
      [padMidi, padMidi + 4, padMidi + 7].forEach(m => {
        scheduleNote(ctx, filter, midiToFreq(m), padOsc, padGain * 0.5, t, beatDuration * 1.8);
      });
    }
    if (rand() > 0.45) {
      const melFreq = midiToFreq(melodyPattern[bi % melodyPattern.length]);
      scheduleNote(ctx, filter, melFreq, melodyOsc, melodyGain, t + beatDuration * rand() * 0.3, beatDuration * 0.55);
    }
    t += beatDuration;
    bi++;
  }

  const buffer = await ctx.startRendering();
  const wav = audioBufferToWav(buffer);
  const blob = new Blob([wav], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${artist} - ${title} [Mousiqi Preview].wav`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
