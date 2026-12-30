// @vitest-environment jsdom
// Darrell, 2026-12-30: "Why would we need to type it?... click on Genesis or Revelation or Malachi, and then click to where they're
// going, and it pops up and they can hit next as they want to, and it shows that one, or it shows the full section" (DR-2540).
import { afterEach, beforeEach, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import WordPicker from '../components/WordPicker.jsx';
import { sideTapped } from '../components/ScreenSides.jsx';
import { dueNow, lineUp, nameOf, readLineup } from '../lib/word-lineup.js';
import { BIBLE_INDEX, __setBibleFetcher } from '../lib/bible-kjv.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let up;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 8; i += 1) await new Promise((r) => setTimeout(r, 5));
  });
const press = async (words, within = box) => {
  const b = [...within.querySelectorAll('button')].find((x) => x.textContent.trim() === String(words));
  if (!b) throw new Error(`no button "${words}"`);
  if (b.disabled) throw new Error(`"${words}" cannot be pressed`);
  act(() => b.click());
  await settle();
};
const group = (label) => box.querySelector(`[aria-label="${label}"]`);
const go = async (book, chapter, verse) => {
  if (!group(`Verses of ${book} ${chapter}`)) {
    if (!box.textContent.includes('Old Testament')) await press(box.querySelector('[data-testid="verse-taps"] button').textContent.trim());
    await press(book);
    if (group(`Chapters of ${book}`)) await press(chapter, group(`Chapters of ${book}`));
  }
  if (verse) await press(verse, group(`Verses of ${book} ${chapter}`));
};
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('poetech.verses.pick', 'one'); // one tap, one verse; picking a section is DR-2575's own test and the two below
  __setBibleFetcher(async (url) => {
    const body = readFileSync(`public/${String(url).replace(/^.*?bible\//, 'bible/')}`, 'utf8');
    return { ok: true, json: async () => JSON.parse(body), text: async () => body };
  });
  up = [];
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(createElement(WordPicker, { onSlide: (s) => up.push(s) })));
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const much = async (name) => {
  const pick = group('How much at once');
  const want = [...pick.options].find((o) => o.textContent === name).value;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(pick, want);
    pick.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await settle();
};
const verses = () => up.at(-1).verses.map((x) => x.v);

it('three taps put the verse up, first on the screen, and Next and Back go on from it', async () => {
  await go('John', 3, 16);
  expect(up.at(-1).title).toMatch(/^John 3:16/);
  const last = verses().at(-1);
  await press('Next →');
  expect(verses()[0]).toBe(last + 1);
  await press('← Back');
  await press('← Back');
  expect(verses().at(-1)).toBe(15);
});

it('one verse at a time, and the whole section on one screen', async () => {
  await much('One verse');
  await go('Psalms', 23, 1);
  expect(verses()).toEqual([1]);
  await press('Next →');
  expect(verses()).toEqual([2]);
  await much('Whole section');
  await press(box.querySelectorAll('[data-testid="verse-taps"] button')[2].textContent.trim());
  await press('A section: first, then last');
  await press(1, group('Verses of Psalms 23'));
  expect(box.textContent).toContain('Now tap the last verse');
  await press(4, group('Verses of Psalms 23'));
  expect(verses()).toEqual([1, 2, 3, 4]);
});

it('Next goes past the end of a chapter into the one after it, and stops at the end of the book', async () => {
  await much('One verse');
  await go('Malachi', 3, 18);
  await press('Next →');
  expect(up.at(-1).title).toBe('Malachi 4:1');
  await press('← Back');
  expect(up.at(-1).title).toBe('Malachi 3:18');
  await go('Revelation', 22, 21);
  await expect(press('Next →')).rejects.toThrow(/cannot be pressed/);
});

it('a book of one chapter goes straight to its verses, and the whole chapter is one tap', async () => {
  await press('Jude');
  expect(group('Verses of Jude 1')).toBeTruthy();
  await press('The whole chapter');
  expect(up.at(-1).title).toMatch(/^Jude 1:1/);
});

