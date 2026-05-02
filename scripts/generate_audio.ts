import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const outDir = join(process.cwd(), 'public', 'assets', 'audio');
mkdirSync(outDir, { recursive: true });

const sampleRate = 44_100;

function envelope(t: number, duration: number): number {
  const attack = Math.min(1, t / 0.03);
  const release = Math.min(1, (duration - t) / 0.08);
  return Math.max(0, Math.min(attack, release));
}

function writeWav(name: string, samples: Float32Array): void {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * bytesPerSample, 28);
  buffer.writeUInt16LE(bytesPerSample, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i += 1) {
    const value = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }

  writeFileSync(join(outDir, `${name}.wav`), buffer);
}

function tone(duration: number, fn: (t: number) => number): Float32Array {
  const samples = new Float32Array(Math.floor(duration * sampleRate));
  for (let i = 0; i < samples.length; i += 1) {
    const t = i / sampleRate;
    samples[i] = fn(t) * envelope(t, duration);
  }
  return samples;
}

function sine(freq: number, t: number): number {
  return Math.sin(Math.PI * 2 * freq * t);
}

function noise(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return (state / 0xffffffff) * 2 - 1;
  };
}

writeWav('sfx_hook', tone(0.22, (t) => 0.35 * sine(320 + t * 620, t) + 0.15 * sine(920, t)));
writeWav('sfx_release', tone(0.18, (t) => 0.32 * sine(520 - t * 260, t)));
writeWav('sfx_flight', tone(0.35, (t) => 0.12 * sine(180 + t * 120, t)));
writeWav('sfx_coin', tone(0.26, (t) => 0.34 * sine(740 + t * 740, t) + 0.2 * sine(1480, t)));
writeWav('sfx_hit', tone(0.22, (() => {
  const n = noise(18);
  return (t: number) => 0.26 * n() + 0.12 * sine(120, t);
})()));
writeWav('sfx_damage', tone(0.34, (() => {
  const n = noise(41);
  return (t: number) => 0.34 * n() + 0.16 * sine(92, t);
})()));
writeWav('sfx_win', tone(0.8, (t) => {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const index = Math.min(notes.length - 1, Math.floor(t / 0.18));
  return 0.28 * sine(notes[index], t) + 0.1 * sine(notes[index] * 2, t);
}));
writeWav('sfx_fail', tone(0.62, (t) => 0.26 * sine(260 - t * 120, t) + 0.08 * sine(130, t)));
writeWav('sfx_star', tone(0.34, (t) => 0.28 * sine(900 + t * 500, t) + 0.12 * sine(1350, t)));
writeWav('sfx_button', tone(0.12, (t) => 0.24 * sine(420, t) + 0.1 * sine(840, t)));

const musicDuration = 16;
const music = new Float32Array(musicDuration * sampleRate);
const melody = [392, 494, 587, 659, 587, 494, 440, 523, 659, 784, 659, 587, 523, 494, 440, 392];
for (let i = 0; i < music.length; i += 1) {
  const t = i / sampleRate;
  const step = Math.floor((t / musicDuration) * melody.length) % melody.length;
  const beat = Math.floor(t * 4) % 4;
  const bass = beat < 2 ? 98 : 130.81;
  const local = (t * 4) % 1;
  const noteEnv = Math.max(0, 1 - local * 1.8);
  music[i] =
    0.14 * sine(melody[step], t) * noteEnv +
    0.07 * sine(melody[step] * 2, t) * noteEnv +
    0.12 * sine(bass, t) * (0.7 + 0.3 * Math.sin(Math.PI * 2 * t));
}
writeWav('music_loop', music);

console.log(`Generated WAV assets in ${outDir}`);
