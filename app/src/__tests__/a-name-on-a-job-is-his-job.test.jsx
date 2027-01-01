// A job given to as many as we want, with a word and a day, in one move; and the worker's answer (DR-2656). Made-up people.
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import WorkOrderTriage from '../components/WorkOrderTriage.jsx';
import MyDay from '../modules/properties/MyDay.jsx';
import MyWorkOrders from '../modules/properties/MyWorkOrders.jsx';
import JobPeople, { RentDay } from '../modules/properties/JobPeople.jsx';
import { WORKER_TABS } from '../modules/properties/model.js';
import { KINDS, onlyHomes } from '../lib/live-calendar.js';
import { RINGS, messageWords } from '../../functions/api/rental-alert.js';
import { giveWork, givenWords, peopleNamedIn, wordLine } from '../lib/work-given.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, box;
afterEach(async () => {
  await act(async () => root?.unmount());
  box?.remove();
});
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
};
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const all = (id) => [...box.querySelectorAll(`[data-testid="${id}"]`)];
const press = async (el) => {
  await act(async () => el.click());
  await act(async () => {});
};
const put = async (el, v) => {
  const proto = { TEXTAREA: HTMLTextAreaElement, SELECT: HTMLSelectElement }[el.tagName] || HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
};
const CREW = [
  { id: 'a', name: 'Ann Fixture' },
  { id: 'b', name: 'Bo Fixture' },
  { id: 'c', name: 'Cy Fixture' },
];
const request = { id: 'r1', status: 'submitted', title: 'broken tile', created_at: '2026-12-31T00:00:00Z' };
const cloud = async () => ({ ok: true, requests: [request], docs: [], events: [], notes: [], unreadable: [] });
const ops = (rows = []) => ({
  load: vi.fn(async () => ({ ok: true, rows })),
  give: vi.fn(async (g) => ({ ok: true, rows: g.people.map((p) => ({ name: p.name, user_id: p.name.startsWith('Cy') ? null : 'u' })) })),
  off: vi.fn(async () => ({ ok: true })),
  agree: vi.fn(async () => ({ ok: true })),
});
const triage = (workOps, more = {}) => (
  <WorkOrderTriage load={cloud} contractors={CREW} workOps={workOps} reachOp={null} photoOps={null} useTasks={() => []} {...more} />
);

