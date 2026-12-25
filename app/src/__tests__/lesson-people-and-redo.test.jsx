// @vitest-environment jsdom
// DR-2341: the people a lesson came from are heard, the Word is read around each one, and any
// group of lessons is redone from one word.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const REC = {
  lesson: 'll900-freight',
  sources: [{ title: 'How a load pays', maker: 'Road Talk', link: 'https://www.youtube.com/watch?v=abc' }],
  people: [
    {
      name: 'Rosa Delgado',
      who: 'a driver for 31 years',
      said: [
        {
          point: 'She is never told what the shipper paid',
          detail: 'On one load it was 3,000 dollars and she got 1,900',
          words: 'Ask to see the paper',
          word: 'A hidden weight is a false one. "A false balance is abomination to the LORD: but a just weight is his delight." (Proverbs 11:1)',
        },
        { point: 'The law lets her ask.', word: 'She may ask. "Masters, give unto your servants that which is just and equal" (Colossians 4:1)' },
      ],
    },
    {
      name: 'Marcus Bell',
      who: 'a broker',
      said: [{ point: 'The margin pays for carrying the credit.', word: 'He may be paid. "A just weight and balance are the LORD’s" (Proverbs 16:11)' }],
    },
  ],
  works: {
    subject: 'Freight brokering',
    how: 'A shipper calls a broker and the broker calls a driver.',
    crooked: 'Some hide the price.',
    straight: 'Show the paper.',
    word: 'One measure. "Just balances, just weights" (Leviticus 19:36)',
  },
  meets: [{ lesson: 'll500-old', name: 'Ed Hall', how: 'goes against', why: 'Ed Hall said a broker keeps little; the paper would settle it.' }],
};
import * as people from '../lib/lesson-people.js';
import LessonPeople from '../components/LessonPeople.jsx';
import LessonRedo, { numbersOf, countsLine } from '../components/LessonRedo.jsx';
import { sectionLeadOf } from '../components/learn-studio/lesson-sections.js';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

const VERSED = (t) => /"[^"]+" \([^)]+\d+:\d+[^)]*\)/.test(t || '');

describe('every record kept beside a lesson', () => {
  it('hears a named person or says the speaker is not named, with a verse around every point, for a lesson we have', () => {
    const ids = new Set(LIVING_LESSONS_MODULES.map((m) => m.id));
    const faults = people
      .allPeople()
      .flatMap((r) => [
        ...(r.lesson.startsWith('ll') && !ids.has(r.lesson) ? [`${r.lesson}: no such lesson`] : []),
        ...(r.people?.length ? [] : [`${r.lesson}: no one is heard`]),
        ...(r.people || []).flatMap((p) =>
          p.said.filter((s) => !VERSED(s.word) || /["“”]/.test(s.point + (s.detail || ''))).map((s) => `${r.lesson}: ${p.name}: ${s.point.slice(0, 40)}`)
        ),
      ]);
    expect(faults).toEqual([]);
  });
});

describe('the reading', () => {
  const kept = people.allPeople()[0];
  it('puts the Word first, then the people, then the rest, and changes no word of the lesson', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    const text = people.withPeople(lesson.lesson, lesson, 'adult');
    const part = people.peopleReading(lesson, 'adult');
    expect(text.replace(`${part}\n\n`, '')).toBe(lesson.lesson.split(/\n\n+/).join('\n\n'));
    expect(VERSED(text.slice(0, text.indexOf('WHAT THE PEOPLE SAID')))).toBe(true);
    const leads = part
      .split('\n\n')
      .map((p) => sectionLeadOf(p).lead)
      .filter(Boolean);
    expect(leads[0]).toBe('WHAT THE PEOPLE SAID.');
    expect(leads.length).toBeGreaterThan(1);
  });
  it('leaves the child’s reading alone, and a lesson with no record alone', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    expect(people.withPeople('x', lesson, 'child')).toBe('x');
    expect(people.withPeople('x', { id: 'll1-none' }, 'adult')).toBe('x');
  });
});

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
beforeEach(() => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});
const show = (node) => act(async () => root.render(node));
const all = (id) => [...el.querySelectorAll(`[data-testid="${id}"]`)];
const button = (t, box = el) => [...box.querySelectorAll('button')].find((b) => b.textContent.includes(t));
const press = (t, box) => act(async () => button(t, box).click());
const choose = (t) =>
  act(async () =>
    [...el.querySelectorAll('label')]
      .find((l) => l.textContent.includes(t))
      .querySelector('input')
      .click()
  );
