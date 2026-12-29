// DR-2517: a roommate keeps their own cell and email; the people who run the home read the latest and the first.
import { afterEach, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

vi.mock('../lib/supabase.js', () => ({ default: {}, supabase: {}, readPersistedSession: () => null }));
const { default: HowToReachMe } = await import('../modules/properties/HowToReachMe.jsx');
const { default: WhoElseLivesHere } = await import('../modules/properties/WhoElseLivesHere.jsx');
const { loadMyWays, loadWhoElse, tellThemHowToReachMe } = await import('../modules/properties/household-cloud.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
  });
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  await act(async () => {
    root = createRoot(box);
    root.render(el);
  });
  await settle();
};
const q = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = async (id) => {
  await act(async () => q(id).click());
  await settle();
};
const type = async (id, value) => {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(q(id), value);
    q(id).dispatchEvent(new Event('input', { bubbles: true }));
  });
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  if (box) box.remove();
  root = null;
  box = null;
});
const io = (told, over = {}) => ({
  loadMyWays: async () => told,
  tellThemHowToReachMe: vi.fn(async () => ({ ok: true })),
  whatWeHave: async () => ({ name: 'Lena', cell: '(217) 555-0144', email: 'lena@practice.test' }),
  ...over,
});

it('starts with what they signed up with, and reads it back once before it saves', async () => {
  const cloud = io([]);
  await show(createElement(HowToReachMe, { tenancyId: 't', io: cloud }));
  await press('change-how-to-reach-me');
  expect(q('my-cell').value).toBe('(217) 555-0144');
  await press('save-how-to-reach-me');
  expect(cloud.tellThemHowToReachMe).not.toHaveBeenCalled();
  expect(box.textContent).toMatch(/Is this right\? \(217\) 555-0144 · lena@practice.test/);
  await press('save-how-to-reach-me');
  expect(cloud.tellThemHowToReachMe).toHaveBeenCalledWith('t', '2175550144', 'lena@practice.test');
});
it('a short number cannot be saved, and a cell we have cannot be emptied', async () => {
  await show(createElement(HowToReachMe, { tenancyId: 't', io: io([{ phone: '2175550144', email: '', at: '2026-12-29T12:00:00Z' }]) }));
  await press('change-how-to-reach-me');
  await type('my-cell', '217');
  expect(q('save-how-to-reach-me').disabled).toBe(true);
  await type('my-cell', '');
  expect(q('save-how-to-reach-me').disabled).toBe(true);
});
it('a save that fails keeps what was typed', async () => {
  await show(createElement(HowToReachMe, { tenancyId: 't', io: io([], { tellThemHowToReachMe: async () => ({ ok: false }) }) }));
  await press('change-how-to-reach-me');
  await press('save-how-to-reach-me');
  await press('save-how-to-reach-me');
  expect(q('my-cell').value).toBe('(217) 555-0144');
  expect(box.textContent).toMatch(/did not save/);
});
it('the people who run the home read the latest, and the first', async () => {
  const load = async () => [
    {
      user_id: 'u',
      name: 'Lena Rowe',
      relationship: 'Sister',
      told: [
        { phone: '2175550102', email: '', at: '2026-12-29T12:00:00Z' },
        { phone: '2175550101', email: '', at: '2026-12-01T12:00:00Z' },
      ],
    },
  ];
  await show(createElement(WhoElseLivesHere, { tenancyId: 't', load }));
  expect(q('who-else').textContent).toMatch(/Lena Rowe, sister.*\(217\) 555-0102.*First: \(217\) 555-0101/s);
});
it('a read that fails is never an empty list', async () => {
  const broken = {
    rpc: async () => ({ data: null, error: {} }),
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u' } } } }) },
    from: () => {
      throw new Error('no');
    },
  };
  expect(await loadWhoElse('t', broken)).toBeNull();
  expect(await loadMyWays('t', broken)).toBeNull();
  expect(await tellThemHowToReachMe('t', '', '', broken)).toEqual({ ok: false });
});

it('everything one person sent is one list, newest first, and a kind that cannot be read is named', async () => {
  const { loadEverythingISent } = await import('../modules/properties/everything-i-sent.js');
  const { default: EverythingISent } = await import('../modules/properties/EverythingISent.jsx');
  const data = {
    tenant_messages: [{ id: 1, body: 'The sink drips', sent_at: '2026-12-01T12:00:00Z' }],
    tenant_maintenance_requests: [{ id: 2, title: 'Sink', status: 'in_progress', created_at: '2026-12-03T12:00:00Z' }],
    property_photos: [{ id: 3, caption: 'The leak', uploaded_at: '2026-12-02T12:00:00Z' }],
  };
  const asked = [];
  const client = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) },
    from: (t) => {
      const c = {
        select: () => c,
        eq: (k, v) => (asked.push([t, k, v]), c),
        order: () => c,
        limit: async () => (data[t] ? { data: data[t], error: null } : { data: null, error: {} }),
      };
      return c;
    },
  };
  const got = await loadEverythingISent('home', client);
  expect(got.rows.map((r) => `${r.kind}: ${r.words}`)).toEqual(['Repair: Sink, now: in progress', 'Picture: The leak', 'Message: The sink drips']);
  expect(got.missed).toEqual(['Paper']);
  expect(asked.filter(([, , v]) => v === 'me')).toHaveLength(4); // every kind is asked for by the person's own account
  await show(createElement(EverythingISent, { tenancyId: 'home', load: async () => got }));
  await act(async () => {
    q('everything-i-sent').open = true;
    q('everything-i-sent').dispatchEvent(new Event('toggle'));
  });
  await settle();
  expect(box.textContent).toMatch(/Not everything could be read just now: paper/);
  expect(box.textContent).toMatch(/The leak/);
});

it('reads back their own rows and nobody else is asked for', async () => {
  const asked = [];
  const c = { select: () => c, eq: (k, v) => (asked.push([k, v]), c), order: async () => ({ data: [{ phone: '1' }], error: null }) };
  const db = { auth: { getSession: async () => ({ data: { session: { user: { id: 'me' } } } }) }, from: () => c };
  // The app calls it with no client of its own, so the shared one is what must answer.
  const lib = await import('../lib/supabase.js');
  Object.assign(lib.supabase, db);
  expect(await loadMyWays('home')).toEqual([{ phone: '1' }]);
  expect(asked).toEqual([
    ['tenancy_id', 'home'],
    ['user_id', 'me'],
  ]);
});
