// =============================================================================
// Resume-your-place in the Learn space — the RENDERED contract (DR-0076).
// Darrell 2026-07-30: "It's too easy to lose your place inside of the Learn
// space after starting one self-paced lesson." This pins the fix end-to-end in
// the real component tree:
//   • a saved place renders the "Pick up where you left off" banner naming the
//     real course + lesson;
//   • Resume opens that course and that lesson's guide (not just a scroll);
//   • a stale place (lesson no longer in the catalog) offers NOTHING — the
//     banner never points at a dead door;
//   • Start fresh clears the record;
//   • opening a lesson writes the place record (so the next visit can resume).
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../lib/learn-catalog.js';
import { getPlace, clearPlace } from '../lib/learn-resume.js';
import { openLessonsArea } from './helpers/learn-areas.js';
import { beforeEach as nearBefore, afterEach as nearAfter } from 'vitest';
import { installNearCards } from './helpers/near-cards.js';
// The lesson list as a browser draws it: light cards past the first few (DR-1871).
let unNearCards = () => {};
nearBefore(() => {
  unNearCards = installNearCards();
});
nearAfter(() => {
  unNearCards();
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const PLACE_KEY = 'poe-learn-place';

let container, root;
beforeEach(() => {
  window.localStorage.clear();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  window.localStorage.clear();
});

const extraCourses = buildCatalogCourseDescriptors();

const mountRaw = (props = {}) =>
  act(() =>
    root.render(
      createElement(ChurchLearn, {
        extraCourses,
        progress: {},
        toggleModule: () => {},
        quizState: {},
        recordQuiz: () => {},
        learnLevel: 'auto',
        setLearnLevel: () => {},
        ageBand: 'adult',
        setAgeBand: () => {},
        ...props,
      })
    )
  );
// Learn opens on Latest (DR-1606): the reader's first tap is the Lessons tab.
const mount = (...args) => {
  const out = mountRaw(...args);
  openLessonsArea();
  return out;
};

// THE AREAS ARE SUB-TABS (DR-1190): what used to sit under the picker now lives
// one tap away in its area (Continue, Latest, Find, Record, Downloads). These
// helpers make the tap a reader makes before the lookup, so each case still
// pins what it always pinned, reached the way it is reached.
const openArea = (id) => {
  const tab = container.querySelector(`#learn-area-tab-${id}`);
  if (tab && tab.getAttribute('aria-selected') !== 'true')
    act(() => {
      tab.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
};
const mountOnContinue = (props = {}) => {
  mount(props);
  openArea('continue');
};
const click = (btn) =>
  act(() => {
    btn.click();
  });
const buttonByText = (text) => [...container.querySelectorAll('button')].find((b) => (b.textContent || '').includes(text));

// A real Living Lessons lesson (self-paced — the exact surface of the report).
const savedPlace = { courseKey: 'living-lessons', lessonId: 'll3-bodybuilding-christ', stage: 1, step: 2, at: 1 };

describe('Learn resume-your-place', () => {
  it('a saved place renders the banner with the real course + lesson, and Continue opens that lesson', () => {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(savedPlace));
    mountOnContinue();

    expect(container.textContent).toContain('Pick up where you left off');
    expect(container.textContent).toContain('Living Lessons from the Word');
    expect(container.textContent).toContain('Bodybuilding Christ');

    click(buttonByText('Continue →'));

    // The saved course is now active and the saved lesson's guide is OPEN —
    // the tutor panel exists for exactly that lesson.
    expect(container.querySelector('#tutor-panel-ll3-bodybuilding-christ')).toBeTruthy();
    // And the banner is gone (its job is done).
    expect(container.textContent).not.toContain('Pick up where you left off');
  });

  it('a stale place (lesson gone from the catalog) offers nothing — no dead door', () => {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify({ ...savedPlace, lessonId: 'll-removed-lesson' }));
    mount();
    expect(container.textContent).not.toContain('Pick up where you left off');
  });

  it('no saved place → no banner (the old first-visit surface, unchanged)', () => {
    mount();
    expect(container.textContent).not.toContain('Pick up where you left off');
  });

  it('Start fresh asks first, then clears the record from the device', () => {
    // DR-0631: forgetting a place is destructive, so it goes through
    // confirmThen (lib/confirm-action.js) — declined, nothing is forgotten.
    const realConfirm = window.confirm;
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(savedPlace));
    mountOnContinue();
    window.confirm = () => false;
    click(buttonByText('Start fresh'));
    expect(getPlace()).toBeTruthy();
    window.confirm = () => true;
    click(buttonByText('Start fresh'));
    window.confirm = realConfirm;
    expect(container.textContent).not.toContain('Pick up where you left off');
    expect(getPlace()).toBeNull();
  });

  // REFRESH FIRST (DR-0418; Darrell 2026-09-15: "so it can be a refresher if
  // they wanted it"). Proven-to-catch: against the previous banner the button
  // does not exist, and the place stays at step 2.
  it('Refresh first backs the saved step up and then resumes — the refresher, not the frontier', () => {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(savedPlace)); // step 2
    mountOnContinue();
    const btn = buttonByText('Refresh first');
    expect(btn).toBeTruthy();
    click(btn);
    // resumed (banner gone) and the recorded place is two steps back (2 → 0)
    expect(container.textContent).not.toContain('Pick up where you left off');
    expect(getPlace().lessonId).toBe(savedPlace.lessonId);
    expect(getPlace().step).toBe(0);
  });

  it('Refresh first is not offered at the first step — there is nothing behind it to replay', () => {
    window.localStorage.setItem(PLACE_KEY, JSON.stringify({ ...savedPlace, step: 0 }));
    mountOnContinue();
    expect(buttonByText('Continue →')).toBeTruthy();
    expect(buttonByText('Refresh first')).toBeFalsy();
  });

  it('opening a lesson guide records the place, so the NEXT visit can resume', () => {
    mount();
    expect(getPlace()).toBeNull();
    // Learn's all-courses view opens on the ONE LIST now (DR-1183), so the
    // course is CHOSEN here -- the same tap a reader makes. This test is about
    // RESUME, so it asserts the place recorded matches the course actually on
    // screen rather than pinning whichever course happens to be the default.
    const row = [...container.querySelectorAll('[data-testid="course-choice-list"] button[data-course]')].find((b) =>
      (b.textContent || '').includes('Living Lessons')
    );
    expect(row, 'the one list must offer Living Lessons').toBeTruthy();
    act(() => row.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    const openCourse = container.querySelector('#learn-h').textContent;
    expect(openCourse).toBe('Living Lessons from the Word');
    // Living Lessons counts in LESSONS, not weeks (its unit descriptor).
    click(container.querySelector('[data-testid="course-lessons-first"] li[data-lesson-id] button')); // its row in the one list (DR-2375)
    const start = buttonByText('Start this lesson →');
    expect(start).toBeTruthy();
    click(start);
    const p = getPlace();
    expect(p).toBeTruthy();
    expect(p.courseKey).toBe('living-lessons');
    expect(p.lessonId).toBeTruthy();
    clearPlace();
  });
});
