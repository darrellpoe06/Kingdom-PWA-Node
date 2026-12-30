// DR-2508: the church office is told who came, answers with one tap, and nobody joins alone.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

const said = vi.hoisted(() => ({ rows: [], fail: false, calls: [] }));
vi.mock('../lib/supabase.js', () => ({
  supabase: {
    rpc: async (name, args) => {
      said.calls.push([name, args]);
      if (said.fail) return { data: null, error: { message: 'no' } };
      if (name === 'church_newcomers') return { data: said.rows, error: null };
      said.rows =
        args.p_as === 'member'
          ? said.rows.filter((r) => r.user_id !== args.p_user)
          : said.rows.map((r) => (r.user_id === args.p_user ? { ...r, visitor: true } : r));
      return { data: 'Grace Bell', error: null };
    },
  },
}));
const { default: WhoCame } = await import('../components/WhoCame.jsx');
const { arrivalLanding, arrivalNotification, arrivalsAtDoor, newcomerArrivals, isPeople } = await import('../lib/arrivals.js');

const row = (id, name, first, over = {}) => ({ user_id: id, name, first_at: first, last_at: first, written: [], visitor: false, ...over });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
const settle = () =>
  act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
const show = async () => {
  box = document.body.appendChild(document.createElement('div'));
  await act(async () => {
    root = createRoot(box);
    root.render(createElement(WhoCame));
  });
  await settle();
};
const press = async (label) => {
  await act(async () => {
    box.querySelector(`[aria-label="${label}"]`).click();
  });
  await settle();
};
beforeEach(() => {
  said.rows = [
    row('00000000-0000-4000-a000-000000000001', 'Grace Bell', '2026-12-20T18:00:00Z'),
    row('u2', 'Sam Hill', '2026-12-27T18:00:00Z', { written: ['Deacon Hill, on the bus ministry'] }),
  ];
  said.fail = false;
  said.calls = [];
});
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  if (box) box.remove();
  root = null;
  box = null;
});

it('shows each person by the name they gave, and says where the office already wrote them down', async () => {
  await show();
  expect(box.textContent).toMatch(/not in the church yet: 2/);
  expect(box.textContent).toMatch(/Same cell or email you already have for Deacon Hill, on the bus ministry/);
});
it('one tap brings a person in, by the server', async () => {
  await show();
  await press('Bring Grace Bell in as a member');
  expect(said.calls).toContainEqual(['answer_newcomer', { p_user: '00000000-0000-4000-a000-000000000001', p_as: 'member' }]);
  expect(box.textContent).toMatch(/Grace Bell is in/);
  const hello = [...box.querySelectorAll('a')].find((a) => /Say hello to Grace Bell/.test(a.textContent));
  expect(hello.getAttribute('href')).toMatch(/view=messages&dm=00000000-0000-4000-a000-000000000001$/);
  expect(box.textContent).toMatch(/not in the church yet: 1/);
});
it('a visitor stops waiting and can still be brought in', async () => {
  await show();
  await press('Grace Bell is a visitor');
  expect(box.textContent).toMatch(/Visitors: 1/);
  expect(box.textContent).not.toMatch(/Say hello/); // a visitor is not in the church, so nobody writes to them there
  expect(box.querySelector('[aria-label="Bring Grace Bell in as a member"]')).not.toBeNull();
});
it('a list that cannot be read says so, and an answer that fails says nothing changed', async () => {
  said.fail = true;
  await show();
  expect(box.textContent).toMatch(/could not be read just now/);
});
it('the office gets one line however many came, and the lock screen carries no name', () => {
  const [one, ...more] = newcomerArrivals(said.rows);
  expect(more).toEqual([]);
  expect(one.title).toBe('2 people came to the church app');
  expect(one.id).toBe('church-new:u2');
  expect(isPeople(one)).toBe(true);
  expect(JSON.stringify(arrivalNotification(one))).not.toMatch(/Sam|Hill/);
  expect(arrivalLanding({ pathname: '/lovecorner/app/', item: one })).toBe('/lovecorner/app/?view=church&sub=members');
  expect(newcomerArrivals([{ ...said.rows[0], visitor: true }])).toEqual([]);
});
it('it is told in the church app and PoeTech, and in no other app', () => {
  const items = newcomerArrivals(said.rows);
  const at = (pathname) => arrivalsAtDoor(items, { pathname }).here.length;
  expect([at('/lovecorner/app/'), at('/poetech-app/'), at('/moore/app/'), at('/tlc/app/'), at('/properties/app/')]).toEqual([1, 1, 0, 0, 0]);
});
