// @vitest-environment jsdom
// =============================================================================
// A shared link really opens that lesson — in the real Learn render
// =============================================================================
// Darrell 2026-08-10: "links to the exact lessons." A link that builds
// correctly and then lands the reader on a course picker is not a link to a
// lesson. This walks the journey the recipient actually takes: they open a URL
// someone texted them, and the lesson is on the screen.
//
// It also pins the two ways a link can go stale — a course that no longer
// exists, and a lesson that no longer exists — because a dead link must open
// Learn normally, never a blank space (the "blank tab" class DR-0061 named).
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { lessonQuery, takeLessonLink, forgetArrivedLink } from '../lib/lesson-links.js';
import { initialChurchView } from '../lib/nav-history.js';
import { buildHealthyLivingSchedule, HEALTHY_LIVING_META } from '../lib/healthy-living-course.js';
import { buildSelfPacedDescriptors } from '../lib/learn-catalog.js';
import { openLessonsArea } from './helpers/learn-areas.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let container, root;
const setSearch = (search) => {
  window.history.replaceState({}, '', `${window.location.pathname}${search}`);
};

beforeEach(() => {
  forgetArrivedLink(); // each case is a fresh page load
  window.localStorage.clear();
  setSearch('');
  container = document.createElement('main');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); window.localStorage.clear(); setSearch(''); });

const mountRaw = () => act(() => root.render(createElement(ChurchLearn, {
  progress: {}, toggleModule: () => {}, quizState: {}, recordQuiz: () => {},
  learnLevel: 'auto', setLearnLevel: () => {}, ageBand: 'adult', setAgeBand: () => {},
  extraCourses: buildSelfPacedDescriptors({}),
  userTier: 'poetech-plus', // DR-1652: Copy lesson is PoeTech+ or the Download Pass
})));
// Learn opens on Latest (DR-1606): the reader's first tap is the Lessons tab.
const mount = (...args) => {
  const out = mountRaw(...args);
  openLessonsArea();
  return out;
};

const text = () => container.textContent || '';

describe('the recipient opens the link and the lesson is there', () => {
  it('a lesson link opens that course AND that lesson’s own space', () => {
    const lesson = buildHealthyLivingSchedule()[1];
    setSearch(lessonQuery({ courseKey: HEALTHY_LIVING_META.key, lessonId: lesson.id }));
    mountRaw(); // a recipient makes no extra tap: the link alone must land (DR-1606)
    expect(container.querySelector('#learn-h').textContent).toBe(HEALTHY_LIVING_META.title);
    expect(text()).toContain(lesson.title);
    // The lesson's own space: its card is on screen and the index is not.
    expect(document.getElementById(`learn-lesson-${lesson.id}`)).toBeTruthy();
    const others = buildHealthyLivingSchedule().filter((m) => m.id !== lesson.id);
    expect(others.some((m) => document.getElementById(`learn-lesson-${m.id}`))).toBe(false);
  });

  // Darrell 2026-12-01, the app reopening on the same course cover: "Keeps defaulting to this page....
  // why not the home or the last lesson I was on even?!" The link is used ONCE: it opens the lesson, and
  // its course/lesson leave the address, so a reload or a return to Learn never replays it.
  it('the link is used once: the lesson opens, then course and lesson leave the address (other parameters stay)', () => {
    const lesson = buildHealthyLivingSchedule()[1];
    setSearch(`${lessonQuery({ courseKey: HEALTHY_LIVING_META.key, lessonId: lesson.id })}&view=church`);
    mountRaw();
    expect(document.getElementById(`learn-lesson-${lesson.id}`)).toBeTruthy();
    const sp = new URLSearchParams(window.location.search);
    expect(sp.get('course')).toBe(null);
    expect(sp.get('lesson')).toBe(null);
    expect(sp.get('view')).toBe('church');
    // Once the reader acts (a click), a return to Learn reads no link at all.
    window.dispatchEvent(new MouseEvent('click'));
    expect(takeLessonLink(window)).toEqual({ courseKey: null, lessonId: null });
  });

  it('a course link opens the course (no lesson space forced)', () => {
    setSearch(lessonQuery({ courseKey: HEALTHY_LIVING_META.key }));
    mountRaw(); // no extra tap: a course link opens on the course's lessons, not Latest (DR-1606)
    expect(container.querySelector('#learn-h').textContent).toBe(HEALTHY_LIVING_META.title);
    expect(container.querySelector('#learn-area-tab-lessons').getAttribute('aria-selected')).toBe('true');
  });

  it('with no link at all, Learn opens on the ONE LIST and no course', () => {
    // RE-POINTED 2026-10-21 (DR-1183). This pinned "no link -> the heading
    // reads Living Lessons", which is the title page Darrell named: "It's like
    // a title page saying your inside living lessons... only have that sortable
    // list when it is chosen". With no link, nothing is open -- so the heading
    // names no course and the one list is the page. What this file is actually
    // about, a LINK deciding which course is active, is pinned above and is
    // unchanged; this case is the no-link control for it.
    mount();
    expect(container.querySelector('#learn-h').textContent).toBe('Choose a course');
    const list = container.querySelector('[data-testid="course-choice-list"]');
    expect(list, 'with no course chosen the one list is the page').toBeTruthy();
    expect(list.querySelectorAll('button[data-course]').length).toBeGreaterThan(1);
    // Living Lessons is offered as a row, never as the title.
    expect(list.textContent).toContain('Living Lessons from the Word');
  });
});

