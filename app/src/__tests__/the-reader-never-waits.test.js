// The reader goes straight through, whatever voice was picked (DR-2658).
import { describe, expect, it, vi } from 'vitest';
import { keepsUp, readyIn, voiceForReading } from '../lib/family-voice-ready.js';
import { liteClipFor } from '../lib/lesson-audio-voice.js';
import { createCloneNarrator } from '../lib/chosen-voice-narrator.js';

const LINES = Array.from({ length: 40 }, (_, i) => `This is sentence number ${i} of the lesson, and it is about as long as most of ours are in the reader.`);
const all = (c) => c.repeat(LINES.length);

describe('can this voice keep up', () => {
  it('a voice still to be made cannot; one that is made can', () => {
    expect(keepsUp(LINES, all('0'))).toBe(false);
    expect(keepsUp(LINES, all('1'))).toBe(true);
  });
  it('one sentence missing at the start is a wait; one far into it is made in time', () => {
    expect(keepsUp(LINES, `0${all('1').slice(1)}`)).toBe(false);
    expect(keepsUp(LINES, `${all('1').slice(1)}0`)).toBe(true);
  });
  it('says how long in plain words', () => {
    expect(readyIn(LINES, all('0'))).toBe('about 7 minutes');
    expect(readyIn(LINES, all('1'))).toBe('about a minute');
  });
});

describe('which voice reads', () => {
  it('ours reads all of it while the family voice is made, and it says so', async () => {
    const r = await voiceForReading('michael', LINES, { asks: async () => all('0') });
    expect(r.voice).toBe('male');
    expect(r.note).toBe('Michael’s voice is being made for this one and will be ready in about 7 minutes. Our man’s voice is reading, with no waiting.');
    expect((await voiceForReading('nancy', LINES, { asks: async () => null })).voice).toBe('female');
  });
  it('the family voice reads when it is made, and when this phone already keeps it', async () => {
    expect(await voiceForReading('michael', LINES, { asks: async () => all('1') })).toEqual({ voice: 'michael', note: '' });
    expect(await voiceForReading('michael', LINES, { asks: async () => null, held: async () => true })).toEqual({ voice: 'michael', note: '' });
  });
  it('a voice that is quick is never asked about', async () => {
    const asks = vi.fn();
    expect(await voiceForReading('male', LINES, { asks })).toEqual({ voice: 'male', note: '' });
    expect(asks).not.toHaveBeenCalled();
  });
});

describe('PROVEN TO CATCH: the lesson, timed', () => {
  // A house that takes longer to make a family sentence than it lasts, and is quick with its own voice. Times are a hundredth of the real ones.
  const play = async (ready) => {
    vi.useFakeTimers();
    const gaps = [];
    let endedAt = null;
    class Sound {
      play() {
        if (!this.src || this.src.startsWith('data:')) return Promise.resolve();
        if (endedAt !== null) gaps.push(Date.now() - endedAt);
        setTimeout(() => {
          endedAt = Date.now();
          this.onended?.();
        }, 5000);
        return Promise.resolve();
      }
      pause() {}
    }
    const asked = new Set();
    const synth = async ({ text, voice }) => {
      asked.add(voice);
      await new Promise((r) => setTimeout(r, voice === 'michael' && ready === '0' ? 11000 : 900));
      return { url: `blob:${voice}:${text}`, blob: null };
    };
    const fetchClip = liteClipFor('michael', {
      synth,
      cache: () => null,
      mayAsk: () => true,
      kept: () => false,
      choose: (v, t) => voiceForReading(v, t, { asks: async () => ready.repeat(t.length) }),
    });
    const notes = [];
    const states = [];
    const n = createCloneNarrator({ fetchClip, ahead: 600, AudioCtor: Sound, onNote: (x) => notes.push(x), onState: (s) => states.push(s.status) });
    n.load(LINES.slice(0, 8).join(' '));
    n.setRate(1.5);
    n.play();
    await vi.advanceTimersByTimeAsync(120000);
    vi.useRealTimers();
    return { gaps, asked: [...asked], notes, states };
  };
  it('a family voice not made yet: no sentence is waited for, one voice from the first word to the last, and it is said', async () => {
    const r = await play('0');
    expect(r.gaps.length).toBeGreaterThan(4);
    expect(Math.max(...r.gaps)).toBeLessThan(50);
    expect(r.asked).toEqual(['male']);
    expect(r.notes.join(' ')).toMatch(/Michael’s voice is being made/);
    expect(r.states.at(-1)).toBe('idle');
  });
  it('made already: his voice, and no waiting', async () => {
    const r = await play('1');
    expect(Math.max(...r.gaps)).toBeLessThan(50);
    expect(r.asked).toEqual(['michael']);
  });
});

