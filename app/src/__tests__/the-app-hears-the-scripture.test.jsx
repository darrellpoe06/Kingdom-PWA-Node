// @vitest-environment jsdom
// Darrell, 2026-12-30: "have something listening, so if they say a scripture it'll automatically start populating... turn that on and
// off as we see fit, and tune it" (DR-2545). Add a line here for each one it misses; that is the tuning.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { saidScriptures } from '../lib/said-scripture.js';
import { hearingHere, listen } from '../lib/listen-for-scripture.js';
import ListenForScripture from '../components/ListenForScripture.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const read = (s, last) => saidScriptures(s, last).map((x) => `${x.book} ${x.chapter}:${x.from}${x.to > x.from ? `-${x.to}` : ''}`);

describe('what was said', () => {
  it.each([
    ['turn with me to first John chapter four verse eighteen', ['1 John 4:18']],
    ['Psalm one nineteen verse one oh five', ['Psalms 119:105']],
    ['psalm one hundred and nineteen verses nine to eleven', ['Psalms 119:9-11']],
    ['Matthew five seventeen through nineteen', ['Matthew 5:17-19']],
    ['the book of Romans chapter 8 verse 28 and then verse thirty one', ['Romans 8:28', 'Romans 8:31']],
    ['second corinthians five and seventeen', ['2 Corinthians 5:17']],
    ['Ephesians chapter two verses eight and nine', ['Ephesians 2:8-9']],
    ['Philippians 4:6-7', ['Philippians 4:6-7']],
    ['revelations twenty two and twenty one', ['Revelation 22:21']],
    ['Isaiah fifty three five', ['Isaiah 53:5']],
    ['Psalm twenty three', ['Psalms 23:1-6']],
    ['Jude six', ['Jude 1:6']],
  ])('%s', (said, want) => expect(read(said)).toEqual(want));
  it('a verse alone is in the chapter just said', () => {
    expect(read('now look at verse twenty', { book: 'Matthew', chapter: 5, from: 17, to: 17 })).toEqual(['Matthew 5:20']);
    expect(read('now look at verse twenty')).toEqual([]);
  });
  it('ordinary talk, and a verse that is not there, bring up nothing', () => {
    for (const s of [
      'he marks the time at five',
      'John said to me three times',
      'I have one job to do',
      'John chapter three verse ninety',
      'it was an act of love',
    ])
      expect(read(s), s).toEqual([]);
  });
});

class Ear {
  static available = vi.fn(async () => 'available');
  static all = [];
  constructor() {
    Ear.all.push(this);
  }
  start = vi.fn();
  stop() {
    this.onend?.();
  }
  say(words) {
    const result = Object.assign([{ transcript: words }], { isFinal: true });
    this.onresult({ resultIndex: 0, results: [result] });
  }
}
beforeEach(() => (Ear.all = []));

describe('the hearing', () => {
  it('is asked for on this device only, and a browser that would send speech away is not used', async () => {
    expect(await hearingHere(Ear)).toBe('ready');
    expect(Ear.available).toHaveBeenCalledWith({ langs: ['en-US'], processLocally: true });
    expect(await hearingHere(class {})).toBe('no');
    expect(
      await hearingHere(
        class {
          static available = async () => 'unavailable';
        }
      )
    ).toBe('no');
    listen({ onScripture: () => {}, SR: Ear });
    expect(Ear.all[0].processLocally).toBe(true);
  });
  it('joins a scripture cut in two by a breath, tells each once, and stops when told', () => {
    vi.useFakeTimers();
    const got = [];
    const stop = listen({ onScripture: (x) => got.push(`${x.book} ${x.chapter}:${x.from}`), SR: Ear });
    Ear.all[0].say('and we find it in John chapter');
    Ear.all[0].say('three verse sixteen');
    Ear.all[0].say('John three sixteen');
    expect(got).toEqual(['John 3:16']);
    Ear.all[0].onend(); // a quiet stretch
    vi.advanceTimersByTime(300);
    expect(Ear.all).toHaveLength(2);
    stop();
    vi.advanceTimersByTime(1000);
    expect(Ear.all).toHaveLength(2);
    vi.useRealTimers();
  });
});

describe('the button', () => {
  let box;
  let root;
  beforeEach(() => {
    box = document.createElement('div');
    root = createRoot(box);
  });
  afterEach(() => act(() => root.unmount()));
  const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.includes(words)).click());
  it('offers what it heard for one tap, and puts it up by itself only when asked to', async () => {
    let tell;
    const stopped = vi.fn();
    const hear = ({ onScripture, onState }) => {
      tell = onScripture;
      onState('on');
      return () => (stopped(), onState('off'));
    };
    const onShow = vi.fn();
    const able = async () => 'ready';
    await act(async () => root.render(createElement(ListenForScripture, { onShow, able, hear })));
    await press('Listen for scriptures');
    const john = { book: 'John', chapter: 3, from: 16, to: 16 };
    act(() => tell(john));
    expect(onShow).not.toHaveBeenCalled();
    await press('John 3:16');
    expect(onShow).toHaveBeenLastCalledWith(john);
    await press('Put it up by itself');
    const jude = { book: 'Jude', chapter: 1, from: 6, to: 6 };
    act(() => tell(jude));
    expect(onShow).toHaveBeenLastCalledWith(jude);
    await press('Listening');
    expect(stopped).toHaveBeenCalled();
    expect(box.textContent).toContain('Listen for scriptures');
  });
});
