// @vitest-environment jsdom
// =============================================================================
// The whole-course overview lives with the course: every course, part "living-lessons"
// (DR-0688; split 2026-12-23 so each part has its own worker, see
// helpers/course-overview-harness.js for the measure)
// =============================================================================
// For each course this part owns: the lesson list shows the overview ONCE,
// named as the whole course, counted from the data; an open lesson shows none.
import { describe, it, beforeEach, afterEach } from 'vitest';
import { harness } from './helpers/course-overview-harness.js';

const h = harness();
beforeEach(h.setup);
afterEach(h.teardown);

describe('the whole-course overview lives with the course (DR-0688), part living-lessons', () => {
  it('every course in this part: the overview once on the course page, none above an open lesson', () => {
    h.walk('living-lessons');
  }, 180000);
});
