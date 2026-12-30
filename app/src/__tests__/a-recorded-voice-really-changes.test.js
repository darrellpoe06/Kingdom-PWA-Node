// @vitest-environment jsdom
// DR-2568. Darrell 2026-12-30: "The voice does not change when you click on high, low, or medium... I asked you to verify."
// The pitch of the SOUND is measured here, on what is handed to the player, never the state of a button.
import { Blob as RealBlob } from 'node:buffer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clipRatio, shapeBlob, shapeGot, shiftSamples } from '../lib/voice-pitch-clip.js';
import { PITCH_STEPS, saveVoiceShape } from '../lib/voice-shape.js';
import { parseWav, pcmToWav } from '../lib/joined-clip.js';
import { createClipQueue } from '../lib/clip-queue.js';
import { createCloneNarrator } from '../lib/chosen-voice-narrator.js';

globalThis.Blob = RealBlob; // jsdom's cannot be read back
URL.createObjectURL ||= () => '';
URL.revokeObjectURL ||= () => {};

const RATE = 22050;
/** A voice-like hum: a pitch and its overtones, rising and falling like syllables. */
const hum = (hz, seconds = 1.5) =>
  Float32Array.from({ length: Math.round(RATE * seconds) }, (_, i) => {
    const t = i / RATE;
    let v = 0;
    for (let h = 1; h <= 8; h += 1) v += Math.sin(2 * Math.PI * hz * h * t) / h;
    return 0.25 * v * (0.6 + 0.4 * Math.sin(2 * Math.PI * 3 * t));
  });
/** The pitch that is heard, in Hz, by autocorrelation over the middle of the sound. */
function heard(samples, rate = RATE) {
  const at = Math.floor(samples.length / 2);
  const n = 2048;
  let best = 0;
  let lag = 0;
  for (let l = Math.floor(rate / 400); l <= Math.floor(rate / 60); l += 1) {
    let s = 0;
    for (let i = 0; i < n; i += 1) s += samples[at + i] * samples[at + i + l];
    if (s > best * 1.02) {
      best = s;
      lag = l;
    }
  }
  return rate / lag;
}
const wavOf = (samples) => new Blob([pcmToWav({ sampleRate: RATE, samples })], { type: 'audio/wav' });
async function heardIn(blob) {
  const w = parseWav(new Uint8Array(await blob.arrayBuffer()));
  const v = new DataView(w.data.buffer, w.data.byteOffset, w.data.byteLength);
  return heard(
    Float32Array.from({ length: w.data.length / 2 }, (_, i) => v.getInt16(i * 2, true) / 32768),
    w.sampleRate
  );
}

describe('the sound itself', () => {
  it('PROVEN TO CATCH: each of the five steps is a different pitch, in order, for a man and a woman, and takes the same time', () => {
    for (const hz of [95, 210]) {
      const voice = hum(hz);
      const got = PITCH_STEPS.map((s) => shiftSamples(voice, clipRatio(s.value), RATE));
      for (const g of got) expect(g.length).toBe(voice.length);
      const pitches = got.map((g) => heard(g));
      PITCH_STEPS.forEach((s, i) => expect(pitches[i] / hz, `${s.label} at ${hz}`).toBeCloseTo(clipRatio(s.value), 1));
      for (let i = 1; i < pitches.length; i += 1) expect(pitches[i]).toBeGreaterThan(pitches[i - 1] * 1.05);
    }
  });
  it('a recording is changed, Natural is left alone, and a piece that cannot be read still plays', async () => {
    const raw = wavOf(hum(100));
    expect((await heardIn(await shapeBlob(raw, 0.6))) / 100).toBeCloseTo(0.8, 1);
    expect(await shapeBlob(raw, 1)).toBe(raw);
    const odd = new Blob(['not sound']);
    expect(await shapeBlob(odd, 0.6)).toBe(odd);
  });
  it('another pitch is always made from the recording, never from the last change', async () => {
    const made = new Map();
    let n = 0;
    const io = {
      makeUrl: (b) => {
        made.set(`u${(n += 1)}`, b);
        return `u${n}`;
      },
      revoke: vi.fn(),
    };
    let got = { url: 'u0', blob: wavOf(hum(100)) };
    for (const [pitch, want] of [
      [0.6, 0.8],
      [1.6, 1.25],
      [1, 1],
      [0.8, 0.9],
    ]) {
      got = await shapeGot(got, pitch, io);
      expect((await heardIn(made.get(got.url))) / 100).toBeCloseTo(want, 1);
    }
  });
});