const type = (sel, value) =>
  act(async () => {
    const f = el.querySelector(sel);
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), 'value').set.call(f, value);
    f.dispatchEvent(new Event('input', { bubbles: true }));
  });

describe('the page', () => {
  it('shows each person, their detail, the Word, how it works, who it goes against, and where to hear them', async () => {
    await show(<LessonPeople lesson={{ id: REC.lesson }} record={REC} />);
    const [rosa, marcus] = all('lesson-person').map((p) => p.textContent);
    expect(rosa).toContain('On one load it was 3,000 dollars and she got 1,900. In their own words: ‘Ask to see the paper’.');
    expect(rosa).toContain('(Proverbs 11:1)');
    expect(marcus).toContain('The margin pays for carrying the credit.');
    expect(all('lesson-works')[0].textContent).toContain('Where it goes crooked. Some hide the price.');
    expect(all('lesson-meets')[0].textContent).toContain('This goes against what Ed Hall said in Lesson 500.');
    expect([...el.querySelectorAll('a')].pop().href).toBe('https://www.youtube.com/watch?v=abc');
  });
  it('is folded for a child, and is nothing at all where there is no record', async () => {
    await show(<LessonPeople lesson={{ id: 'x' }} record={REC} withGrownUp />);
    expect(el.querySelector('details').open).toBe(false);
    await show(<LessonPeople lesson={{ id: 'll1-none' }} />);
    expect(el.textContent).toBe('');
  });
});

const order = (x = {}) => ({
  id: 'o1',
  asked: 'Keep what they say',
  what: 'people',
  scope: { kind: 'all' },
  status: 'going',
  counts: { live: 3, waiting: 9, 'not-passed': 1 },
  items: [
    { id: 'i1', lesson: 'll612-x', title: 'Of One Blood', status: 'live', back: true },
    { id: 'i2', lesson: 'll611-y', title: 'Blessed', status: 'no-source', why: 'we do not hold the words this lesson came from' },
  ],
  ...x,
});
const cloud = (o = [order()]) => ({
  report: vi.fn(async () => ({ ok: true, data: { sources: 171, orders: o } })),
  redo: vi.fn(async () => ({ ok: true })),
  say: vi.fn(async () => ({ ok: true })),
  back: vi.fn(async () => ({ ok: true })),
});

describe('one word redoes many', () => {
  it('sends what to change, what part, and which lessons', async () => {
    const io = cloud();
    await show(<LessonRedo io={io} />);
    expect(button('Redo them').disabled).toBe(true);
    await type('textarea', 'Say how freight pays');
    expect(button('Redo them').disabled).toBe(false);
    await choose('Lessons about something');
    expect(button('Redo them').disabled).toBe(true);
    await type('input:not([type])', 'freight, trucking');
    await choose('The whole lesson, written again');
    await press('Redo them');
    expect(io.redo).toHaveBeenCalledWith('Say how freight pays', 'whole', { kind: 'about', words: 'freight, trucking' });
    expect(el.textContent).toContain('Got it.');
  });
  it('reads lesson numbers however he writes them', () => {
    expect(numbersOf('612, L614 and sov 12')).toEqual(['L612', 'L614', 'S12']);
    expect(countsLine({ waiting: 9, live: 3 })).toBe('3 live · 9 waiting its turn');
  });
  it('shows where each one stands, and pauses, tries again and puts one back', async () => {
    const io = cloud();
    await show(<LessonRedo io={io} />);
    expect(all('redo-counts')[0].textContent).toBe('3 live · 9 waiting its turn · 1 did not pass, so it stayed as it was');
    await press('Pause');
    await press('Try the 1 again');
    expect(io.say.mock.calls).toEqual([
      ['o1', 'pause'],
      ['o1', 'again'],
    ]);
    await press('See each lesson');
    const [one, two] = all('redo-item');
    expect(two.textContent).toContain('we do not hold the words');
    expect(two.querySelector('button')).toBeNull();
    await press('Put it back', one);
    expect(io.back).toHaveBeenCalledWith('i1');
  });
  it('is not there for anybody but the lesson steward', async () => {
    await show(<LessonRedo io={{ ...cloud(), report: async () => ({ ok: false, reason: 'no' }) }} />);
    expect(el.textContent).toBe('');
  });
  it('says when it did not go through', async () => {
    await show(<LessonRedo io={{ ...cloud([order({ status: 'paused', counts: {} })]), say: async () => ({ ok: false, reason: 'nothing was changed' }) }} />);
    await press('Go on');
    expect(el.textContent).toContain('That did not go through: nothing was changed');
  });
});
