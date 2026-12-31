// Every ministry has its jobs, what each is responsible for, and its own guidelines (DR-2458).
// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const db = vi.hoisted(() => ({ role: 'member', lead: false, rows: [], guide: '', did: [], people: [], refuse: false }));
vi.mock('../lib/ministry-roster.js', async (real) => ({
  ...(await real()),
  myChurchRole: async () => db.role,
  iLead: async () => db.lead,
  listMinistryMembers: async () => ({ ok: true, rows: db.rows }),
  addMinistryMember: async (m, x) => (db.did.push(['add', m, x]), { saved: true }),
  changeMinistryMember: async (id, x) => (db.did.push(['change', id, x]), true),
  loadGuidelines: async () => db.guide,
  saveGuidelines: async (m, w) => (db.did.push(['guide', m, w]), true),
  peopleOfTheChurch: async () => db.people,
  putInOrder: async (m, ids) => (db.did.push(['order', m, ids]), !db.refuse),
}));
const { MinistryRoster } = await import('../components/MinistryRoster.jsx');
const { MinistryLeaders } = await import('../components/MinistryLeads.jsx');
const { MINISTRY_JOBS, inOrder, jobWords } = await import('../lib/ministry-roster.js');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root;
let box;
const draw = async (el) => {
  box = document.createElement('div');
  document.body.replaceChildren(box);
  root = createRoot(box);
  await act(async () => root.render(el));
  await act(async () => {});
};
const put = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const tap = (t) => act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith(t)).click());
const team = () => <MinistryRoster ministry="ushers" ministryName="Ushers" />;
const row = (id, name, job, more) => ({ id, displayName: name, job, teamRole: 'member', duties: '', linked: true, userId: id, ...more });
beforeEach(() =>
  Object.assign(db, {
    role: 'member',
    lead: false,
    rows: [row('u1', 'Elder Sam Hill', 'leader'), row('u2', 'Lee Park', 'member')],
    guide: '',
    did: [],
    people: [],
    refuse: false,
  })
);
afterEach(() => act(() => root.unmount()));

describe('a team', () => {
  it('each person has a job, and what it is responsible for', async () => {
    db.rows[1].duties = 'Opens the side doors';
    await draw(team());
    expect(box.textContent).toContain('Elder Sam HillLeader');
    expect(box.textContent).toContain(jobWords('leader')[2]);
    expect(box.textContent).toContain('Opens the side doors');
    expect(box.querySelectorAll('select, input, button')).toHaveLength(0);
  });
  it('its leader keeps the team and the guidelines, and names no leader', async () => {
    db.lead = true;
    await draw(team());
    expect(box.querySelectorAll('select')).toHaveLength(0);
    expect([...box.querySelectorAll('button')].filter((b) => b.textContent.trim() === 'Remove')).toHaveLength(1);
    await tap('Write it');
    await put(box.querySelector('textarea'), 'Be here by 9.');
    await tap('Save');
    expect(db.did).toEqual([['guide', 'ushers', 'Be here by 9.']]);
    expect(box.textContent).toContain('Be here by 9.');
  });
  it('the office names a leader from the church’s own people, with the sign-in already known', async () => {
    db.role = 'owner';
    db.people = [{ userId: 'u7', name: 'Deacon Ann Zeal' }];
    await draw(team());
    const form = box.querySelector('form');
    const [who, job] = form.querySelectorAll('select');
    await put(who, 'u7');
    await put(job, 'leader');
    await act(async () => form.requestSubmit());
    expect(db.did[0]).toEqual(['add', 'ushers', { displayName: 'Deacon Ann Zeal', teamRole: '', userId: 'u7', job: 'leader' }]);
  });
  it('guidelines nobody wrote are not shown to people who cannot write them', async () => {
    await draw(team());
    expect(box.querySelector('[data-guidelines]')).toBeNull();
  });
});

it('a ministry shows who leads it by name, job and face', async () => {
  await draw(<MinistryLeaders leaders={[{ name: 'Elder Sam Hill', job: 'leader', duties: null, picture: 'data:image/jpeg;base64,AAAA' }]} />);
  expect(box.textContent).toBe(`Elder Sam Hill · Leader${MINISTRY_JOBS[0][2]}`);
  expect(box.querySelector('img')).toBeTruthy();
});

it('two who lead are each just Leader, with no number, and nobody is an assistant', async () => {
  const two = [row('u1', 'Elder Sam Hill', 'leader'), row('u2', 'Lee Park', 'leader'), row('u3', 'Jo Reed', 'member')];
  db.rows = two;
  db.role = 'owner';
  await draw(team());
  expect(box.textContent).toContain('Elder Sam HillLeader');
  expect(box.textContent).toContain('Lee ParkLeader');
  expect(box.textContent).not.toContain(MINISTRY_JOBS[0][2]);
  expect(box.textContent).toContain(jobWords('member', 2)[2]);
  await draw(<MinistryLeaders leaders={two.slice(0, 2).map((r) => ({ name: r.displayName, job: r.job }))} />);
  expect(box.textContent).toContain('Elder Sam Hill · Leader');
  expect(box.textContent).toContain('Lee Park · Leader');
  expect(box.textContent).not.toMatch(/Assistant|Leader \d/);
});
describe('the order', () => {
  const names = () => [...box.querySelectorAll('[data-testid="slide-to-order"] li')].map((li) => li.querySelector('span').textContent);
  const three = () => [row('u1', 'Ann', 'leader'), row('u2', 'Bo', 'leader'), row('u3', 'Cy', 'member')];
  it('is whatever the office or the leader makes it, and is saved whole', async () => {
    Object.assign(db, { rows: three(), lead: true });
    await draw(team());
    expect(names()).toEqual(['Ann · Leader', 'Bo · Leader', 'Cy']);
    await act(async () => box.querySelector('[aria-label="Move Cy up"]').click());
    expect(db.did).toEqual([['order', 'ushers', ['u1', 'u3', 'u2']]]);
    expect(box.querySelector('[role=status]').textContent).toContain('Saved');
  });
  it('goes back, and says so, when it did not save', async () => {
    Object.assign(db, { rows: three(), role: 'owner', refuse: true });
    await draw(team());
    await act(async () => box.querySelector('[aria-label="Move Ann down"]').click());
    expect(names()).toEqual(['Ann · Leader', 'Bo · Leader', 'Cy']);
    expect(box.querySelector('[role=status]').textContent).toContain('did not save');
  });
  it('is not offered to someone who only serves', async () => {
    db.rows = three();
    await draw(team());
    expect(box.querySelector('[data-testid="slide-to-order"]')).toBeNull();
  });
  it('puts whoever has no place yet after those who do, leaders first, then by name', () => {
    const r = (displayName, job, place) => ({ displayName, job, place });
    const got = inOrder([r('Zed', 'member'), r('Ann', 'assistant'), r('Bo', 'leader'), r('Cy', 'member', 2), r('Di', 'leader', 1)]);
    expect(got.map((x) => x.displayName)).toEqual(['Di', 'Cy', 'Bo', 'Ann', 'Zed']);
  });
});
it('adding somebody says it was saved, and the page above hears of it without a refresh', async () => {
  db.role = 'owner';
  let heard = 0;
  await draw(React.cloneElement(team(), { onChanged: () => (heard += 1) }));
  await put(box.querySelector('[aria-label^="Name of the person"]'), 'Pat Example');
  await act(async () => box.querySelector('form').requestSubmit());
  expect(box.querySelector('[role=status]').textContent).toContain('Saved. Pat Example is on');
  expect(heard).toBe(1);
});
