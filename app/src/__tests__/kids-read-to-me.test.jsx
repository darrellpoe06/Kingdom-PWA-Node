// @vitest-environment jsdom
// Darrell 2026-12-25, on a kids' lesson: "The read to me should be at the top, not just at the
// bottom... It should actually work well, especially for children... big on the number." Then:
// "Can we have all lessons for kids to this full screen versions?" and "we can't adjust the
// text size in this format when we go to full screen." (DR-2398)
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import KidsReader, { TextSizePair } from '../components/kids/KidsReader.jsx';
import { PAGE_WORDS, lessonCards } from '../lib/kids/lesson-cards.js';
import { withClearNames } from '../lib/clear-names.js';
import { formatLessonText } from '../lib/lesson-format.js';
import { lessonPlanForAge } from '../lib/learn-framework.js';
import { segmentWords } from '../components/kids/KidsAdventure.jsx';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { LITTLE_LEARNERS_MODULES } from '../lib/little-learners-class.js';
import { loadTextSize } from '../lib/text-size.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PAGES = [
  { kind: 'verse', heading: '', text: '"Be ye therefore perfect."', ref: 'Matthew 5:48', refs: [] },
  { kind: 'page', heading: 'THINK ABOUT A BIKE.', text: 'THINK ABOUT A BIKE. The first day you wobble. You get back on.', refs: [] },
  { kind: 'page', heading: 'WHO GROWS YOU.', text: 'WHO GROWS YOU. Yahweh does.', refs: [] },
];
let box;
let root;
let said;
let tts;
const draw = (props = {}) =>
  act(() => root.render(<KidsReader pages={PAGES} title="T" lessonId="x" tts={{ ...tts }} onFinish={props.onFinish} onHeard={props.onHeard} scroll={props.scroll} />));
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (id) => act(() => at(id).click());
/** The voice starts, then falls quiet after `ms`. */
const voice = (props, ms = 3000) => {
  tts.isReading = true;
  draw(props);
  act(() => vi.advanceTimersByTime(ms));
  tts.isReading = false;
  draw(props);
};
beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  said = [];
  tts = {
    supported: true,
    isReading: false,
    isPaused: false,
    failed: false,
    heldAt: null,
    segmentIndex: 0,
    rate: 1,
    speak: (t) => said.push(t),
    stop: () => {},
    pause: vi.fn(),
    resume: vi.fn(),
    setRate: vi.fn(),
  };
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
});

describe('Read to me', () => {
  it('is the first button, opens the whole screen, and turns every page by itself', () => {
    draw();
    expect(box.querySelector('button').textContent).toContain('Read to me');
    press('adventure-read');
    expect(at('kids-reader').dataset.full).toBe('true');
    for (let i = 0; i < 3; i += 1) {
      voice();
      act(() => vi.advanceTimersByTime(1000));
    }
    expect(said).toEqual(PAGES.map((p) => p.text));
    draw();
    expect(at('kids-reader').dataset.auto).toBe('false');
    expect(at('kids-finish')).toBeTruthy();
  });
  it('one big number, and it is the page', () => {
    draw();
    press('kids-next');
    expect(at('kids-number').textContent).toBe('2');
    expect(at('kids-where').textContent).toBe('Page 2 of 3');
  });
  it('lights the sentence being heard, and pauses', () => {
    const follow = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = follow;
    draw();
    press('kids-next');
    press('adventure-read');
    tts.isReading = true;
    tts.segmentIndex = 1;
    draw();
    expect(box.querySelector('.kz-sent.on').textContent).toContain('wobble');
    expect(follow, 'the lit words are kept on the screen').toHaveBeenCalled();
    press('adventure-read');
    expect(tts.pause).toHaveBeenCalled();
  });
  it('PROVEN TO CATCH: a device that makes no sound stops and says so, and never races on', () => {
    draw();
    press('adventure-read');
    voice({}, 50);
    act(() => vi.advanceTimersByTime(5000));
    expect(said).toHaveLength(1);
    expect(at('kids-quiet')).toBeTruthy();
    expect(at('kids-reader').dataset.page).toBe('0');
  });
  it('turning a page while it reads moves the voice to that page', () => {
    draw();
    press('adventure-read');
    tts.isReading = true;
    draw();
    press('kids-next');
    expect(said[said.length - 1]).toBe(PAGES[1].text);
  });
  it('a lesson read aloud to its end is on the record without a tap, across a stop; a skipped one is not (DR-2399)', () => {
    const onHeard = vi.fn();
    const hear = () => { voice({ onHeard }); act(() => vi.advanceTimersByTime(1000)); };
    draw({ onHeard });
    press('adventure-read');
    hear();
    press('kids-stop');
    draw({ onHeard });
    press('adventure-read');
    hear();
    expect(onHeard).not.toHaveBeenCalled();
    hear();
    expect(onHeard).toHaveBeenCalledTimes(1);
    act(() => root.unmount());
    root = createRoot(box);
    onHeard.mockClear();
    draw({ onHeard });
    press('kids-next');
    press('kids-next');
    press('adventure-read');
    act(() => {});
    press('kids-stop');
    expect(onHeard).not.toHaveBeenCalled();
  });
  it('finishing is one tap, from either way of reading', () => {
    const done = vi.fn();
    draw({ onFinish: done });
    press('kids-next');
    press('kids-next');
    press('kids-finish');
    draw({ onFinish: done, scroll: true });
    expect(box.querySelectorAll('.kz-rd-page')).toHaveLength(3);
    press('kids-finish');
    expect(done).toHaveBeenCalledTimes(2);
  });
});

it('the words grow and shrink from the full screen itself', () => {
  draw();
  press('kids-full');
  const was = loadTextSize();
  press('kids-text-bigger');
  expect(loadTextSize()).not.toBe(was);
  press('kids-text-smaller');
  expect(loadTextSize()).toBe(was);
  act(() => root.render(<TextSizePair />));
  expect(at('kids-text-bigger')).toBeTruthy();
});

describe('every lesson, page by page', () => {
  const all = [...LIVING_LESSONS_MODULES, ...LITTLE_LEARNERS_MODULES];
  it.each(['child', 'youth', 'teen'])('%s: not one word is lost, changed or said twice, and no page is a wall', (band) => {
    const walls = [];
    let read = 0;
    for (const m of all) {
      const plan = lessonPlanForAge(m, band);
      if (!plan || !plan.segments.length) continue;
      const text = plan.segments.map(segmentWords).filter(Boolean).join(' ');
      const { pages, talk } = lessonCards(text, band);
      const whole = formatLessonText(withClearNames(text))
        .items.map((i) => i.text)
        .join(' ');
      expect([...pages.map((p) => p.text), talk].filter(Boolean).join(' '), m.id).toBe(whole);
      for (const p of pages) if (p.text.split(/\s+/).length > PAGE_WORDS[band] * 2.5) walls.push(`${m.id} ${p.text.split(/\s+/).length}`);
      read += 1;
    }
    expect(read).toBeGreaterThan(500);
    expect(walls).toEqual([]);
  });
});