describe('giving a job', () => {
  it('two people, a word and a day go in one press', async () => {
    const workOps = ops();
    await show(triage(workOps));
    await press(at('work-order').querySelector('button'));
    await press(all('give-person')[0]);
    await press(all('give-person')[1]);
    await put(box.querySelector('textarea'), 'Key is in the box');
    await put(box.querySelector('input[type="date"]'), '2027-01-08');
    await press(at('work-order-assign'));
    expect(workOps.give).toHaveBeenCalledTimes(1);
    expect(workOps.give.mock.calls[0][0]).toMatchObject({
      kind: 'request',
      ref: 'r1',
      word: 'Key is in the box',
      by: '2027-01-08',
      people: [{ name: 'Ann Fixture' }, { name: 'Bo Fixture' }],
    });
    expect(at('work-order-last').textContent).toMatch(/Given to Ann Fixture and Bo Fixture\. It is on their list now/);
  });
  it('a word and a day are never asked for before it can go', async () => {
    const workOps = ops();
    await show(triage(workOps));
    await press(at('work-order').querySelector('button'));
    await press(all('give-person')[2]);
    expect(at('work-order-assign').disabled).toBe(false);
    await press(at('work-order-assign'));
    expect(workOps.give.mock.calls[0][0]).toMatchObject({ word: '', by: '' });
    expect(at('work-order-last').textContent).toMatch(/Cy Fixture has no sign-in here yet, so text them/);
  });
  it('who is on it can be told something without being given it again, and a later day is answered in one press', async () => {
    const row = {
      id: 'g1',
      kind: 'request',
      ref: 'r1',
      name: 'Ann Fixture',
      user_id: 'u',
      wanted_by: '2027-01-08',
      expected_on: '2027-01-15',
      said: 'Waiting on tile',
    };
    const workOps = ops([row]);
    await show(triage(workOps));
    await press(at('work-order').querySelector('button'));
    expect(at('on-the-job').textContent).toMatch(/Needs more time: Fri, Jan 15\. You asked for Fri, Jan 8.*Waiting on tile/);
    await press(at('agree-day'));
    expect(workOps.agree).toHaveBeenCalledWith('g1');
    expect(all('give-person').map((b) => b.textContent)).toEqual(['Bo Fixture', 'Cy Fixture']);
    await put(box.querySelector('textarea'), 'Call first');
    await press(at('work-order-tell'));
    expect(workOps.give.mock.calls[0][0]).toMatchObject({ word: 'Call first', people: [{ name: 'Ann Fixture' }] });
  });
  it('a job of our own boards keeps every name, and says so when nobody could be told', async () => {
    const patch = vi.fn();
    const task = {
      slug: 't1',
      id: 't1',
      boardSlug: 'airbnb-ready:d2',
      title: 'walls',
      status: 'not-started',
      owner: 'Ann Fixture',
      links: {},
      createdAt: '2026-09-12T00:00:00Z',
    };
    const workOps = { ...ops(), give: vi.fn(async () => ({ ok: false, reason: 'no answer' })) };
    await show(triage(workOps, { load: async () => ({ ok: true, requests: [] }), useTasks: () => [task], taskOps: { patch } }));
    await press(at('work-order').querySelector('button'));
    await press(all('give-person')[0]);
    await press(at('work-order-assign'));
    expect(patch).toHaveBeenCalledWith(task, { owner: 'Ann Fixture, Bo Fixture' });
    expect(at('work-order-last').textContent).toMatch(/nobody was told/);
  });
  it('somebody who is not on the list yet can be typed in, with a cell or without', async () => {
    const workOps = ops();
    await show(triage(workOps));
    await press(at('work-order').querySelector('button'));
    await put(box.querySelector('input[aria-label="Assign to which worker"]'), 'New Person');
    await put(box.querySelector('input[type="tel"]'), '2175550100');
    await press(all('give-person')[0]);
    await press(at('work-order-assign'));
    expect(workOps.give.mock.calls[0][0].people).toEqual([CREW[0], { name: 'New Person', phone: '2175550100' }]);
  });
  it('a name in the words is enough on a new one, and two people of one first name are never guessed between', () => {
    expect(peopleNamedIn('Ann has agreed to fix this', CREW).map((p) => p.id)).toEqual(['a']);
    expect(peopleNamedIn('Annual check', CREW)).toEqual([]);
    expect(peopleNamedIn('ask Ann', [...CREW, { id: 'z', name: 'Ann Other' }])).toEqual([]);
    expect(peopleNamedIn('Bo Fixture and Cy', CREW).map((p) => p.id)).toEqual(['b', 'c']);
  });
  it('the phones ring for each one given, and a refusal rings nobody', async () => {
    const ring = vi.fn();
    await giveWork({ kind: 'request', ref: 'r1', people: CREW }, { rpc: async () => ({ data: [{ id: 'g1' }, { id: 'g2' }] }) }, ring);
    expect(ring).toHaveBeenCalledWith(['g1', 'g2']);
    const bad = await giveWork({ kind: 'request', ref: 'r1', people: CREW }, { rpc: async () => ({ error: { message: 'not yours' } }) }, ring);
    expect(bad).toEqual({ ok: false, reason: 'not yours' });
    expect(ring).toHaveBeenCalledTimes(1);
    expect(RINGS.work).toBe('work_to_ring');
    for (const side of ['jobnew', 'jobword', 'jobanswer']) expect(messageWords({ side }).url).toMatch(/^\/properties\/app\/\?p=/);
  });
  it('plain words', () => {
    expect(givenWords([], ['Ann'])).toBe('Given to Ann.');
    expect(wordLine(['Ann', 'Bo'], ' Bring a ladder ', '2027-01-08')).toBe('To Ann and Bo: Bring a ladder We would like it done by Fri, Jan 8.');
  });
  it('the home’s own Work tab gives it the same way, and the rent day is set in one tap', async () => {
    const io = ops();
    await show(<JobPeople request={request} workers={CREW} io={io} />);
    await press(all('give-person')[0]);
    await press(at('work-order-assign'));
    expect(io.give.mock.calls[0][0]).toMatchObject({ kind: 'request', ref: 'r1' });
    await act(async () => root.unmount());
    const save = vi.fn(async () => ({ ok: true }));
    await show(<RentDay tenancy={{ id: 't1' }} save={save} />);
    await put(box.querySelector('select'), '8');
    expect(save).toHaveBeenCalledWith('t1', 8);
    expect(box.textContent).toMatch(/It is on the calendar every month/);
  });
});

describe('the worker', () => {
  const work = { id: 'g1', job: 'j1', wanted_by: '2027-01-08', with: ['Bo Fixture'] };
  it('says yes to our day in one press', async () => {
    const answer = vi.fn(async () => ({ ok: true }));
    await show(<MyDay work={work} answer={answer} />);
    expect(box.textContent).toMatch(/On this with you: Bo Fixture.*done by Fri, Jan 8.*If you need more time, please tell us before you start/);
    await press(at('i-can'));
    expect(answer).toHaveBeenCalledWith('g1', { word: '', on: '2027-01-08' });
  });
  it('or asks for more time, and why if he wants to say', async () => {
    const answer = vi.fn(async () => ({ ok: true }));
    await show(<MyDay work={work} answer={answer} />);
    await put(box.querySelector('input'), '2027-01-15');
    expect(at('send-day').textContent).toBe('Ask for more time, until Fri, Jan 15');
    await press(at('send-day'));
    expect(answer).toHaveBeenCalledWith('g1', { word: '', on: '2027-01-15' });
  });
  it('a job from our boards asks for his part, and never writes on a home it has none of', async () => {
    await show(
      <MyWorkOrders
        jobs={[{ id: 'j1', title: 'Walls', status: 'scheduled', door_label: '1 Test St', tenancy_id: null, rental_id: null }]}
        loadWork={async () => ({ ok: true, jobs: [{ id: 'g1', job: 'j1' }] })}
      />
    );
    const words = [...box.querySelectorAll('button')].map((b) => b.textContent);
    expect(words).toContain('My part is done');
    expect(words).not.toContain('Fixed');
  });
  it('has the calendar, and rent and applications are homes things on it', () => {
    expect(WORKER_TABS.map((t) => t.id)).toContain('calendar');
    expect(['rent', 'application', 'work'].map((kind) => onlyHomes({ kind, group: KINDS[kind].group }))).toEqual([true, true, true]);
  });
});
