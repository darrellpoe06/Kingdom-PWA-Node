// @vitest-environment jsdom
// The Word opens with the lesson's scriptures lined up, the first one up, and all of it can be changed (DR-2550).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { __setBibleFetcher } from '../lib/bible-kjv.js';
import WordPicker from '../components/WordPicker.jsx';
import { lessonLineup, readEdits, takeOut, addTo, changeTo } from '../lib/lesson-lineup.js';
import { nameOf } from '../lib/word-lineup.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const REFS = [['Proverbs 24:27'], ['Matthew 7:24', 'Matthew 7:25', 'Matthew 7:26'], ['Luke 16:12', 'Matthew 7:25'], []];
const names = (e) => lessonLineup(REFS, e).map(nameOf);
const none = { out: [], add: [], swap: {} };
let el;
let root;
let slide;
const settle = async (n = 6) => {
  for (let i = 0; i < n; i += 1)
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
};
const until = async (t) => {
  for (let i = 0; i < 100 && slide.mock.calls.at(-1)?.[0]?.title !== t; i += 1) await settle(1);
  expect(slide.mock.calls.at(-1)?.[0]?.title).toBe(t);
};
const button = (t) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === t);
const press = async (t) => {
  expect(button(t), t).toBeTruthy();
  await act(async () => button(t).click());
  await settle(1);
};
const type = async (box, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, v);
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
const chips = () =>
  [...el.querySelector('[data-testid=lesson-lineup]').querySelectorAll('button')].map((b) => b.textContent.trim()).filter((t) => /\d:\d/.test(t));
const show = async (part, running = true) => {
  await act(async () => root.render(<WordPicker onSlide={slide} running={running} lesson={{ id: 'L1', refs: REFS, part }} />));
  await settle(1);
};
beforeEach(() => {
  __setBibleFetcher(async (url) => {
    const body = readFileSync(`public/${String(url).replace(/^.*?bible\//, 'bible/')}`, 'utf8');
    return { ok: true, json: async () => JSON.parse(body), text: async () => body };
  });
  window.localStorage.clear();
  slide = vi.fn();
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});

it('in order, each once, verses together', () => {
  expect(names(none)).toEqual(['Proverbs 24:27', 'Matthew 7:24–26', 'Luke 16:12']);
});
it('take out, add in its place, change in its place', () => {
  const [, m, l] = lessonLineup(REFS, none);
  expect(names(takeOut(none, m))).toEqual(['Proverbs 24:27', 'Luke 16:12']);
  const added = addTo(none, { book: 'John', chapter: 3, from: 16, to: 16 }, 1);
  expect(names(added)).toEqual(['Proverbs 24:27', 'Matthew 7:24–26', 'John 3:16', 'Luke 16:12']);
  const changed = changeTo(none, m, { book: 'Matthew', chapter: 7, from: 24, to: 27 });
  expect(names(changed)).toEqual(['Proverbs 24:27', 'Matthew 7:24–27', 'Luke 16:12']);
  expect(names(changeTo(changed, lessonLineup(REFS, changed)[1], m))).toEqual(names(none));
  expect(names(takeOut(changed, lessonLineup(REFS, changed)[1]))).toEqual(['Proverbs 24:27', 'Luke 16:12']);
  expect(l.part).toBe(2);
});
it('nothing goes up until The Word is opened; then this part’s first is up and all are lined up', async () => {
  await show(1, false);
  expect(slide).not.toHaveBeenCalled();
  await show(1);
  await until('Matthew 7:24');
  expect(chips()).toEqual(['Proverbs 24:27', 'Matthew 7:24–26', 'Luke 16:12']);
});
it('Next goes through the lesson, one scripture to the next, and Back comes back', async () => {
  await show(0);
  await until('Proverbs 24:27');
  await press('Next →');
  await until('Matthew 7:24');
  await press('Next →');
  await until('Matthew 7:25');
  await press('Next →');
  await until('Matthew 7:26');
  await press('Next →');
  await until('Luke 16:12');
  expect(button('Next →').disabled).toBe(true);
  await press('← Back');
  await until('Matthew 7:26');
});
it('moving to another part brings that part’s first, unless he put up something else', async () => {
  await show(0);
  await until('Proverbs 24:27');
  await show(2);
  await until('Luke 16:12');
  await show(3);
  expect(slide.mock.calls.at(-1)[0].title).toBe('Luke 16:12');
  await type(el.querySelector('[data-testid=word-passage]'), 'John 3:16');
  await press('Show');
  await until('John 3:16');
  await show(0);
  await settle(3);
  expect(slide.mock.calls.at(-1)[0].title).toBe('John 3:16');
  await press('+ Add John 3:16');
  expect(chips()[1]).toBe('John 3:16');
});
it('every one can be changed, wrong words are refused, and it is remembered for this lesson', async () => {
  await show(0);
  await until('Proverbs 24:27');
  await press('Change the list');
  const box = el.querySelector('[aria-label="Change Luke 16:12"]');
  await type(box, 'Not a verse');
  await act(async () => box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  expect(el.textContent).toContain('not a verse we can find');
  await type(box, 'Luke 16:10-12');
  await act(async () => box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })));
  await act(async () => el.querySelector('[aria-label="Take out Proverbs 24:27"]').click());
  await press('Done');
  expect(chips().slice(0, 2)).toEqual(['Matthew 7:24–26', 'Luke 16:10–12']);
  expect(readEdits('L1').out).toEqual(['Proverbs 24:27']);
  expect(readEdits('L2')).toEqual(none);
  await press('Change the list');
  await press('Put the lesson’s own list back');
  await press('Done');
  expect(chips()).toEqual(['Proverbs 24:27', 'Matthew 7:24–26', 'Luke 16:12']);
});
