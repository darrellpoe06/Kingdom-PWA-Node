// @vitest-environment jsdom
// The app updating itself never takes a shared lesson away (seen live, 2026-12-25).
import { describe, it, expect, beforeEach, vi } from 'vitest';

const fresh = async () => {
  vi.resetModules(); // a page load
  return import('../lib/lesson-links.js');
};
const LINK = '/lovecorner/app/?view=church&sub=learn&course=living-lessons&lesson=ll405-weighed-in-the-balances-the-bar-exam-scores-and-the-judges';
beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', LINK);
});

describe('a shared lesson, and the page loading again', () => {
  it('the reload right after finds the lesson, and the door keeps Learn on it', async () => {
    const id = (await fresh()).takeLessonLink().lessonId;
    expect(window.location.search).not.toContain('lesson=');
    const again = await fresh();
    expect(again.hasHeldLessonLink()).toBe(true);
    expect(again.takeLessonLink().lessonId).toBe(id);
  });
  it('once the reader has done anything, the next load is Learn’s own home', async () => {
    (await fresh()).takeLessonLink();
    window.dispatchEvent(new Event('click'));
    const again = await fresh();
    expect(again.hasHeldLessonLink()).toBe(false);
    expect(again.takeLessonLink().lessonId).toBeFalsy();
  });
  it('and it does not come back later: two minutes, no more', async () => {
    (await fresh()).takeLessonLink();
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now + 120001);
    expect((await fresh()).hasHeldLessonLink()).toBe(false);
    clock.mockRestore();
  });
});
