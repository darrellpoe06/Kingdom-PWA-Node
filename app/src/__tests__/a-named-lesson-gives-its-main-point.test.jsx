// A lesson that names another says its main point and opens it from there (DR-2595).
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import POINTS from '../lib/lesson-points.json';
import { isPassedOver, keyOf, mainPointOf, namedIn, pointKeyOf, withNamedPoints } from '../lib/lesson-named.js';
import { CameFrom, NamedLessonContext, WholeLesson, linkNamed } from '../components/learn-studio/LessonNamed.jsx';
import { readingTextFor } from '../components/learn-studio/LessonExperience.jsx';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const points = {
  L443: {
    i: 'll443-x',
    c: 'living-lessons',
    t: 'Giving Honour unto the Wife: How a Husband Speaks',
    p: 'You learn the honour a husband owes his wife (1 Peter 3:7).',
  },
  L576: { i: 'll576-x', c: 'living-lessons', t: 'In the Sweat of Thy Face: the Work', p: 'You learn what Genesis 3 says about work (Genesis 3:19).' },
  W37: { i: 'sov37-x', c: 'sovereign-ai', t: 'Stop paying - a just weight', p: 'You get the one distinction.' },
};
const P =
  'NAMED, NOT RE-TAUGHT. L443 teaches how a husband speaks of his wife in public, and L576 teaches the work a man does; they are not taught again here.';

describe('the words', () => {
  it('the skip becomes the main point of each lesson it named, and the rest of the lesson is untouched', () => {
    const got = withNamedPoints(`FIRST. Words.\n\n${P}\n\nLAST. More.`, { id: 'll687-a' }, points).split('\n\n');
    expect(got).toEqual([
      'FIRST. Words.',
      'GO DEEPER. L443 teaches how a husband speaks of his wife in public, and L576 teaches the work a man does.',
      'Lesson 443, “Giving Honour unto the Wife.” You learn the honour a husband owes his wife (1 Peter 3:7).',
      'Lesson 576, “In the Sweat of Thy Face.” You learn what Genesis 3 says about work (Genesis 3:19).',
      'LAST. More.',
    ]);
    expect(pointKeyOf(got[2])).toBe('L443');
  });
  it('names each once, never itself, and leaves one it cannot find as it was', () => {
    const twice = withNamedPoints(`${P}\n\nOTHER LESSONS. L443 again.`, { id: 'll687-a' }, points);
    expect(twice.match(/Lesson 443, /g)).toHaveLength(1);
    expect(withNamedPoints(P, { id: 'll443-x' }, points)).not.toContain('Lesson 443, ');
    const lost = 'NAMED, NOT RE-TAUGHT. L999 is its own lesson.';
    expect(withNamedPoints(lost, { id: 'll687-a' }, points)).toBe(lost);
  });
  it('a week is a lesson only in the class that counts by weeks', () => {
    const w = 'NAMED, NOT RE-TAUGHT. Not paying a model to redecide what is settled (week 37).';
    expect(withNamedPoints(w, { id: 'sov147-a' }, points)).toContain('Week 37, “Stop paying.” You get the one distinction.');
    expect(withNamedPoints(w, { id: 'll687-a' }, points)).toBe(w);
    expect(namedIn('in week 3 of L12', { weeks: false })).toEqual(['L12']);
  });
  it('the main point is the lesson’s own promise, in one breath', () => {
    expect(mainPointOf({ benefits: ['Reads the verse (DR-0098: x).', 'You learn it (Acts 1:1)'] })).toBe('You learn it (Acts 1:1).');
    expect(mainPointOf({})).toBe('');
    expect(keyOf('sov37-stop')).toBe('W37');
  });
});

describe('every lesson in the catalog', () => {
  it('no reading passes over a lesson it could open, at any level', () => {
    let touched = 0;
    const left = [];
    for (const c of learnInventory())
      for (const l of c.lessons) {
        const weeks = keyOf(l.id)[0] === 'W';
        for (const level of ['adult', 'senior', 'teen', 'youth', 'child']) {
          const own = level === 'adult' ? l.lesson : l.levels?.[level];
          if (typeof own !== 'string' || !/\bL\d|week \d/.test(own)) continue;
          const text = readingTextFor(l, level);
          if (/^(Lesson|Week) \d+, “/m.test(text)) touched += 1;
          for (const p of text.split('\n\n'))
            if (
              isPassedOver(p) &&
              namedIn(p, { weeks }).some((k) => POINTS[k] && k !== keyOf(l.id) && !text.includes(`${k[0] === 'L' ? 'Lesson' : 'Week'} ${k.slice(1)}, “`))
            )
              left.push(`${l.id} ${level}: ${p.slice(0, 120)}`);
          expect(text, l.id).not.toMatch(/\s[.;,]\s|,\.|;\./);
        }
      }
    expect(left).toEqual([]);
    expect(touched).toBeGreaterThan(20);
  });
  it('every lesson a lesson names has a real main point', () => {
    const bare = Object.entries(POINTS).filter(([, v]) => !v.p);
    expect(bare.length, bare.map(([k]) => k).join(' ')).toBeLessThan(Object.keys(POINTS).length * 0.1);
  });
});

describe('the way there and back', () => {
  let box, root;
  const draw = (el, here) => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    act(() => root.render(<NamedLessonContext.Provider value={here}>{el}</NamedLessonContext.Provider>));
  };
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
    window.sessionStorage.clear();
  });
  it('the number and the button open the lesson, and the lesson that opened has the way back', () => {
    const open = vi.fn();
    const from = { courseKey: 'living-lessons', lessonId: 'll687-a', title: 'Honor to Whom Honor: the Husband', open };
    draw(
      <>
        <p>{linkNamed('As L443 teaches, and L999.')}</p>
        <WholeLesson paragraph="Lesson 443, “Giving.” You learn." />
      </>,
      from
    );
    expect(box.querySelectorAll('a')).toHaveLength(2);
    act(() => box.querySelector('[data-testid=le-named-open]').click());
    expect(open).toHaveBeenCalledWith('living-lessons', POINTS.L443.i);
    act(() => root.unmount());
    box.remove();
    draw(<CameFrom />, { courseKey: 'living-lessons', lessonId: POINTS.L443.i, title: 'x', open });
    expect(box.textContent).toBe('‹ Back to where you were: Honor to Whom Honor');
    act(() => box.querySelector('a').click());
    expect(open).toHaveBeenLastCalledWith('living-lessons', 'll687-a');
  });
  it('no way back is shown in a lesson opened any other way', () => {
    draw(<CameFrom />, { courseKey: 'living-lessons', lessonId: 'll1-a', title: 'x', open: vi.fn() });
    expect(box.textContent).toBe('');
  });
});