it('all sixty-six books are there, in order', () => {
  const names = [...box.querySelectorAll('[data-testid="verse-taps"] button')].map((b) => b.textContent.trim()).slice(3);
  expect(names).toEqual(BIBLE_INDEX.map((b) => b.name));
  expect(names).toHaveLength(66);
});

it('changing the Bible changes the words on the very verse that is up, and Next goes on from there', async () => {
  await much('One verse');
  await press('KJV');
  await go('Matthew', 5, 17);
  await press('Next →');
  await press('Next →');
  const kjv = up.at(-1);
  await press('WEB');
  expect(up.at(-1).edition).toBe('WEB');
  expect(up.at(-1).title).toBe('Matthew 5:19');
  expect(up.at(-1).verses).not.toEqual(kjv.verses);
  await press('KJV');
  expect(up.at(-1).title).toBe('Matthew 5:19');
  await press('Next →');
  expect(up.at(-1).title).toBe('Matthew 5:20');
});

it('scriptures are lined up in their places, kept, and one tap puts one up', async () => {
  await much('Whole section');
  await go('John', 3);
  await press('A section: first, then last');
  await press(16, group('Verses of John 3'));
  await press(18, group('Verses of John 3'));
  await press('+ Line this up');
  await go('Jude', 1);
  await press('The whole chapter');
  await press('John 3:16\u201318');
  expect(verses()).toEqual([16, 17, 18]);
  expect(readLineup().map(nameOf)).toEqual(['John 3:16\u201318']);
  act(() => group('Take John 3:16\u201318 off the list').click());
  expect(readLineup()).toEqual([]);
});

it('one with a time goes up at that time, once, and never late by surprise', () => {
  const p = (book) => ({ book, chapter: 1, from: 1, to: 1 });
  const list = lineUp(lineUp(lineUp([], p('Mark')), p('Luke'), '23:10'), p('Acts'), '22:45');
  expect(list.map((x) => x.book)).toEqual(['Acts', 'Luke', 'Mark']);
  const at = (h, m, s = 0) => new Date(2026, 11, 31, h, m, s);
  expect(dueNow(list, at(22, 44, 59))).toBe(null);
  expect(dueNow(list, at(22, 45)).book).toBe('Acts');
  expect(dueNow(list, at(22, 45, 1), { [list[0].id]: `${at(1, 1).toDateString()} 22:45` })).toBe(null);
  expect(dueNow(list, at(22, 48))).toBe(null);
});

it('the left side goes back and the rest goes on', () => {
  const tap = (clientX) => ({ clientX, currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 360 }) } });
  expect([10, 110, 180, 350].map((x) => sideTapped(tap(x)))).toEqual([-1, -1, 1, 1]);
});

it('any words that are typed can go up as they are', async () => {
  const typed = box.querySelector('[data-testid="word-passage"]');
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(typed, 'Offering Time');
    typed.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await press('Show');
  expect(up).toEqual([]);
  await press('Show \u201cOffering Time\u201d just as typed');
  expect(up.at(-1)).toMatchObject({ big: true, title: 'Offering Time' });
  await press('KJV');
  expect(up).toHaveLength(1);
});

it('past a section he picked, Next goes on to the verses that follow it, and Back to the ones before', async () => {
  await much('Whole section');
  await go('Genesis', 10);
  await press('A section: first, then last');
  await press(10, group('Verses of Genesis 10'));
  expect(up).toEqual([]); // nothing goes up on the first of the two
  await press(18, group('Verses of Genesis 10'));
  expect(verses()).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18]);
  await press('Next →');
  expect(verses()[0]).toBe(19);
  await press(10, group('Verses of Genesis 10'));
  await press(12, group('Verses of Genesis 10'));
  await press('← Back');
  expect(verses().at(-1)).toBe(9);
});
