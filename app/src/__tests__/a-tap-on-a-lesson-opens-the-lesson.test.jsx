// @vitest-environment jsdom
// =============================================================================
// a tap on a lesson opens the lesson (DR-1748)
// =============================================================================
// Darrell, 2026-12-01, landed from the Learning Zone on a page holding nothing
// but the title, "Who is learning? Pick first, then start" with ADULT ALREADY
// chosen, and a red "Start this lesson": "Unacceptable!!!!!!!!!! Why isn't it
// going directly to the lessons!???!!!!!!!!!!! Fix it!!!!!!!!!"
//
// WHAT IT WAS. Every door that opens a lesson BY NAME set `resumeOpenGuide`
// false -- DR-0264's deliberate "browsing" state, the scannable card with Start
// still to press. Resume and a deep link set it true and land IN the lesson. So
// the reader who taps a title got a gate; the reader who returns did not.
//
// PROVEN TO CATCH: flip any of those doors back to false and its case here
// fails on the Start control still being on screen.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const LEARN = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'components', 'ChurchLearn.jsx'), 'utf8');

const course = (key, title, n) => ({
  key,
  meta: { title, audience: 'everyone', tagline: '', format: '' },
  schedule: Array.from({ length: n }, (_, i) => ({
    id: `${key}-l${i + 1}`,
    week: i + 1,
    title: `${title} lesson ${i + 1}`,
    anchor: { ref: `John ${i + 1}:1`, theme: 'a theme' },
    bigIdea: 'the idea',
  })),
  sessionFlow: [],
});

describe('no door leaves the reader on the gate', () => {
  it('PROVEN TO CATCH: no door that names a lesson still closes its guide', () => {
    // The whole defect in one shape: the flag set false in the same breath as a
    // lesson id. Restoring any of the four doors turns this red.
    const bad = [...LEARN.matchAll(/setResumeOpenGuide\(false\)/g)].filter((m) => {
      // Only the same handler body counts: stop at its closing `};`.
      const rest = LEARN.slice(m.index, m.index + 200);
      const end = rest.indexOf('};');
      return /setResumeLessonId\(\s*(?!null)/.test(end === -1 ? rest : rest.slice(0, end));
    });
    expect(bad.map((m) => LEARN.slice(m.index, m.index + 90))).toEqual([]);
  });

  it('the doors that open a course or an area are untouched, and still clear the lesson', () => {
    // They set the flag false with resumeLessonId NULL -- not a lesson tap, and
    // not this record's business. If these vanish, the sweep above means nothing.
    const area = [...LEARN.matchAll(/setResumeLessonId\(null\);\s*setResumeOpenGuide\(false\)/g)];
    expect(area.length).toBeGreaterThanOrEqual(3);
  });
});

describe('the reader lands in the lesson, not on a Start button', () => {
  let container;
  let root;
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
  const mount = () =>
    act(() =>
      root.render(
        createElement(ChurchLearn, {
          course: course('a', 'Learning A.I. The Way', 8),
          extraCourses: [course('b', 'Living Lessons from the Word', 12)],
        })
      )
    );
  const click = (n) => act(() => n.dispatchEvent(new MouseEvent('click', { bubbles: true })));

  it('THE REPORTED CASE: tapping a lesson by title opens its guide, with no Start left to press', () => {
    mount();
    click(container.querySelector('#learn-area-tab-lessons'));
    // A course has to be chosen before its title index exists (DR-1183).
    const picker = container.querySelector('[data-testid="course-choice-list"]');
    expect(picker).toBeTruthy();
    click(picker.querySelector('button'));
    const nav = container.querySelector('[data-testid="course-lessons-first"]');
    expect(nav).toBeTruthy();
    const title = [...nav.querySelectorAll('button')].find((b) => /^Week 1 /.test(b.textContent));
    expect(title, 'a lesson row in the course title index').toBeTruthy();
    click(title);
    // The guide is open: its panel is mounted and the head offers Close, not Start.
    expect(container.querySelector('[id^="tutor-panel-"]')).toBeTruthy();
    expect(container.textContent).toMatch(/Close the guide/i);
    expect(container.textContent).not.toMatch(/Start this \w+/i);
    expect(container.querySelector('[data-testid="lesson-level-first"]')).toBeNull();
  });
});
