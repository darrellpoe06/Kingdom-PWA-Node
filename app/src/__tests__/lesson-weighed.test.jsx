// @vitest-environment jsdom
// DR-2346: after what the people said comes what the record shows, then the Word, which settles it;
// what we could not find is ours; the signs come before the walk; each voice keeps honest counts.
import { describe, it, expect, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import * as people from '../lib/lesson-people.js';
import LessonPeople from '../components/LessonPeople.jsx';
import { Voices } from '../components/LessonRedo.jsx';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const from = [
  { title: 'Broker records', url: 'https://www.ecfr.gov/371', by: 'Federal Register', kind: 'record' },
  { title: 'What carriers are told', url: 'https://doi.org/x', by: 'Crossref', kind: 'study' },
];
const WORD = 'A hidden weight is false. "A false balance is abomination to the LORD" (Proverbs 11:1)';
const REC = {
  lesson: LIVING_LESSONS_MODULES[0].id,
  sources: [{ title: 'How a load pays', maker: 'Road Talk', link: 'https://www.youtube.com/watch?v=abc' }],
  people: [
    {
      name: 'Rosa Delgado',
      who: 'a driver for 31 years',
      said: [
        {
          point: 'She is never told the price',
          word: WORD,
          real: { stands: 'bears it out', known: 'The rule gives her the right to see the record.', settled: true, checked: true, from },
        },
        {
          point: 'Most sign it away',
          word: WORD,
          real: { stands: 'tells it differently', known: 'One study counted fewer.', settled: false, checked: true, from: from.slice(1) },
        },
        { point: 'It is worse in winter', word: WORD, real: { stands: 'we did not find it' } },
        { point: 'Her father drove too', word: WORD },
      ],
    },
  ],
  works: { subject: 'Freight brokering', how: 'A shipper calls a broker.', crooked: '', straight: '', word: WORD },
  before: {
    signs: ['They hide the price', 'They press you to sign'],
    do: ['Ask to see it', 'Get it in writing'],
    choice: 'Take the hidden price or ask.',
    word: WORD,
    young: 'Ask to see the price.',
  },
};
let root, box;
const show = async (el) => {
  box = document.createElement('div');
  root = createRoot(box);
  await act(async () => root.render(el));
};
afterEach(async () => root && act(async () => root.unmount()));

describe('a lesson weighs what was said', () => {
  it('a record nobody has read against the point is never shown as one (DR-2596)', async () => {
    const raw = structuredClone(REC);
    for (const s of raw.people[0].said) if (s.real) delete s.real.checked;
    expect(people.recordOf(raw.people[0].said[0])).toBe('');
    await show(<LessonPeople lesson={LIVING_LESSONS_MODULES[0]} record={raw} />);
    expect(box.querySelector('[data-testid=lesson-record]')).toBeNull();
    expect(people.voices([raw])[0]).toMatchObject({ borneOut: 0, differently: 0, looking: 3 });
  });
  it('tells the person, then the record, then the Word, on the page and read aloud', async () => {
    await show(<LessonPeople lesson={LIVING_LESSONS_MODULES[0]} record={REC} />);
    const t = box.textContent;
    const at = ['She is never told the price', 'The record bears this out.', 'A hidden weight is false'].map((x) => t.indexOf(x));
    expect(at.every((n) => n >= 0) && at[0] < at[1] && at[1] < at[2]).toBe(true);
    expect(box.querySelector('[data-testid=lesson-record] a').href).toBe('https://www.ecfr.gov/371');
    expect(people.recordOf(REC.people[0].said[0])).toContain('From: Broker records; What carriers are told.');
  });
  it('says one source settles nothing, and only then', () => {
    const [two, one] = REC.people[0].said;
    expect(people.recordOf(one)).toContain('not settled');
    expect(people.recordOf(two)).not.toContain('not settled');
  });
  it('owns what we could not find, once, and never marks the person', async () => {
    await show(<LessonPeople lesson={LIVING_LESSONS_MODULES[0]} record={REC} />);
    expect(box.textContent.match(/our search, not a mark against the person/g)).toHaveLength(1);
    expect(people.recordOf(REC.people[0].said[2])).toBe('');
    expect(people.notFoundSays(0)).toBe('');
  });
  it('gives the signs, the steps and the choice, and a child their own words', async () => {
    await show(<LessonPeople lesson={LIVING_LESSONS_MODULES[0]} record={REC} />);
    expect(box.querySelector('[data-testid=lesson-before]').textContent).toMatch(/Signs to look for.*What to do.*The choice you will face/s);
    expect(people.beforeText(REC.before, 'child')).toBe('BEFORE YOU GO IN. Ask to see the price. "A false balance is abomination to the LORD" (Proverbs 11:1)');
    expect(people.beforeText(undefined, 'adult')).toBe('');
  });
  it('counts each voice honestly: every point is in exactly one count', async () => {
    const [v] = people.voices([REC]);
    expect(v).toMatchObject({ name: 'Rosa Delgado', maker: 'Road Talk', lessons: 1, points: 4, borneOut: 1, differently: 0, looking: 2 });
    await show(<Voices list={[v]} />);
    expect(box.textContent).toContain('4 points in 1 lesson: 1 settled with them, 0 settled differently, 2 still looking, 1 not looked up');
  });
});
