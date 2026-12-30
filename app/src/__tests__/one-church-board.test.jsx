// @vitest-environment jsdom
// One project board for the whole church (DR-2327): two phones, one record.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, expect, it } from 'vitest';
import ChurchProjects from '../components/ChurchProjects.jsx';
import { makeProject, overdueProjects, SEED_PROJECTS } from '../lib/church-projects.js';
import { heldHere } from '../lib/use-church-projects.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const seed = (id, more) => makeProject({ ...SEED_PROJECTS.find((s) => s.id === id), ...more });
let church;
let phones;
// The church's record, with the rules of 0385.
function record() {
  const rows = new Map(SEED_PROJECTS.map((s) => [s.id, { ...s, touched: false }]));
  const ears = new Set();
  const tell = () => ears.forEach((f) => f());
  return {
    rows,
    as: ({ member = true, office = false, down = false } = {}) => ({
      board: async () =>
        down
          ? { error: { message: 'no signal' } }
          : {
              data: {
                instance: 'colg',
                member,
                can_edit: office,
                projects: [...rows.values()].filter((r) => !r.gone).map((r) => (member ? r : { ...r, owner: undefined, notes: undefined })),
              },
            },
      bring: async (i, list) => {
        let brought = 0;
        for (const p of list) if (!rows.get(p.id)?.touched) (rows.set(p.id, { ...p, touched: true }), (brought += 1));
        tell();
        return { data: { brought } };
      },
      add: async (i, p) => (rows.set(p.id, { ...p, touched: true }), tell(), { data: [{}] }),
      change: async (i, id, x) => {
        if (!office) return { data: [] };
        rows.set(id, { ...rows.get(id), ...x, gone: Boolean(x.removed_at), touched: true });
        tell();
        return { data: [{}] };
      },
      hear: (f) => (ears.add(f), () => ears.delete(f)),
    }),
  };
}
const open = async (who, staff = false) => {
  const el = document.body.appendChild(document.createElement('div'));
  const root = createRoot(el);
  phones.push(root);
  const io = church.as(who);
  await act(async () => root.render(<ChurchProjects isChurchStaff={staff} io={io} />));
  await act(async () => {});
  return el;
};
const OFFICE = { office: true };
const cards = (el) => [...el.querySelectorAll('.text-xs.font-semibold.leading-snug')].map((x) => x.textContent);
beforeEach(() => {
  localStorage.clear();
  church = record();
  phones = [];
});
afterEach(() => {
  act(() => phones.forEach((r) => r.unmount()));
  document.body.innerHTML = '';
});

const HIS = [
  ...SEED_PROJECTS.map((s) => (s.id === 'seed-cproj-videowall' ? seed(s.id, { stage: 'done' }) : s)),
  makeProject({ id: 'cproj-9', title: 'Control room', areaId: 'worship-av', stage: 'execute', dueOn: '2026-12-29T00:00:00.000Z' }),
];

it('what only his phone held goes on the one board, and hers reads the same', async () => {
  localStorage.setItem('poetech-church-projects-v1', JSON.stringify(HIS));
  const his = await open(OFFICE, true);
  expect(his.querySelector('[data-testid="church-board-said"]').textContent).toMatch(
    /^2 project changes kept only on this phone are on the church's board now/
  );
  localStorage.clear(); // her phone
  const hers = await open(OFFICE, true);
  const member = await open();
  expect(cards(hers)).toEqual(cards(his));
  expect(cards(member)).toEqual(cards(his));
  expect(cards(member)).toContain('Control room');
});
it('it goes up once, and only what this phone changed', async () => {
  expect(heldHere(HIS).map((p) => p.id)).toEqual(['seed-cproj-videowall', 'cproj-9']);
  expect(heldHere(SEED_PROJECTS)).toEqual([]);
  localStorage.setItem('poetech-church-projects-v1', JSON.stringify(HIS));
  await open(OFFICE, true);
  church.rows.get('seed-cproj-videowall').stage = 'parked';
  const again = await open(OFFICE, true);
  expect(again.querySelector('[data-testid="church-board-said"]')).toBeNull();
  expect(church.rows.get('seed-cproj-videowall').stage).toBe('parked');
});
it('a move on one phone shows on the other without a reload', async () => {
  const his = await open(OFFICE, true);
  const member = await open();
  expect(member.textContent).toMatch(/Plan · 2/);
  const pick = his.querySelector('[aria-label="Stage for Community outreach"]');
  await act(async () => {
    pick.value = 'plan';
    pick.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await act(async () => {});
  expect(member.textContent).toMatch(/Plan · 3/);
});
it('a member reads and does not change; a visitor reads no name or note', async () => {
  const member = await open({}, true);
  expect(member.querySelector('select[aria-label^="Stage for"]')).toBeNull();
  expect(member.textContent).toMatch(/the same for everybody/);
  const visitor = await open({ member: false });
  expect(visitor.textContent).toMatch(/Sign in with your church account/);
  expect(visitor.textContent).not.toMatch(/Outreach ministry|Bishop Gwin/);
});
it('with no signal it never passes the starting list off as the board', async () => {
  const fresh = await open({ down: true });
  expect(fresh.querySelector('[data-testid="church-board-unread"]').textContent).toMatch(/not the same as there being no projects/);
  expect(cards(fresh)).toEqual([]);
  await open(OFFICE, true);
  const kept = await open({ down: true });
  expect(kept.querySelector('[data-testid="church-board-unread"]').textContent).toMatch(/This is how it stood .* may have changed/);
});
it('a due day is that day here, and is overdue only when it has passed', async () => {
  church.rows.set('d', makeProject({ id: 'd', title: 'Dated', stage: 'execute', dueOn: '2026-12-28' }));
  expect((await open()).textContent).toMatch(/due Dec 28/);
  const p = [makeProject({ title: 'x', stage: 'plan', dueOn: '2026-12-28' })];
  expect(overdueProjects(p, new Date(2026, 11, 28, 20).toISOString())).toHaveLength(0);
  expect(overdueProjects(p, new Date(2026, 11, 29, 1).toISOString())).toHaveLength(1);
});