describe('a stale link never lands on a dead screen', () => {
  it('a course that no longer exists opens Learn normally', () => {
    setSearch(lessonQuery({ courseKey: 'a-course-we-retired', lessonId: 'x' }));
    mount();
    expect(text()).toContain('Church · Learn');
    // "Normally" is now the one list, not a course nobody asked for (DR-1183).
    // The promise this case holds -- NEVER A DEAD SCREEN -- is unchanged, and
    // is asserted on what is actually there.
    expect(container.querySelector('#learn-h').textContent).toBe('Choose a course');
    const list = container.querySelector('[data-testid="course-choice-list"]');
    expect(list, 'a stale link must land on the one list, not a blank').toBeTruthy();
    expect(list.querySelectorAll('button[data-course]').length).toBeGreaterThan(1);
  });

  it('a lesson that no longer exists still opens its course', () => {
    setSearch(lessonQuery({ courseKey: HEALTHY_LIVING_META.key, lessonId: 'hl-a-lesson-we-removed' }));
    mount();
    expect(container.querySelector('#learn-h').textContent).toBe(HEALTHY_LIVING_META.title);
  });
});

// =============================================================================
// THE WHOLE WALK — the URL, through the shell's routing, to the lesson
// =============================================================================
// Everything above mounts ChurchLearn directly, and that is exactly how a
// broken link shipped green on 2026-08-13: the shell's own routing decided the
// Learn tab never mounted (it read ?view= and ignored ?sub=), so the reader
// landed on the Worship tab with the live player over nothing while these tests
// all passed. The component was never the surface the user met (LESSONS P16).
//
// This one refuses to skip the step in between: it asks the SHELL'S resolver
// which sub-tab the link opens, mounts Learn only if the answer is 'learn', and
// then looks for the lesson on the screen. If the routing regresses, the mount
// never happens and this fails — no matter how correct ChurchLearn stays.
describe('the recipient’s whole journey, routing included', () => {
  it('a texted lesson link routes to Learn and puts the lesson on screen', () => {
    const lesson = buildHealthyLivingSchedule()[2];
    const url = lessonQuery({ courseKey: HEALTHY_LIVING_META.key, lessonId: lesson.id });
    setSearch(url);

    // Step the shell takes before anything renders.
    expect(initialChurchView(window.location.search)).toBe('learn');

    // Only mount what the routing actually selected — no shortcut past it.
    if (initialChurchView(window.location.search) === 'learn') mount();

    expect(container.querySelector('#learn-h').textContent).toBe(HEALTHY_LIVING_META.title);
    expect(text()).toContain(lesson.title);
    expect(document.getElementById(`learn-lesson-${lesson.id}`)).toBeTruthy();
  });

  it('a whole-course link makes the same walk', () => {
    setSearch(lessonQuery({ courseKey: HEALTHY_LIVING_META.key }));
    expect(initialChurchView(window.location.search)).toBe('learn');
    mount();
    expect(container.querySelector('#learn-h').textContent).toBe(HEALTHY_LIVING_META.title);
  });
});

describe('every lesson can be taken with you', () => {
  it('the card offers Copy lesson and Copy link', () => {
    setSearch(lessonQuery({ courseKey: HEALTHY_LIVING_META.key }));
    mount();
    act(() => container.querySelector('[data-testid="course-lessons-first"] li[data-lesson-id] button').click()); // the lesson's own card (DR-2375)
    const labels = [...container.querySelectorAll('button')].map((b) => b.textContent || '');
    expect(labels.some((t) => /Copy lesson/i.test(t))).toBe(true);
    expect(labels.some((t) => /Copy link/i.test(t))).toBe(true);
  });
});
