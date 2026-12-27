// The lesson goes on when the app is not on the screen (DR-2433). Darrell 2026-12-27, 3:59 AM: "why is it not playing still
// when it's in the background?" Each case below failed on the player as it was.
// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createCloneNarrator, chosenVoiceNarrator } from '../lib/chosen-voice-narrator.js';
import { markLiteVoiceMiss } from '../lib/voice-service.js';

const TEXT = Array.from({ length: 30 }, (_, i) => `This is sentence number ${i + 1} of the lesson for today.`).join(' ');
const tick = async (ms = 0) => vi.advanceTimersByTimeAsync(ms);
let hidden = false;
let played;
let made;

class FakeAudio {
  constructor() {
    this.src = '';
    this.paused = true;
    this.ended = false;
    made.push(this);
  }
  play() {
    this.paused = false;
    this.ended = false;
    const src = this.src;
    if (!src.startsWith('data:')) {
      played.push(src);
      this.timer = setTimeout(() => {
        this.paused = true;
        this.ended = true;
        this.onpause && this.onpause();
        this.onended && this.onended();
      }, 4000);
    }
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
    clearTimeout(this.timer);
    this.onpause && this.onpause();
  }
}

beforeEach(() => {
  vi.useFakeTimers();
  hidden = false;
  played = [];
  made = [];
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => (hidden ? 'hidden' : 'visible'));
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const make = (over = {}) => {
  const states = [];
  const fallback = vi.fn(() => ({ load() {}, play() {}, pause() {}, stop() {}, setRate() {} }));
  const n = createCloneNarrator({ AudioCtor: FakeAudio, fallback, onState: (s) => states.push(s), ahead: 8, ...over });
  n.load(TEXT);
  return { n, states, fallback };
};

describe('the lesson does not stop in the background', () => {
  it('a road that drops for a minute while the phone is in a pocket does not end the reading', async () => {
    let down = false;
    const { n, states, fallback } = make({ ahead: 0, fetchClip: async (_t, i) => (down ? { error: 'voice-lite-timeout' } : { url: `blob:${i}` }) });
    n.play();
    await tick(9000);
    hidden = true;
    down = true;
    await tick(60000);
    expect(fallback, 'the phone’s own voice cannot be heard with the screen off').not.toHaveBeenCalled();
    expect(states.at(-1).status, 'the phone still counts it as playing').toBe('playing');
    const before = played.length;
    down = false;
    await tick(40000);
    expect(played.length).toBeGreaterThan(before + 3);
    expect(played, 'no sentence is skipped or read twice').toEqual(played.map((_, i) => `blob:${i}`));
  });

  it('several sentences are ready ahead, asked for one at a time', async () => {
    let open = 0;
    let most = 0;
    const asked = [];
    const { n } = make({
      fetchClip: async (_t, i) => {
        asked.push(i);
        open += 1;
        most = Math.max(most, open);
        await new Promise((r) => setTimeout(r, 200));
        open -= 1;
        return { url: `blob:${i}` };
      },
    });
    n.play();
    await tick(3000);
    expect(Math.max(...asked)).toBe(8);
    expect(most, 'the house reads for other people too').toBeLessThanOrEqual(2);
  });

  it('when the phone itself pauses the sound, the player says paused and goes on from there', async () => {
    const { n, states } = make({ fetchClip: async (_t, i) => ({ url: `blob:${i}` }) });
    n.play();
    await tick(5000);
    made[0].pause(); // a call came in: the phone, not the listener
    expect(states.at(-1).status).toBe('paused');
    n.resume();
    expect(states.at(-1).status).toBe('playing');
  });

  it('the end of each sentence is not mistaken for a pause', async () => {
    const { n, states } = make({ fetchClip: async (_t, i) => ({ url: `blob:${i}` }) });
    n.play();
    await tick(20000);
    expect(states.filter((s) => s.status === 'paused')).toEqual([]);
  });

  it('pressing stop while it waits really stops it', async () => {
    let down = false;
    const { n, states } = make({ ahead: 0, fetchClip: async (_t, i) => (down ? { error: 'x' } : { url: `blob:${i}` }) });
    n.play();
    await tick(5000);
    hidden = true;
    down = true;
    await tick(20000);
    n.stop();
    down = false;
    const at = played.length;
    await tick(60000);
    expect(played.length).toBe(at);
    expect(states.at(-1).status).toBe('idle');
  });
});

describe('a signed-in phone reads in real sound', () => {
  const dev = () => ({ status: 'idle', load() {}, play: vi.fn(), setRate() {} });

  it('one slow answer a moment ago does not send the whole lesson to the phone’s own voice', async () => {
    markLiteVoiceMiss('voice-lite-timeout'); // the road is resting right now
    const base = vi.fn(dev);
    const n = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      base,
      hasKey: () => true,
      kept: () => false,
      keep: async () => ({}),
      AudioCtor: FakeAudio,
      systemClipFor: () => async (_t, i) => ({ url: `blob:${i}` }),
    })({ onState() {}, onNote() {} });
    n.load(TEXT);
    n.play();
    await tick(5000);
    expect(base).not.toHaveBeenCalled();
    expect(played.length).toBeGreaterThan(0);
  });

  it('the big voice download waits until the reading rests', async () => {
    const keep = vi.fn(async () => ({}));
    const n = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      base: vi.fn(dev),
      hasKey: () => true,
      kept: () => false,
      keep,
      AudioCtor: FakeAudio,
      systemClipFor: () => async (_t, i) => ({ url: `blob:${i}` }),
    })({ onState() {}, onNote() {} });
    n.load(TEXT);
    n.play();
    await tick(9000);
    expect(keep).not.toHaveBeenCalled();
    n.pause();
    await tick(0);
    expect(keep).toHaveBeenCalledTimes(1);
  });

  it('a phone that is signed in but has not fetched its key fetches it when the lesson opens', async () => {
    const fetchKey = vi.fn(async () => 'provisioned');
    chosenVoiceNarrator({ readVoiceId: () => 'system', base: vi.fn(dev), hasKey: () => false, fetchKey, kept: () => false, keep: async () => ({}) })({
      onState() {},
      onNote() {},
    });
    await tick(0);
    expect(fetchKey).toHaveBeenCalledTimes(1);
  });
});