const tick = () => new Promise((r) => setTimeout(r, 0));
async function settle(n = 30) {
  for (let i = 0; i < n; i += 1) await tick();
}

describe('while it is reading', () => {
  let made;
  beforeEach(() => {
    made = new Map();
    let n = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation((b) => {
      n += 1;
      made.set(`blob:${n}`, b);
      return `blob:${n}`;
    });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    localStorage.clear();
  });
  afterEach(() => vi.restoreAllMocks());
  class Sound extends EventTarget {
    constructor() {
      super();
      this.paused = true;
      this.currentTime = 0;
      this.duration = 1.5;
      this.plays = [];
      Sound.last = this;
    }
    set src(v) {
      this._src = v;
      this.currentTime = 0;
    }
    get src() {
      return this._src;
    }
    play() {
      this.paused = false;
      this.plays.push(this._src);
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
    }
  }

  it('the reader goes on from the same word in the new sound, and asks the voice for nothing twice', async () => {
    let pitch = 1;
    const audio = new Sound();
    const fetchClip = vi.fn(async () => {
      const blob = wavOf(hum(100));
      return { url: URL.createObjectURL(blob), blob, speed: 1 };
    });
    const chunks = ['One stands here.', 'Two stands here.', 'Three stands here.'].map((text) => ({ text, len: text.length }));
    const q = createClipQueue({ chunks, audio, fetchClip, shape: (g) => shapeGot(g, pitch), revoke: () => {} });
    await q.start();
    await settle();
    expect((await heardIn(made.get(audio.src))) / 100).toBeCloseTo(1, 1);
    audio.currentTime = 0.7;
    pitch = 1.6;
    expect(await q.reshape()).toBe(true);
    expect((await heardIn(made.get(audio.src))) / 100).toBeCloseTo(1.25, 1);
    expect(audio.currentTime).toBeCloseTo(0.7, 2);
    audio.onended();
    await settle();
    expect((await heardIn(made.get(audio.src))) / 100, 'the next sentence too').toBeCloseTo(1.25, 1);
    expect(fetchClip.mock.calls.filter((c) => c[1] === 0)).toHaveLength(1);
    audio.pause();
    pitch = 0.6;
    await q.reshape();
    expect(audio.paused, 'a paused reading stays paused').toBe(true);
    expect((await heardIn(made.get(audio.src))) / 100).toBeCloseTo(0.8, 1);
    q.stop();
  });

  it('the lesson’s own player changes too, playing or paused', async () => {
    let pitch = 0.6;
    const said = [];
    const n = createCloneNarrator({
      AudioCtor: Sound,
      pitch: () => pitch,
      fetchClip: async () => {
        const blob = wavOf(hum(100));
        return { url: URL.createObjectURL(blob), blob };
      },
      onState: (s) => said.push(s.status),
    });
    n.load('One stands here and speaks a while. Two stands here and speaks a while.');
    n.play();
    await settle();
    const audio = Sound.last;
    expect((await heardIn(made.get(audio.src))) / 100, 'from the first word').toBeCloseTo(0.8, 1);
    audio.currentTime = 0.5;
    pitch = 1.6;
    n.reshape();
    await settle();
    expect((await heardIn(made.get(audio.src))) / 100).toBeCloseTo(1.25, 1);
    expect(audio.currentTime).toBeCloseTo(0.5, 2);
    n.pause();
    pitch = 1;
    n.reshape();
    await settle();
    n.resume();
    await settle();
    expect((await heardIn(made.get(audio.src))) / 100).toBeCloseTo(1, 1);
    n.stop();
  });

  it('pressing a step is told to whatever is reading', () => {
    const heardIt = vi.fn();
    window.addEventListener('poetech-voice-shape', heardIt);
    saveVoiceShape('person:practice', { pitch: 0.8 });
    expect(heardIt.mock.calls[0][0].detail).toEqual({ voiceId: 'person:practice', pitch: 0.8 });
    window.removeEventListener('poetech-voice-shape', heardIt);
  });
});
