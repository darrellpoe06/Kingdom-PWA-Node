// The lesson player says why it stopped (DR-2443). Darrell 2026-12-27, 3:59 AM: why did it stop in the background?
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { chosenVoiceNarrator } from '../lib/chosen-voice-narrator.js';
import { createTripLog, recentTripLine, tripSummary } from '../lib/reader-trip.js';

const TEXT = Array.from({ length: 30 }, (_, i) => `This is sentence number ${i + 1} of the lesson for today.`).join(' ');
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
let hidden;
let made;
let notes;
let answer;
let listeners;
// The phone takes the app: every timer and listener of that page is gone, and a fresh app opens.
const appGone = () => {
  const at = Date.now();
  vi.clearAllTimers();
  vi.setSystemTime(at);
  for (const [on, args] of listeners.splice(0)) on.removeEventListener(...args);
  hidden = false;
  notes = [];
};
class FakeAudio {
  constructor() {
    this.src = '';
    this.ended = false;
    made.push(this);
  }
  play() {
    this.ended = false;
    if (!this.src.startsWith('data:'))
      this.timer = setTimeout(() => {
        this.ended = true;
        this.onended && this.onended();
      }, 4000);
    return Promise.resolve();
  }
  pause() {
    clearTimeout(this.timer);
    this.onpause && this.onpause();
  }
}
const see = (is) => {
  hidden = !is;
  document.dispatchEvent(new Event('visibilitychange'));
};
const open = (over = {}) => {
  const n = chosenVoiceNarrator({
    title: 'Ye Are the Light',
    readVoiceId: () => 'system',
    systemClipFor: () => async (t, i) => answer(i),
    AudioCtor: FakeAudio,
    hasKey: () => true,
    fetchKey: async () => {},
    kept: () => false,
    keep: async () => {},
    phoneVoices: () => [],
    ...over,
  })({ onState() {}, onNote: (l) => notes.push(l) });
  n.load(TEXT);
  return n;
};
const last = () => createTripLog().last();
const shown = () => notes[notes.length - 1];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 27, 3, 50));
  localStorage.clear();
  hidden = false;
  made = [];
  notes = [];
  listeners = [];
  for (const on of [document, window]) {
    const add = on.addEventListener.bind(on);
    vi.spyOn(on, 'addEventListener').mockImplementation((...args) => {
      listeners.push([on, args]);
      add(...args);
    });
  }
  answer = (i) => ({ url: `blob:${i}` });
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => (hidden ? 'hidden' : 'visible'));
});
afterEach(() => {
  appGone();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('the lesson player keeps a record of why it stopped', () => {
  it('PROVEN TO CATCH: an app shut down in the dark is known the next time the lesson opens, with the time and the sentence', async () => {
    open().play();
    await tick(10000);
    see(false);
    await tick(20000);
    expect(last()).toMatchObject({ title: 'Ye Are the Light', who: 'lesson', voice: 'house', pieces: 30, end: null });
    const at = last().piece;
    expect(at).toBeGreaterThan(5);
    appGone();
    open();
    expect(shown()).toBe(`Last time, the app was closed while the lesson was reading, at 3:50 AM at sentence ${at + 1} of 30.`);
    expect(recentTripLine()).toMatch(/the app was closed while it was reading, at sentence \d+ of 30 \(3:50 AM\) · screen went dark 10 s in/);
    notes = [];
    open();
    expect(
      notes.filter((l) => /Last time/.test(l)),
      'told once'
    ).toEqual([]);
  });

  it('leaving the page by hand is not told as the app being closed', async () => {
    open().play();
    await tick(9000);
    window.dispatchEvent(new Event('pagehide'));
    see(false);
    appGone();
    open();
    expect(notes.filter((l) => /Last time/.test(l))).toEqual([]);
  });

  it('a sound the phone paused in the dark is said when the listener is back, and the line leaves when it plays', async () => {
    const n = open();
    n.play();
    await tick(9000);
    see(false);
    made[0].pause();
    await tick(60000);
    see(true);
    expect(shown()).toMatch(
      /^The phone paused the lesson at 3:50 AM at sentence \d+ of 30, as it does for a call or another sound\. Press Play to go on from there\.$/
    );
    n.resume();
    expect(shown()).toBe('');
  });

  it('the listener’s own pause and stop are never told as the phone’s', async () => {
    const n = open();
    n.play();
    await tick(9000);
    n.pause();
    see(false);
    see(true);
    expect(notes.filter((l) => /phone/i.test(l || ''))).toEqual([]);
    n.resume();
    await tick(100);
    n.stop();
    expect(last().end).toBe('stopped');
    expect(tripSummary(last())).toMatch(/our own voice · stopped by you at sentence/);
  });

  it('a house voice that never came back is told with its reason, after the fifteen minutes', async () => {
    // The whole lesson is asked for ahead now (DR-2533), so the road drops at the twelfth sentence.
    const had = answer;
    answer = (i) => (i < 12 ? had(i) : { error: 'voice-lite-timeout' });
    const n = open();
    n.play();
    await tick(9000);
    see(false);
    await tick(20 * 60 * 1000);
    if (last().end === 'held') {
      see(true);
      expect(shown()).toMatch(/^The lesson stopped at .* at sentence \d+ of 30: the NAS did not answer in time\. Press Play/);
    } else expect(last().events.some((e) => e.kind === 'handoff' && e.reason === 'voice-lite-timeout')).toBe(true);
    const tries = last().events.filter((e) => e.kind === 'retry');
    expect(tries, 'one row, counted').toHaveLength(1);
    expect(tries[0].n).toBe(180);
  });

  it('an app the phone froze says for how long', async () => {
    open().play();
    await tick(9000);
    see(false);
    vi.setSystemTime(Date.now() + 12 * 60 * 1000); // time went by and nothing ran
    see(true);
    expect(shown()).toMatch(/^The phone froze the app for 12 minutes while the lesson was reading at sentence \d+ of 30\.$/);
  });

  it('a reading taken up midway counts its sentences from the start of the lesson, and a finished one says so', async () => {
    const n = open();
    n.load(TEXT.split('. ').slice(20).join('. '));
    n.play();
    await tick(100);
    expect(last().piece).toBe(20);
    await tick(60000);
    expect(last().end).toBe('ended');
  });
});
