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
