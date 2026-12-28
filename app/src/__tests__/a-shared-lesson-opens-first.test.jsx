// @vitest-environment jsdom
// A link to one lesson shows that lesson while the books are on their way (DR-2460).
import { describe, it, expect, afterEach, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import LessonFirst from '../components/LessonFirst.jsx';
import { firstLessonOf, firstLessonUrl, fetchFirstLesson } from '../lib/lesson-first.js';
import { learnInventory } from '../lib/learn-presentation/integrity.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const LESSON = { title: 'The Shepherd', ref: 'Psalm 23:1', lesson: 'Words for a grown person.', levels: { child: 'Words for a child.' } };
const answers = (body) => async () => ({ ok: true, json: async () => body });
let root;
let box;
async function show(props = {}) {
  let arrive;
  const load = () => new Promise((go) => (arrive = go));
  const onOpen = vi.fn();
  box = document.createElement('div');
  root = createRoot(box);
  const all = { url: '/x.json', ageBand: 'adult', load, onOpen, get: answers(LESSON), ...props };
  await act(async () => root.render(createElement(LessonFirst, all)));
  return { onOpen, arrive: () => act(async () => arrive({})) };
}
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  root = null;
});

describe('the lesson a link names', () => {
  it('is on the screen before the books, in the words for the reader’s age', async () => {
    await show();
    expect(box.textContent).toMatch(/The Shepherd.*Psalm 23:1.*Words for a grown person/);
    await act(async () => root.unmount());
    await show({ ageBand: 'child' });
    expect(box.textContent).toMatch(/Words for a child/);
  });
  it('says a title once, and only a few of a long list of verses', async () => {
    const lesson = { ...LESSON, ref: 'Psalm 23:1; John 10:11; John 10:14; Ezekiel 34:11; Isaiah 40:11', lesson: 'THE SHEPHERD.\n\nWords for a grown person.' };
    await show({ get: answers(lesson) });
    expect(box.textContent.match(/the shepherd/gi)).toHaveLength(1);
    expect(box.textContent).toMatch(/John 10:14 · and 2 more in the lesson/);
  });
  it('gives way to Learn by itself when nobody has begun to read', async () => {
    const { onOpen, arrive } = await show();
    expect(onOpen).not.toHaveBeenCalled();
    await arrive();
    expect(onOpen).toHaveBeenCalled();
  });
  it('never moves under a person who has begun: a button opens the rest', async () => {
    const { onOpen, arrive } = await show();
    await act(async () => window.dispatchEvent(new Event('scroll')));
    await arrive();
    expect(onOpen).not.toHaveBeenCalled();
    await act(async () => box.querySelector('button').click());
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
  it('a link to a lesson that is not there opens Learn, as before', async () => {
    const { onOpen } = await show({ get: async () => ({ ok: true, json: async () => JSON.parse('<!doctype html>') }) });
    expect(onOpen).toHaveBeenCalled();
    expect(await fetchFirstLesson('/x.json', async () => ({ ok: false }))).toBe(null);
  });
});

describe('the files', () => {
  it('there is one for every lesson in Learn, and it says what the lesson says', () => {
    const missing = [];
    for (const c of learnInventory())
      for (const l of c.lessons) {
        const url = firstLessonUrl(`?course=${c.key}&lesson=${l.id}`, '');
        const file = url && join(process.cwd(), 'public', url);
        if (!file || !existsSync(file) || readFileSync(file, 'utf8') !== JSON.stringify(firstLessonOf(l))) missing.push(`${c.key}/${l.id}`);
      }
    expect(missing).toEqual([]);
  }, 60000);
  it('an address that names no lesson, or reaches outside the folder, has none', () => {
    expect(firstLessonUrl('?view=church&sub=learn')).toBe(null);
    expect(firstLessonUrl('?course=..%2F..&lesson=a')).toBe(null);
  });
});
