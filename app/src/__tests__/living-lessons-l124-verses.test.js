// =============================================================================
// L124 — Equipped to Win: the Scripture harness, kept (lesson-harnesses-never-vanish)
// =============================================================================
// L124 was rebuilt from Bishop Gwin's own message (DR-1713). The old harness
// pinned the old text, which no longer exists; the lesson's full gate now lives
// in living-lessons-ll124-equipped-to-win.test.js. This file keeps L124's verse
// harness alive under its number, as lesson-harnesses-never-vanish requires:
// every referenced quotation in every string of the lesson is the KJV verbatim,
// and the sweep counts itself so an empty lesson cannot read as a pass.
import { describe, it, expect } from 'vitest';
import lesson from '../lib/living-lessons-rebuilt/ll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job.js';
import { verbatimFaults, referencedCount, stringsOf, corpusText } from './helpers/living-lesson-gate.js';

describe('L124 — every quotation is the verse', () => {
  it('each referenced quotation in every string is the KJV verbatim', () => {
    expect(verbatimFaults(stringsOf(lesson))).toEqual([]);
    expect(referencedCount(stringsOf(lesson))).toBeGreaterThanOrEqual(100);
  });

  it('quotes his text, Jeremiah 31:1-4, whole in the adult lesson', () => {
    for (const ref of ['Jeremiah 31:1', 'Jeremiah 31:2', 'Jeremiah 31:3', 'Jeremiah 31:4']) {
      expect(lesson.lesson).toContain(`"${corpusText(ref)}" (${ref})`);
    }
  });

  it('PROVEN TO CATCH: one altered word in a quotation is named', () => {
    const broken = lesson.lesson.replace('Again I will build thee, and thou shalt be built', 'Again I will build you, and thou shalt be built');
    expect(verbatimFaults([broken]).length).toBeGreaterThan(0);
  });
});
