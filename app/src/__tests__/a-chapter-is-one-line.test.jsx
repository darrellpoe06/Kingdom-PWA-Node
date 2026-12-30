// @vitest-environment jsdom
// The list at the right: a chapter is one line, and the number is what is seen (DR-2550).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import ScriptureRail from '../components/ScriptureRail.jsx';
import { refLines } from '../lib/ref-lines.js';
import { withStood } from '../lib/word-stood.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const said = (refs) => refLines(refs).map((l) => l.text);

it('verse after verse is one line', () => {
  expect(said(['Proverbs 24:27', 'Matthew 7:24', 'Matthew 7:25', 'Matthew 7:26', 'Luke 16:12', 'Matthew 5:16'])).toEqual([
    'Proverbs 24:27',
    'Matthew 7:24-26',
    'Luke 16:12',
    'Matthew 5:16',
  ]);
});
it('verses apart share the line, and nothing is said that was not cited', () => {
  expect(said(['1 John 3:16', 'Matthew 7:28', 'Matthew 7:24-25', 'Matthew 7:26', 'Psalm 23', '1 John 3:16', 'Matthew 5:3,5'])).toEqual([
    '1 John 3:16',
    'Matthew 7:24-26, 28',
    'Psalm 23',
    'Matthew 5:3, 5',
  ]);
  expect(said([])).toEqual([]);
});
it('his slide: four lines, the one being taught is lit, and the count matches', async () => {
  const el = document.body.appendChild(document.createElement('div'));
  const root = createRoot(el);
  const own = ['Proverbs 24:27', 'Matthew 7:24', 'Matthew 7:25', 'Matthew 7:26', 'Luke 16:12', 'Matthew 5:16'];
  const slide = { id: 'x', scripturesSoFar: own, scripturesTotal: 8, scripturesAll: [...own, 'Luke 16:13', 'Mark 1:1'], anchorRef: 'Matthew 7:24' };
  await act(async () => root.render(<ScriptureRail slide={slide} />));
  const li = () => [...el.querySelectorAll('li')];
  expect(li().map((x) => x.textContent)).toEqual(['Proverbs 24:27', 'Matthew 7:24-26', 'Luke 16:12', 'Matthew 5:16']);
  expect(li().map((x) => x.style.fontWeight)).toEqual(['400', '700', '400', '400']);
  expect(el.textContent).toContain('Scriptures · 4 of 5');
  await act(async () => root.render(<ScriptureRail slide={withStood(slide, [{ book: 'Matthew', chapter: 7, from: 27, to: 27 }])} />));
  expect(li()[1].textContent).toBe('Matthew 7:24-27');
  expect(el.textContent).toContain('Scriptures · 4 of 5');
  await act(async () => root.unmount());
});
