// @vitest-environment jsdom
// =============================================================================
// THE LESSON OPENS THE WAY IT WAS LEFT (DR-1808)
// =============================================================================
// Darrell 2026-12-08: "Lessons should be opened to the same type they just
// used... not defaulting to video and then the controls are hard to find",
// "the reader will not go back to the place where a reader stops", "it will
// read... however it won't begin to read again where we leave off", "updates
// don't respect the reader", and, on the Read Aloud panel: "Used to do both."
// Each case below fails on the code before this record.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';
import { getReadTarget } from '../lib/read-target.js';
import { intakeKinds, resetIntakeForTests } from '../lib/intake-guard.js';
import { getPlaceFor } from '../lib/learn-resume.js';
import { lastLessonMode, rememberLessonMode } from '../lib/learn-last-mode.js';
import { markLessonOpen, clearLessonOpen, lessonLeftOpen, LEFT_OPEN_MS } from '../lib/lesson-left-open.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const RECORD = { courseKey: 'living-lessons' };
let container, root, voice;

// A narrator on the createNarrator seam that records what it was asked to read.
const fakeNarrator = (opts) => {
  voice = { loads: [], plays: 0, opts, onBoundary: null };
  return Object.assign(voice, {
    load: (t) => voice.loads.push(t),
    play: () => {
      voice.plays += 1;
      opts.onState({ status: 'playing', segmentIndex: 0 });
    },
    pause: () => opts.onState({ status: 'paused', segmentIndex: voice.at || 0 }),
    resume: () => opts.onState({ status: 'playing', segmentIndex: voice.at || 0 }),
    stop: () => opts.onState({ status: 'idle', segmentIndex: 0 }),
    setRate() {},
    reach: (n) => {
      voice.at = n;
      opts.onState({ status: 'playing', segmentIndex: n });
    },
  });
};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetIntakeForTests();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const open = (props = {}) =>
  act(() => root.render(<LessonExperience lesson={LESSON} record={RECORD} onExit={vi.fn()} createNarrator={fakeNarrator} {...props} />));
const close = () => {
  act(() => root.unmount());
  root = createRoot(container);
};
const flat = (t) => String(t).replace(/\s+/g, ' ').trim(); // the player re-joins sentences with one space
// The remainder: it begins well inside the lesson and ends where the lesson ends.
const isRemainderOf = (part, whole) => flat(whole).indexOf(flat(part).slice(0, 40)) > 200 && flat(whole).slice(-60) === flat(part).slice(-60);
const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const playButton = () => container.querySelector('button[aria-label="Play"]');
const tab = (label) => [...container.querySelectorAll('[role="tab"]')].find((b) => b.textContent.trim() === label);

describe('one place, whichever way the lesson was left', () => {
  it('a lesson heard in Watch starts the voice at that sentence when opened again in Listen', () => {
    open({ initialMode: 'watch' });
    const whole = voice.loads[0];
    tap(playButton());
    act(() => voice.reach(14));
    const place = getPlaceFor('living-lessons', LESSON.id);
    expect(place && place.sentence, 'the voice writes the lesson’s shared place').toBe(14);
    close();
    window.localStorage.removeItem(`poe-lesson-experience:${LESSON.id}:adult`); // the voice's own old key is not the source
    open({ initialMode: 'listen' });
    tap(playButton());
    const last = voice.loads[voice.loads.length - 1];
    expect(flat(last).length, 'the voice reads the remainder, not the whole lesson').toBeLessThan(flat(whole).length - 200);
    expect(isRemainderOf(last, whole)).toBe(true);
  });

  it('the Read Aloud panel finds this lesson’s place, and both of its choices do what they say', () => {
    open({ initialMode: 'read' });
    const whole = voice.loads[0];
    tap(playButton() || container.querySelector('.le-aloud-cta'));
    act(() => voice.reach(9));
    act(() => voice.stop());
    const target = getReadTarget();
    expect(target.lessonId, 'the panel looks the place up under the lesson’s own id').toBe(LESSON.id);
    const place = getPlaceFor(null, target.lessonId);
    expect(place.sentence).toBeGreaterThan(0);
    // Resume where you left off: the remainder from the saved sentence.
    act(() => target.open({ resumePlace: { sentence: place.sentence, sentenceKey: place.sentenceKey } }));
    const resumed = voice.loads[voice.loads.length - 1];
    expect(flat(resumed).length).toBeLessThan(flat(whole).length - 200);
    expect(isRemainderOf(resumed, whole)).toBe(true);
    // Start to finish: the first sentence, whatever place is kept.
    act(() => getReadTarget().open({ startSentence: 0 }));
    const again = voice.loads[voice.loads.length - 1];
    expect(flat(again).slice(0, 40)).toBe(flat(whole).slice(0, 40));
  });
});

describe('an update waits for the reading', () => {
  it('the lesson’s own voice holds the reload while it plays, and lets go when it stops', () => {
    open({ initialMode: 'listen' });
    expect(intakeKinds()).not.toContain('reading');
    tap(playButton());
    expect(intakeKinds(), 'before DR-1808 this player held nothing and a new build reloaded mid-sentence').toContain('reading');
    act(() => voice.stop());
    expect(intakeKinds()).not.toContain('reading');
  });
});

describe('the way a lesson was last used is the way the next one opens', () => {
  it('the mode on screen is kept, and a tapped mode replaces it', () => {
    expect(lastLessonMode('read')).toBe('read');
    expect(lastLessonMode('watch')).toBe('watch');
    open({ initialMode: 'read' });
    expect(lastLessonMode('watch')).toBe('read');
    tap(tab('Listen'));
    expect(lastLessonMode('watch')).toBe('listen');
    expect(rememberLessonMode('sideways')).toBe(false);
    expect(lastLessonMode('watch')).toBe('listen');
  });

  it('Watch carries the four ways above the picture, where Read has them', () => {
    open({ initialMode: 'watch' });
    const modes = container.querySelector('.le-watch .le-modes');
    const player = container.querySelector('.le-watch .le-player');
    expect(modes && player).toBeTruthy();
    expect(modes.compareDocumentPosition(player) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(container.querySelectorAll('.le-watch .le-modes').length).toBe(1);
  });
});

describe('a lesson a reload left open', () => {
  it('is kept by its ids for this tab, expires, and is forgotten when closed', () => {
    expect(lessonLeftOpen()).toBeNull();
    expect(markLessonOpen('living-lessons', LESSON.id, 1000)).toBe(true);
    expect(lessonLeftOpen(2000)).toEqual({ courseKey: 'living-lessons', lessonId: LESSON.id });
    expect(lessonLeftOpen(1000 + LEFT_OPEN_MS)).toBeNull();
    clearLessonOpen();
    expect(lessonLeftOpen(2000)).toBeNull();
    window.sessionStorage.setItem('poetech:learn:lesson-open', '{"courseKey":7}');
    expect(lessonLeftOpen()).toBeNull();
  });
});
