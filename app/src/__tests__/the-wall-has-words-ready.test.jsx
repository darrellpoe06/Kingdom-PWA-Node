// @vitest-environment jsdom
// Darrell, 2026-12-30: "Do I have to type everything, or should it already have pre-filled in things that I can just easily use?" (DR-2538)
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { Countdowns, Words } from '../components/wall/WallChoices.jsx';
import WallStage from '../components/wall/WallStage.jsx';
import { READY_WORDS, boxTime, readyCountdowns } from '../lib/wall-ready.js';
import { resolveChurch } from '../lib/resolve-church.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
let picks;
const show = (C, props = {}) => {
  picks = [];
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(createElement(C, { onPick: (s) => picks.push(s), pieces: [], ...props })));
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  box?.remove();
});
const press = (t) => act(() => [...box.querySelectorAll('button')].find((b) => b.textContent.startsWith(t)).click());
const boxes = () => [...box.querySelectorAll('input:not([type=range]), textarea')].map((i) => i.value);

describe('a countdown', () => {
  it('opens with every box filled, and nothing typed goes up with its words', () => {
    show(Countdowns);
    expect(boxes().every((v) => v.length > 3)).toBe(true);
    press('Use this countdown');
    expect(picks[0].title.length).toBeGreaterThan(3);
    expect(picks[0].done.length).toBeGreaterThan(3);
    act(() => root.render(createElement(WallStage, { scene: picks[0] })));
    expect(box.textContent).toContain(picks[0].title);
  });
  it('one tap on each ready one puts it in Next, still to come', () => {
    show(Countdowns);
    for (const r of readyCountdowns(resolveChurch(null).services)) {
      press(r.name);
      expect(picks.at(-1)).toMatchObject({ kind: 'countdown', title: r.title, done: r.done });
      expect(new Date(picks.at(-1).until).getTime()).toBeGreaterThan(Date.now());
      expect(boxes()[0]).toBe(r.title);
    }
  });
  it('the New Year leads as it comes near, to midnight on the first', () => {
    const near = readyCountdowns([], new Date(2026, 11, 30, 0, 46));
    expect(near[0]).toMatchObject({ key: 'year', title: 'Happy New Year in', done: 'Happy New Year!', until: '2027-01-01T00:00' });
    expect(readyCountdowns([], new Date(2026, 5, 1))[0].key).not.toBe('year');
  });
  it('knows when the next service begins', () => {
    const now = new Date();
    const one = readyCountdowns(resolveChurch(null).services, now).find((r) => r.key === 'service');
    expect(one.name).toMatch(/\d{1,2}:\d\d [AP]M/);
    expect(new Date(one.until) - now).toBeLessThan(7 * 86400000);
    expect(one.until).toMatch(/T\d\d:[0-5]\d$/);
    expect(boxTime(new Date(2027, 0, 1))).toBe('2027-01-01T00:00');
  });
});

it('every ready word goes in with one tap and can still be changed', () => {
  show(Words);
  for (const [title, body] of READY_WORDS) {
    press(title);
    expect(picks.at(-1)).toMatchObject({ kind: 'words', title, body });
    expect(boxes()).toEqual([title, body]);
  }
});
