// Darrell 2026-11-30: "we should have one of our standard images for thumbs until we get the rest from
// Christina." A lesson still waiting for its own cover opens in the new look on the house's standard
// picture for its subject (the department's approved topic cover, the same one its card shows), never an
// empty box. A lesson WITH its own cover keeps its own.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';
import RECORDS from '../lib/learn-presentation/presentation-records.json';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const COURSES = learnInventory().map((c) => ({ key: c.key, meta: { ...(c.meta || {}), key: c.key }, schedule: c.lessons }));
const LL = 'living-lessons';
const withCover = new Set(RECORDS.records.filter((r) => r.image && r.image.src).map((r) => r.lessonId));
const living = COURSES.find((c) => c.key === LL).schedule;
const NO_COVER = living.find((l) => !withCover.has(l.id) && (l.lesson || '').length > 200);
const HAS_COVER = living.find((l) => l.id === 'll338-not-with-eyeservice');

let container, root, opener;
beforeEach(() => {
  window.localStorage.clear();
  window.speechSynthesis = {
    speaking: false,
    pending: false,
    paused: false,
    speak() {},
    cancel() {},
    pause() {},
    resume() {},
    getVoices: () => [],
    addEventListener() {},
    removeEventListener() {},
  };
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  act(() => root.render(<LearnStudioPreview courses={COURSES} onOpenLesson={() => {}} onExit={() => {}} ownerDevice registerOpener={(fn) => (opener = fn)} />));
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const heroSrc = () => {
  const img = container.querySelector('.le-read-hero img, .le-read-hero-img');
  return img ? img.getAttribute('src') || '' : '';
};

describe('a lesson without its own picture opens on the standard one', () => {
  it('a lesson with no cover yet shows its subject’s standard picture, not an empty box', () => {
    expect(NO_COVER, 'a Living Lesson with no cover exists to test with').toBeTruthy();
    act(() => opener(LL, NO_COVER.id, { mode: 'read' }));
    expect(container.querySelector('.le-root')).toBeTruthy();
    expect(container.querySelector('.le-read-hero .le-img--empty')).toBeNull();
    expect(heroSrc()).toMatch(/learn-thumbs\/topics\//);
  });
  it('a lesson about a real person never shows a stand-in photo of other people under his name (2026-12-01)', () => {
    const pv = COURSES.find((c) => c.key === 'prophetic-voices').schedule.find((l) => l.id === 'pv-darby-transference');
    expect(pv && !withCover.has(pv.id), 'Darby’s Transference lesson exists and is still waiting for its portrait').toBeTruthy();
    act(() => opener('prophetic-voices', pv.id, { mode: 'read' }));
    expect(container.querySelector('.le-root')).toBeTruthy();
    expect(heroSrc()).not.toMatch(/learn-thumbs\/topics\//);
  });
  it('the same for a named leader’s lesson in any course (Malcolm X, in Living Lessons)', () => {
    const mx = living.find((l) => /^ll362-malcolm-x/.test(l.id));
    expect(mx && !withCover.has(mx.id), 'L362 exists and is still waiting for its own picture').toBeTruthy();
    act(() => opener(LL, mx.id, { mode: 'read' }));
    expect(container.querySelector('.le-root')).toBeTruthy();
    expect(heroSrc()).not.toMatch(/learn-thumbs\/topics\//);
  });
  it('a lesson with its own cover keeps its own', () => {
    act(() => opener(LL, HAS_COVER.id, { mode: 'read' }));
    expect(heroSrc()).toMatch(/learn-thumbs\/living-lessons\//);
  });
});
