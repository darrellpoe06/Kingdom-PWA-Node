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
import { lessonCopyBlock } from '../lib/lesson-links.js';
import { tutorSystemPrompt } from '../lib/class-tutor.js';
import { buildLessonArc, readAloudTextFromArc } from '../lib/lesson-flow.js';
import LessonInParts from '../components/learn-studio/LessonInParts.jsx';
import { PartNav, LengthChoice } from '../components/learn-studio/LessonEnd.jsx';
import { LessonPartsContext } from '../components/learn-studio/lesson-parts-context.js';
import { sectionLeadOf } from '../components/learn-studio/lesson-sections.js';
import { saysAgain, sentencesOf } from '../lib/say-once.js';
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

// A lesson long enough to have a Part 2: short ends stay in the lesson (DR-2596).
const LONG = people
  .allPeople()
  .find((r) => /^ll/.test(r.lesson) && people.peopleByAge(LIVING_LESSONS_MODULES.find((m) => m.id === r.lesson) || { id: '' }, 'adult', false).parts.length);
// Every sentence of it is there, or is already said in other words (DR-2596).
const carried = (text, all) => {
  const told = [...all.split(/\n+/), ...sentencesOf(all)];
  return sentencesOf(text).filter((x) => !all.includes(x) && !told.some((y) => saysAgain(x, y)));
};
describe('the reading', () => {
  const kept = LONG;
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
  it('fits the age: a child hears a child’s words, no sitting is too long, and every point is in one part or another', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    const count = (t) => t.split(/\s+/).filter(Boolean).length;
    for (const [level, size] of Object.entries(people.SITTING)) {
      const { here, parts } = people.peopleByAge(lesson, level);
      const own = level === 'adult' ? lesson.lesson : lesson.levels[level];
      expect(count(own) + count(here), level).toBeLessThanOrEqual(size.room + 60);
      for (const p of parts) expect(count(p), level).toBeLessThanOrEqual(size.part + 300);
      const everything = [here, ...parts].join('\n');
      for (const [s, who] of kept.people.flatMap((p) => p.said.map((x) => [x, p.name])))
        expect(
          carried(['child', 'youth'].includes(level) ? s.young : people.saidOf(s, who), `${own}\n${everything}`),
          `${level}: ${s.point.slice(0, 40)}`
        ).toEqual([]);
      if (level === 'child') for (const s of kept.people.flatMap((p) => p.said)) expect(everything).not.toContain(s.point);
    }
    expect(people.sittings(lesson, 'adult')).toBeGreaterThan(1);
    expect(people.sittings({ id: 'll1-none' }, 'adult')).toBe(1);
  });
  it('Part 2 is a lesson of its own that never takes the lesson’s place', () => {
    const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === kept.lesson);
    const two = people.partLesson(lesson, 2);
    expect(two.lesson).toBe(people.peopleByAge(lesson, 'adult').parts[0]);
    expect([two.title.endsWith(': Part 2'), two.quiz, two.stories]).toEqual([true, null, []]);
    expect(people.PART_ID.test(two.id)).toBe(true);
    expect(people.peopleReading(two, 'adult')).toBe('');
    expect(people.partLesson(lesson, 1)).toBe(lesson);
  });
  it('leaves a lesson with no record alone', () => {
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
    expect(rosa).toContain('On one load it was 3,000 dollars and she got 1,900. In Rosa Delgado’s own words: ‘Ask to see the paper.’');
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

describe('going on to the next part', () => {
  it('is offered where the lesson ends, only when there is one', async () => {
    const go = vi.fn();
    const at = (part, count) => ({ part, count: () => count, split: () => count, go });
    await show(
      <LessonPartsContext.Provider value={at(1, 3)}>
        <PartNav level="teen" />
      </LessonPartsContext.Provider>
    );
    expect(el.textContent).toContain('Part 1 of 3');
    await press('Go on to Part 2');
    expect(go).toHaveBeenCalledWith(2, 'teen');
    await show(
      <LessonPartsContext.Provider value={at(3, 3)}>
        <PartNav level="teen" />
      </LessonPartsContext.Provider>
    );
    expect(button('Go on')).toBeUndefined();
    await press('Back to the lesson');
    expect(go).toHaveBeenLastCalledWith(1, 'teen');
    await show(
      <LessonPartsContext.Provider value={at(1, 1)}>
        <PartNav level="teen" />
      </LessonPartsContext.Provider>
    );
    expect(el.textContent).toBe('');
  });
});

describe('all of it, or in parts', () => {
  const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === LONG.lesson);
  afterEach(() => window.localStorage.clear());
  it('all of it is one reading with every part in it, at every age', () => {
    for (const level of Object.keys(people.SITTING)) {
      const inParts = people.peopleByAge(lesson, level, false);
      const whole = people.peopleByAge(lesson, level, true);
      expect(whole.parts).toEqual([]);
      const parts = [inParts.here, ...inParts.parts].join('\n\n');
      const news = (a, b) => carried(a, b).filter((x) => !/^(DARRELL POE|GARRISON HAYES)\.$|^(Who |The host of the video)/.test(x));
      expect(news(parts, whole.here), level).toEqual([]);
      expect(news(whole.here, parts), level).toEqual([]);
    }
  });
  it('is chosen once, for every lesson after it', async () => {
    const choose = vi.fn();
    await show(
      <LessonPartsContext.Provider value={{ part: 1, all: false, split: () => 3, count: () => 3, choose }}>
        <LengthChoice level="adult" />
      </LessonPartsContext.Provider>
    );
    expect(button('In 3 parts').getAttribute('aria-pressed')).toBe('true');
    await press('All of it');
    expect(choose).toHaveBeenCalledWith(true, 'adult');
    expect(people.wantsAll()).toBe(false);
    people.keepLength(true);
    expect(people.peopleByAge(lesson, 'adult').parts).toEqual([]);
    expect(people.sittings(lesson, 'adult')).toBe(1);
  });
  it('is not asked where there is only one sitting', async () => {
    await show(
      <LessonPartsContext.Provider value={{ part: 1, all: false, split: () => 1, count: () => 1 }}>
        <LengthChoice level="adult" />
      </LessonPartsContext.Provider>
    );
    expect(el.textContent).toBe('');
  });
  it('Lesson 682 opens whole and offers no parts; the others keep the choice (DR-2686)', async () => {
    const one = LIVING_LESSONS_MODULES.find((m) => m.id.startsWith('ll682-'));
    expect(LIVING_LESSONS_MODULES.filter((m) => m.whole).map((m) => m.id)).toEqual([one.id]);
    for (const level of Object.keys(people.SITTING)) expect(people.sittings(one, level, false), level).toBe(1);
    expect(people.sittings(lesson, 'adult', false)).toBeGreaterThan(1);
    const quiet = () => ({ load() {}, play() {}, pause() {}, stop() {}, setRate() {}, onUpdate() {}, dispose() {} });
    await show(<LessonInParts lesson={one} initialMode="read" initialLevel="adult" record={{ courseKey: 'living-lessons' }} createNarrator={quiet} />);
    expect(el.textContent).toContain('WHAT THE PEOPLE SAID.');
    expect(el.textContent).not.toMatch(/Go on to Part|In \d parts/);
  });
  it('the real reader offers it, and goes on to Part 2 and back', async () => {
    const quiet = () => ({ load() {}, play() {}, pause() {}, stop() {}, setRate() {}, onUpdate() {}, dispose() {} });
    await show(<LessonInParts lesson={lesson} initialMode="read" initialLevel="adult" record={{ courseKey: 'living-lessons' }} createNarrator={quiet} />);
    expect(el.textContent).toContain('WHAT THE PEOPLE SAID.');
    await press('Go on to Part 2');
    expect(el.textContent).toContain(people.peopleByAge(lesson, 'adult', false).parts[0].split('\n\n')[1].slice(0, 60));
    await press('Back to the lesson');
    await press('All of it');
    expect(button('Go on to Part')).toBeUndefined();
    for (const p of LONG.people) for (const s of p.said) expect(carried(people.saidOf(s, p.name).split('\n\n')[0], people.everyWord(lesson))).toEqual([]);
  });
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

describe('no place a lesson goes leaves the people out', () => {
  const lesson = LIVING_LESSONS_MODULES.find((m) => m.id === LONG.lesson);
  const last = LONG.people.at(-1).said.at(-1).point;
  it('the teacher’s notes, the copied text, the voice and the tutor all carry every point', () => {
    expect(JSON.stringify(people.peopleNotes(lesson))).toContain(last);
    expect(lessonCopyBlock(lesson)).toContain(last);
    expect(tutorSystemPrompt(lesson)).toContain(last);
    people.keepLength(true);
    expect(readAloudTextFromArc(buildLessonArc(lesson, {}))).toContain(last);
    window.localStorage.clear();
  });
});
