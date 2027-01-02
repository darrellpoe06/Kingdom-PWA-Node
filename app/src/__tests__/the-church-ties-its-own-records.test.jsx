// DR-2524: a name on the church's own list is a likeness; only the office's yes ties it to the person. Made-up people.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const db = vi.hoisted(() => ({ alike: [], calls: [], refuse: false }));
vi.mock('../lib/supabase.js', () => ({
  onAuthChange: () => () => {},
  supabase: {
    rpc: async (name, args) => {
      db.calls.push([name, args]);
      if (name === 'church_same_names') return { data: db.alike, error: null };
      if (name === 'church_already_here') return { data: [], error: null };
      if (name === 'church_newcomers')
        return {
          data: [{ user_id: 'u1', name: 'Cal Reed', first_at: '2026-12-29T18:00:00Z', last_at: '2026-12-29T18:00:00Z', written: [], visitor: false }],
          error: null,
        };
      if (name === 'church_newcomers_since') return { data: [{ user_id: 'u1', since: '2026-09-11T18:00:00Z' }], error: null };
      if (db.refuse) return { data: null, error: { message: 'no' } };
      db.alike = [];
      return { data: 'choir', error: null };
    },
  },
}));
const { default: SameNames } = await import('../components/SameNames.jsx');
const { default: WhoCame } = await import('../components/WhoCame.jsx');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => new Promise((r) => setTimeout(r, 5)));
};
const press = async () => {
  await act(async () => box.querySelector('[aria-label^="Cal Reed is the same person as"]').click());
  await act(async () => new Promise((r) => setTimeout(r, 5)));
};
beforeEach(() => {
  db.alike = [{ user_id: 'u1', record_id: 'r1', place: 'choir', name: 'Cal Reed', part: 'media' }];
  db.calls = [];
  db.refuse = false;
});
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});

it('asks about somebody in the church, and ties it only on the yes', async () => {
  await show(<SameNames people={{ u1: 'Cal Reed' }} />);
  expect(box.textContent).toMatch(/You also have Cal Reed, on the Choir list \(media\)/);
  expect(db.calls.some(([n]) => n === 'tie_church_record')).toBe(false);
  await press();
  expect(db.calls).toContainEqual(['tie_church_record', { p_user: 'u1', p_record: 'r1' }]);
  expect(box.textContent).toMatch(/The Choir list is tied to Cal Reed/);
});
it('says so when it did not go through, and keeps asking', async () => {
  db.refuse = true;
  await show(<SameNames people={{ u1: 'Cal Reed' }} />);
  await press();
  expect(box.textContent).toMatch(/Nothing changed/);
  expect(box.textContent).toMatch(/Yes, the same person/);
});
it('is not drawn for somebody not in the church yet', async () => {
  await show(<SameNames people={{}} />);
  expect(box.textContent).toBe('');
});
it('the waiting list says when the account was made, and what the church already has', async () => {
  await show(<WhoCame />);
  expect(box.textContent).toMatch(/Has had an account since Sep 11, 2026/);
  expect(box.textContent).toMatch(/You already have Cal Reed, on the Choir list/);
});