describe('PROVEN TO CATCH: his own voice, on the house machine’s own numbers', () => {
  // Measured 2027-01-01 at 1.5x: 4.2 seconds of speech takes the house 3.9 seconds, and the road 1.5 more with the whole recording on it.
  // Two together take 4.4. One at a time he waited; two at a time he does not.
  const play = async (lanes, road) => {
    vi.useFakeTimers();
    const gaps = [];
    let endedAt = null;
    let most = 0;
    let now = 0;
    class Sound {
      play() {
        if (!this.src || this.src.startsWith('data:')) return Promise.resolve();
        if (endedAt !== null) gaps.push(Date.now() - endedAt);
        setTimeout(() => {
          endedAt = Date.now();
          this.onended?.();
        }, 4200);
        return Promise.resolve();
      }
      pause() {}
    }
    const fetchClip = async (text) => {
      now += 1;
      most = Math.max(most, now);
      await new Promise((r) => setTimeout(r, (lanes === 1 ? 3900 : 4400) + road));
      now -= 1;
      return { url: `blob:${text}` };
    };
    const n = createCloneNarrator({ fetchClip, ahead: 80, lanes, AudioCtor: Sound });
    n.load(LINES.slice(0, 16).join(' '));
    n.play();
    await vi.advanceTimersByTimeAsync(240000);
    vi.useRealTimers();
    return { gaps, most };
  };
  it('one at a time, he waits at nearly every sentence; two at a time, never after the first', async () => {
    expect(Math.max(...(await play(1, 1500)).gaps.slice(2))).toBeGreaterThan(900);
    const fixed = await play(2, 300);
    expect(fixed.gaps).toHaveLength(15);
    expect(Math.max(...fixed.gaps.slice(1))).toBeLessThan(50);
    expect(fixed.most).toBeLessThanOrEqual(3);
  });
  it('his recording goes up once; after that only its mark does, and a house that forgot is sent it again', async () => {
    const { synthesizeSpeech } = await import('../lib/voice-service.js');
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x' }));
    const sent = [];
    let forgot = false;
    vi.stubGlobal('fetch', async (_u, { body }) => {
      const b = JSON.parse(body);
      sent.push(b.reference_audio ? 'all' : b.reference_sha.length);
      const no = forgot && !b.reference_audio;
      return { ok: !no, status: no ? 400 : 200, headers: { get: (h) => (h === 'X-Voice-Kept' ? '1' : null) }, blob: async () => ({ size: 9 }) };
    });
    const ask = async () => {
      const r = await synthesizeSpeech({ text: 'a line', voiceId: 'v', personKey: 'p', referenceDataUri: 'data:audio/webm;base64,QUJDRA==' });
      await new Promise((go) => setTimeout(go, 20));
      return r;
    };
    expect((await ask()).blob).toBeTruthy(); // the sound itself comes back, so the sentences can be joined into one recording
    await ask();
    forgot = true;
    await ask();
    vi.unstubAllGlobals();
    expect(sent).toEqual(['all', 64, 64, 'all']);
  });
});
