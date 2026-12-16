// =============================================================================
// A builder lesson numbers its own points (DR-1988)
// =============================================================================
// The NAS lesson builder (DR-0669) writes every point as "1. TITLE." and opens
// the lesson with an all-caps title of its own. sentences() cut the "1." off as
// a fragment, so the author's numbers were never seen: the caps pass numbered
// the lesson's TITLE as point 1, every real point read one high, and a stray
// "1." dangled at the end of the line before each point. Measured on main
// fd5138ac3a2: 19 bands in 18 lessons, 120 dangling markers; L437 then failed the share
// text check because its share text lost the author's "1.".
//
// These checks pin the fixed shape on synthetic text AND sweep every band of
// every lesson for the one bug shape: a line ending in a bare "N." whose next
// item opens with an all-caps title. Not one word of any lesson is altered;
// only which number is rendered beside a heading the author already wrote.

import { describe, it, expect } from 'vitest';
import { formatLessonText, lessonSectionPlan, lessonShareText } from '../lib/lesson-format.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

const BUILDER = [
  'BEWARE OF FALSE PROPHETS AND UNRIGHTEOUS DECREES.',
  'This lesson comes from a teaching on discernment.',
  '1. BEWARE OF FALSE PROPHETS.',
  'Jesus warns us that wolves come dressed as sheep.',
  '2. TEST EVERYTHING.',
  'We hold fast to what is good and let the rest go.',
  '3. DEFEND THE POOR.',
  'The needy are ours to protect, not to overlook.',
].join(' ');

// ll383's shape: thirteen caps headings, two of them carrying a short numbered pair.
const CAPS_WITH_A_PAIR = [
  'THE WORD FIRST.',
  'We start where the Word starts.',
  'WHAT WAS SENT.',
  'A friend sent a long message about it.',
  'TRUST BUT VERIFY.',
  'We checked every claim it made.',
  '1. WHAT PEOPLE BELIEVE, AND WHY.',
  'Many hold this view for real reasons.',
  '2. WHAT THE WORD SAYS, WHICH IS HIGHER.',
  'The Word answers it plainly.',
  'THIS WEEK.',
  'Talk with one person you would usually avoid.',
].join(' ');

const headings = (text) => formatLessonText(text).items.filter((i) => i.kind === 'heading');
// A sentence that is nothing but "N.", stranded at a line's end: it follows a
// sentence stop (or stands alone), so "Romans 8." and "Part 1 of 6." are prose.
const BARE_END = /(?:^|[.!?…'"’”)\]]\s)\d{1,2}\.$/;
const CAPS_TITLE_START = /^(?:\d{1,2}\.\s+)?[A-Z][A-Z'’\-, ]{3,68}[.:](?:\s|$)/;

function danglingMarkers(text) {
  const { items } = formatLessonText(text);
  const faults = [];
  for (let i = 0; i + 1 < items.length; i += 1) {
    if (BARE_END.test(items[i].text) && CAPS_TITLE_START.test(items[i + 1].text)) {
      faults.push(`${items[i].text.slice(-24)} | ${items[i + 1].text.slice(0, 32)}`);
    }
  }
  return faults;
}

describe('a builder lesson numbers its own points (DR-1988)', () => {
  it("the points carry the author's numbers, and the title is not point 1", () => {
    const hs = headings(BUILDER);
    expect(hs.map((h) => h.n)).toEqual([1, 2, 3]);
    expect(hs[0].text).toBe('1. BEWARE OF FALSE PROPHETS.');
    expect(hs.some((h) => h.text.startsWith('BEWARE OF FALSE PROPHETS AND'))).toBe(false);
  });

  it('no line ends in the number that belongs to the next point', () => {
    expect(danglingMarkers(BUILDER)).toEqual([]);
  });

  it('not one character is altered, and the share text keeps every word', () => {
    const joined = formatLessonText(BUILDER)
      .items.map((i) => i.text)
      .join(' ');
    expect(joined).toBe(BUILDER);
    const share = lessonShareText(BUILDER);
    expect(
      share
        .replace(/^\d+\.\s/gm, '')
        .replace(/\s+/g, ' ')
        .trim()
    ).toBe(BUILDER);
  });

  it('a short numbered pair inside a caps-headed lesson leaves its headings alone', () => {
    const plan = lessonSectionPlan(CAPS_WITH_A_PAIR);
    expect(plan.hasExplicit).toBe(false);
    expect(plan.headings.map((h) => h.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(plan.headings[3].text).toBe('1. WHAT PEOPLE BELIEVE, AND WHY.');
    expect(danglingMarkers(CAPS_WITH_A_PAIR)).toEqual([]);
  });

  it('a plain numbered list is never taken for the points', () => {
    const text = 'THE CALLING. People serve in many ways. 1. School bus driver. 2. Nurse. 3. Teacher. Each one serves.';
    const plan = lessonSectionPlan(text);
    expect(plan.hasExplicit).toBe(false);
    expect(plan.headings.map((h) => h.text)).toEqual(['THE CALLING.']);
  });

  it('every band of every lesson: no point number dangles on the line before its title', () => {
    const faults = [];
    for (const m of LIVING_LESSONS_MODULES) {
      const bands = { lesson: m.lesson, ...(m.levels || {}) };
      for (const [band, text] of Object.entries(bands)) {
        if (typeof text !== 'string') continue;
        for (const f of danglingMarkers(text)) faults.push(`${m.id} [${band}] ${f}`);
      }
    }
    expect(faults, faults.slice(0, 10).join('\n')).toEqual([]);
  });
});
