// @vitest-environment jsdom
// DR-2660. Darrell 2027-01-01, 3:29 PM: "is there a way to make the words bigger and keep the bubbles the same? And the top words ... don't
// need to get that much bigger. Just the words that are the smallest on the screen."
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import Presenter from '../components/Presenter.jsx';
import { SMALL_STEPS, stepSmall } from '../lib/slide-size.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const DECK = { id: 't', title: 'T', scenes: [{ id: 'a', audience: { title: 'The title', lead: 'The line', points: ['A point'] }, notes: [] }] };
let box;
let root;
beforeEach(() => {
  window.localStorage.clear();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  act(() => root.render(createElement(Presenter, { presentable: DECK, startOnScreen: true, onClose: () => {} })));
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const press = (name) => act(() => [...box.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === name).click());
const at = () => box.querySelector('[data-testid="audience-slide"]').style.getPropertyValue('--small');

it('the small words grow by themselves, and it is kept for the next time', () => {
  expect(at()).toBe('1');
  press('Bigger small words: the points and the verses');
  press('Bigger small words: the points and the verses');
  expect(at()).toBe('1.5');
  expect(box.textContent).toContain('Small words 150%');
  expect(box.textContent).toContain('100%'); // the other dial has not moved
  expect(window.localStorage.getItem('poe-slide-small-words')).toBe('1.5');
  expect(stepSmall(SMALL_STEPS.at(-1), 1)).toBe(SMALL_STEPS.at(-1));
  expect(stepSmall(SMALL_STEPS[0], -1)).toBe(SMALL_STEPS[0]);
});
it('only the points and the verses ride it: never the title, the line under it, or the space', () => {
  const s = readFileSync('src/components/AudienceSlide.jsx', 'utf8');
  const rides = (what) => new RegExp(`const ${what} = \\(clampExpr\\) => \`([^\`]+)\``).exec(s)[1];
  expect(rides('SMALL_FS')).toContain('var(--small, 1)');
  expect(rides('SLIDE_FS')).not.toContain('--small');
  expect(rides('ROOM')).not.toContain('--small');
  expect(rides('ROOM')).toContain('min(1, var(--slide-scale, 1))'); // the space never grows with either dial
  expect(s).toMatch(/<h1 style=\{\{ fontSize: SLIDE_FS/);
  expect(s).toMatch(/SMALL_FS\([^)]+\)'\), lineHeight: 1\.18 \}\}>\{pt\}/);
});
