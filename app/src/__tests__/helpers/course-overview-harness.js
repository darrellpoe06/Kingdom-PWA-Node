// =============================================================================
// Shared harness for the whole-course overview checks (DR-0688).
// =============================================================================
// The every-course check mounts the real Learn tree and opens a lesson in each
// course of the catalog. Mounts hold their memory until the worker ends, so one
// worker that walked all 44 courses peaked at 5.5 GB, past the CI worker's 4 GB
// heap (measured 2026-12-23 with lesson train 20, #3345; heap out of memory in
// CI run 51342124749, twice). The walk is split across files, each its own
// worker, as #3279 split the Learn-tree mount tests. PARTS covers every course
// exactly once: Living Lessons alone, then the rest by alternating position.
import { expect } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../../components/ChurchLearn.jsx';
import { buildCatalogCourseDescriptors } from '../../lib/learn-catalog.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export const extraCourses = buildCatalogCourseDescriptors();

export const PARTS = {
  'living-lessons': (key) => key === 'living-lessons',
  'rest-even': (key, i) => key !== 'living-lessons' && i % 2 === 0,
  'rest-odd': (key, i) => key !== 'living-lessons' && i % 2 === 1,
};

export function harness() {
  let container, root;
  const setup = () => {
    window.localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  };
  const teardown = () => {
    act(() => root.unmount());
    container.remove();
    window.localStorage.clear();
  };
  const mount = (props = {}) =>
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
        }),
      ),
    );
  const pick = (key) => {
    const sel = container.querySelector('#learn-course-pick');
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
      setter.call(sel, key);
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    });
  };
  const buttons = () => [...container.querySelectorAll('button')];
  // Any course-wide play control, under its old wording or its new one.
  const overviewButtons = () => buttons().filter((b) => /Play the (whole course )?overview/i.test(b.textContent));
  const lessonPlays = () => buttons().filter((b) => /^▶\s*Play$/.test(b.textContent.trim()));
  // Every play control on screen belongs to the one open lesson's card. (Its
  // actions row renders at the head of the card and again after the content, by
  // design, so a finished reader need not scroll back; both are its own Play.)
  const onlyTheLessonsOwnPlay = () => {
    const cards = container.querySelectorAll('li[id^="learn-lesson-"]');
    const plays = lessonPlays();
    return cards.length === 1 && plays.length >= 1 && plays.every((b) => cards[0].contains(b));
  };
  const courseKeys = () =>
    [...container.querySelector('#learn-course-pick').querySelectorAll('option')]
      .map((o) => o.value)
      .filter((v) => v && extraCourses.some((c) => c.meta.key === v));
  // The every-course walk, for the courses one part owns.
  const walk = (partName) => {
    mount();
    const all = courseKeys();
    expect(all.length).toBeGreaterThan(1);
    const keys = all.filter((k, i) => PARTS[partName](k, i));
    expect(keys.length, `${partName}: this part owns at least one course`).toBeGreaterThan(0);
    for (const key of keys) {
      pick(key);
      const c = extraCourses.find((x) => x.meta.key === key);
      const n = c.schedule.length;
      const ov = overviewButtons();
      expect(ov.length, `${key}: the course page carries the overview once`).toBe(1);
      expect(ov[0].textContent).toMatch(new RegExp(`whole course overview \\(${n} `));
      const firstPlay = lessonPlays()[0];
      expect(firstPlay, `${key}: a lesson carries its own Play`).toBeTruthy();
      act(() => {
        firstPlay.click();
      });
      expect(container.querySelector('[data-testid="lesson-space-bar"]'), `${key}: the lesson opened`).toBeTruthy();
      expect(overviewButtons().length, `${key}: no course overview above an open lesson`).toBe(0);
      expect(onlyTheLessonsOwnPlay(), `${key}: the only play is the open lesson's own`).toBe(true);
      // back to the course for the next one
      act(() => {
        container.querySelector('[data-testid="lesson-bar-all"]').click();
      });
      expect(overviewButtons().length, `${key}: back on the course page, the overview is there again`).toBe(1);
    }
    return keys;
  };
  return {
    setup,
    teardown,
    mount,
    pick,
    buttons,
    overviewButtons,
    lessonPlays,
    onlyTheLessonsOwnPlay,
    courseKeys,
    walk,
    get container() {
      return container;
    },
  };
}
