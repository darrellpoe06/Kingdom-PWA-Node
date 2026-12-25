// @vitest-environment jsdom
// =============================================================================
// The whole-course overview lives with the course, not above an open lesson
// (DR-0688)
// =============================================================================
// Darrell 2026-09-30, from his phone, with L200 open in Living Lessons and the
// big green "PLAY THE OVERVIEW (ALL 199 AT A GLANCE)" button sitting above the
// lesson's own bar:
//
//   "Also the over view should not be at the top of each lesson it is
//    confusing.... only play button should be to play that specific lesson...
//    the whole course overview can live somewhere just not in a confusing
//    place... make. Sense?"
//
// Pinned here, for EVERY course in the catalog (not only Living Lessons):
//   - the course's own page (the lesson list) carries the whole-course
//     overview exactly once, named as the whole course, count from the data;
//   - an open lesson carries NO course-overview control and NO overview
//     caption; its play control is its own ▶ Play.
//
// SPLIT 2026-12-23: the every-course walk moved to
// the-course-overview-every-course-{living-lessons,rest-even,rest-odd}.test.jsx,
// each its own worker (one worker walking all 44 courses peaked at 5.5 GB,
// past the CI worker's 4 GB heap; see helpers/course-overview-harness.js).
// This file keeps the reported case and proves the parts cover every course.
//
// PROVEN-TO-CATCH: with ChurchLearn.jsx as it was on main (the overview
// rendered unconditionally above the lesson bar), "an open lesson shows no
// course overview" fails on the first course. See DR-0688 for the run.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act } from 'react';
import { harness, extraCourses, PARTS } from './helpers/course-overview-harness.js';

const h = harness();
beforeEach(h.setup);
afterEach(h.teardown);

describe('the whole-course overview lives with the course (DR-0688)', () => {
  it('THE REPORTED CASE: Living Lessons L200 open shows its own Play and no course overview', () => {
    h.mount({ isGovernor: true });
    h.pick('living-lessons');
    const card = h.container.querySelector('[data-testid="course-lessons-first"] li[data-lesson-id^="ll200-"]');
    expect(card, 'L200 must be in the list').toBeTruthy();
    const title = card.querySelector('button'); // the row's title opens the lesson; its Play reads it (DR-2375)
    act(() => {
      title.click();
    });
    expect(h.container.querySelector('[data-testid="lesson-space-bar"]'), 'L200 opened in its own space').toBeTruthy();
    expect(h.overviewButtons().length, 'no course overview above an open lesson').toBe(0);
    expect(h.container.textContent).not.toMatch(/at a glance/i);
    expect(h.onlyTheLessonsOwnPlay(), "the only play control is the lesson's own").toBe(true);
    act(() => {
      h.buttons().find((b) => /Start this lesson/.test(b.textContent)).click();
    });
    // The Governor's facilitator toggle stays: it reveals THIS lesson's guide.
    expect(h.buttons().some((b) => /facilitator guide/i.test(b.textContent))).toBe(true);
    // The course-wide cohort date does not ride above the lesson.
    expect(h.container.querySelector('input[type="date"][id^="cohort-start-"]')).toBeNull();
  });

  it('the split parts cover every course on the picker exactly once', () => {
    h.mount();
    const keys = h.courseKeys();
    expect(keys.length).toBeGreaterThan(1);
    keys.forEach((k, i) => {
      const owners = Object.keys(PARTS).filter((p) => PARTS[p](k, i));
      expect(owners, `${k}: owned by exactly one part`).toHaveLength(1);
    });
    expect(keys.every((k) => extraCourses.some((c) => c.meta.key === k))).toBe(true);
  });
});
