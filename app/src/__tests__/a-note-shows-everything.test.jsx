// @vitest-environment jsdom
// A waiting note is shown with everything that came with it: pictures, every word, who, when, where, on what (DR-2672).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AriGaps from '../components/AriGaps.jsx';
import { noteFacts } from '../components/NoteInFull.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PIC = 'data:image/jpeg;base64,AAAA';
const long = `${'We could not see it. '.repeat(40)}THE END`;
const NOTES = [
  {
    id: 'n1',
    kind: 'note',
    at: '2026-06-10T19:14:00Z',
    who: 'Dee Cole',
    where: 'overview',
    status: 'new',
    mine: true,
    words: `Working: Looks good. | Not working: ${long} | Missing: Our own data | [bug, idea]`,
    app: 'The Family',
    device: 'Android',
    version: 'v28',
    feeling: 'bug',
    private: true,
    pictures: 2,
    talk: 1,
    came_of_it: 'We looked at it',
    answers: { id: 'n0', at: '2026-06-01T19:14:00Z', words: 'The first thing they said', pictures: 1 },
  },
  { id: 'n2', kind: 'note', at: '2026-06-11T19:14:00Z', who: 'Al', status: 'new', mine: true, words: 'A calendar please', pictures: 0 },
  { id: 'n3', kind: 'note', at: '2026-06-11T19:14:00Z', who: 'Bo', status: 'new', mine: true, words: 'From a house that has not said about pictures yet' },
];
let el, root, io;
beforeEach(async () => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  const ok = vi.fn(async () => ({ ok: true }));
  io = {
    items: async () => ({ ok: true, data: NOTES }),
    say: ok,
    note: ok,
    look: ok,
    shots: vi.fn(async (id) => ({ screenshots: id === 'n1' ? [PIC, PIC] : [PIC] })),
  };
  const gap = { key: 'feedback-not-read', says: 'Notes', waiting: 3, oldest: '2026-06-10T00:00:00Z', last_seen: '2026-12-24T00:00:00Z', settled_at: null };
  await act(async () => root.render(<AriGaps load={async () => ({ ok: true, gaps: [gap] })} io={io} />));
  await act(async () => [...el.querySelectorAll('button')].find((b) => b.textContent.includes('See why')).click());
  await act(async () => {});
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});
const item = (n) => el.querySelectorAll('[data-testid=ari-item]')[n];

it('the pictures are beside the words without a tap, and open full size', async () => {
  const shots = item(0).querySelectorAll('[data-testid=feedback-shot]');
  expect(shots).toHaveLength(3); // two of its own, and the one on the note it answers
  await act(async () => shots[0].click());
  expect(document.querySelector('[data-testid=feedback-shot-open] img').src).toBe(PIC);
});
it('every word, who, when, and what it came with', async () => {
  await vi.waitFor(() => expect(item(0).textContent).toContain('Big Picture'), 20000);
  const t = item(0).textContent;
  for (const w of [
    'Dee Cole',
    'Jun 10, 2026',
    'THE END',
    'Missing: Our own data',
    'Working: Looks good.',
    'The Family',
    'Android',
    'v28',
    'Something is broken',
    'bug, idea',
    'The first thing they said',
    'We looked at it',
    'Private',
  ])
    expect(t).toContain(w);
  expect(t).not.toContain('Read all of it');
});
it('says no picture came only when that is known', () => {
  expect(item(1).textContent).toContain('No picture came with this one.');
  expect(item(1).textContent).toContain('A calendar please');
  expect(item(2).textContent).not.toContain('No picture');
});
it('leaves out what is not known', () => {
  expect(noteFacts({ words: 'x' })).toEqual([]);
});
