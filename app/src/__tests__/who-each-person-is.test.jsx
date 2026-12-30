// @vitest-environment jsdom
// =============================================================================
// Who goes first says who each person is (DR-2386)
// =============================================================================
// Darrell 2026-12-25, over a list of phone numbers and counts: "Context and evidence?!!!!
// This didn't tell me any details??????!!!!! I still don't really know anything...."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import AriGaps, { cameOf, wouldDo } from '../components/AriGaps.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
let io;
const P = {
  id: 'p1',
  name: 'Nia Cole',
  named: true,
  signs_in: ['2175550199', 'nia@example.com'],
  ties: ['Tenant, 12 Oak St Unit 2'],
  sent: 12,
  since: '2026-06-01T12:00:00Z',
  latest: '2026-12-20T12:00:00Z',
  waiting: 3,
  would_go: 2,
  building: 1,
  done: 7,
  read: 1,
  declined: 0,
  places: ['Home', 'Learn'],
  first: false,
  always: false,
};
const X = {
  ...P,
  id: 'p2',
  name: '2175550123',
  named: false,
  signs_in: ['2175550123'],
  ties: [],
  sent: 1,
  waiting: 0,
  would_go: 0,
  building: 0,
  done: 1,
  read: 0,
  places: [],
};
const NOTE = {
  id: 'n1',
  kind: 'note',
  at: '2026-12-20T12:00:00Z',
  where: 'Learn, Family',
  status: 'fixed',
  words: 'Can we have a like button?',
  came_of_it: 'Every lesson has one now.',
  mine: true,
  pictures: 1,
  tags: [],
};
const press = async (t, from = el) => {
  await act(async () => [...from.querySelectorAll('button')].find((b) => b.textContent.includes(t)).click());
  await act(async () => {});
};
beforeEach(async () => {
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
  io = {
    who: vi.fn(async () => ({ ok: true, data: [P, X] })),
    notes: vi.fn(async () => ({ ok: true, data: [NOTE] })),
    first: vi.fn(async () => ({ ok: true })),
    name: vi.fn(async () => ({ ok: true })),
    look: vi.fn(async () => ({ ok: true })),
  };
  const load = async () => ({
    ok: true,
    gaps: [
      {
        key: 'from-everyone-else',
        says: 'From everyone else',
        waiting: 1,
        oldest: '2026-12-01T00:00:00Z',
        last_seen: '2026-12-24T00:00:00Z',
        settled_at: null,
      },
    ],
  });
  await act(async () => root.render(<AriGaps load={load} io={io} />));
  const d = el.querySelector('[data-testid=who-goes-first]');
  await act(async () => {
    d.open = true;
    d.dispatchEvent(new Event('toggle'));
  });
  await act(async () => {});
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
});
const card = (n) => el.querySelectorAll('[data-testid=who-person]')[n];

it('a name, how you know them, how they sign in, when, about what, and what came of it', () => {
  const t = card(0).textContent;
  for (const w of [
    'Nia Cole',
    'Tenant, 12 Oak St Unit 2',
    '(217) 555-0199 and nia@example.com',
    '12 notes, Jun 1 to Dec 20',
    'Mostly about Home, Learn',
    '3 not answered yet, 1 on the build list, 7 done, 1 read',
    'Put them first, and 2 notes waiting now go to the build list today',
  ])
    expect(t).toContain(w);
});
it('their notes open in their own words, each with what came of it', async () => {
  await press('Read what they wrote', card(0));
  expect(io.notes).toHaveBeenCalledWith('p1', 0);
  for (const w of ['Can we have a like button?', 'What came of it: Done.', 'Every lesson has one now.', 'They sent 1 picture', 'Show older ones (11 more)'])
    expect(card(0).textContent).toContain(w);
  await press('Show older ones', card(0));
  expect(io.notes).toHaveBeenLastCalledWith('p1', 1);
});
it('a person with no name is shown as a phone number a person can read, and can be named here', async () => {
  expect(card(1).textContent).toContain('(217) 555-0123');
  expect(card(1).textContent).toContain('We have no name for this person');
  const box = card(1).querySelector('input');
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, 'Sam Hill');
    box.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await act(async () =>
    card(1)
      .querySelector('form')
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  );
  expect(io.name).toHaveBeenCalledWith('p2', 'Sam Hill');
  expect(io.who).toHaveBeenCalledTimes(2);
});
it('says what the button would do to this person’s notes, for each kind of person', () => {
  expect(wouldDo({ always: true })).toMatch(/An owner of the family/);
  expect(wouldDo({ first: true })).toMatch(/Take them off/);
  expect(wouldDo({ would_go: 0 })).toMatch(/Nothing of theirs is waiting/);
  expect(wouldDo({ would_go: 1 })).toContain('1 note waiting now goes');
  expect(cameOf({ waiting: 0, building: 0, done: 2, read: 0, declined: 1 })).toBe('2 done, 1 said no');
});
