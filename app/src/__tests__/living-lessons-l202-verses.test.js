// =============================================================================
// L202 — Prepared Before the Position: the Scripture harness, kept
// (lesson-harnesses-never-vanish)
// =============================================================================
// L202 was rebuilt from Bishop Gwin's own message (DR-1713). The old harness
// pinned the old text, which no longer exists; the lesson's full gate now lives
// in living-lessons-ll202-prepared-before-the-position.test.js. This file keeps
// L202's verse harness alive under its number: every referenced quotation in
// every string of the lesson is the KJV verbatim, and the sweep counts itself so
// an empty lesson cannot read as a pass.
import { describe, it, expect } from 'vitest';
import lesson from '../lib/living-lessons-rebuilt/ll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent.js';
import { verbatimFaults, referencedCount, stringsOf, corpusText } from './helpers/living-lesson-gate.js';

describe('L202 — every quotation is the verse', () => {
  it('each referenced quotation in every string is the KJV verbatim', () => {
    expect(verbatimFaults(stringsOf(lesson))).toEqual([]);
    expect(referencedCount(stringsOf(lesson))).toBeGreaterThanOrEqual(100);
  });

  it('quotes his anchor, Joshua 1:8, and the public charge, Numbers 27:18-20, whole in the adult lesson', () => {
    for (const ref of ['Joshua 1:8', 'Numbers 27:18', 'Numbers 27:19', 'Numbers 27:20']) {
      expect(lesson.lesson).toContain(`"${corpusText(ref)}" (${ref})`);
    }
  });

  it('PROVEN TO CATCH: one altered word in a quotation is named', () => {
    const broken = lesson.lesson.replace('then thou shalt have good success', 'then thou shalt have great success');
    expect(broken).not.toBe(lesson.lesson);
    expect(verbatimFaults([broken]).length).toBeGreaterThan(0);
  });
});
