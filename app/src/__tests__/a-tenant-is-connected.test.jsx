// A tenant and their home, from every side (DR-2497).
// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { default: MyHomeAsk } = await import('../modules/properties/MyHomeAsk.jsx');
const { default: WhoIsIn, PeopleWhoWrote } = await import('../modules/properties/WhoIsIn.jsx');
const { sayStep, whatIsNext } = await import('../modules/properties/connect-cloud.js');
const { homeFor } = await import('../components/WhichHome.jsx');
const { placePerson } = await import('../lib/people-placement.js');
const { ThreadTab } = await import('../modules/properties/PropertiesApp.jsx');
const { messageWords } = await import('../../functions/api/rental-alert.js');

let root;
let box;
const show = async (el) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(el));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  box?.remove();
  root = null;
});
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const tap = (id) => act(async () => at(id).click());
const type = (id, v) =>
  act(async () => {
    const el = at(id);
    const proto = { TEXTAREA: HTMLTextAreaElement, SELECT: HTMLSelectElement, INPUT: HTMLInputElement }[el.tagName].prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
const ok = (data) => Promise.resolve({ ok: true, data });

describe('she signs in and nothing matched her', () => {
  it('says which home, writes at once, and sees the answer in the same place', async () => {
    let ask = null;
    const io = {
      mine: () => ok(ask),
      write: vi.fn((body, name, home) => {
        ask = {
          state: 'waiting',
          name,
          home,
          words: [
            { id: 1, mine: true, body, at: '2026-12-28T21:00:00Z' },
            { id: 2, mine: false, body: 'We are on it', at: '2026-12-28T21:01:00Z' },
          ],
        };
        return ok('a');
      }),
    };
    await show(<MyHomeAsk io={io} />);
    await tap('i-live-here');
    expect(at('ask-send').disabled).toBe(true);
    await type('ask-name', 'Ruth Cole');
    await type('ask-home', '1 Practice');
    await type('ask-body', 'The sink drips');
    await tap('ask-send');
    expect(io.write).toHaveBeenCalledWith('The sink drips', 'Ruth Cole', '1 Practice');
    expect(box.textContent).toContain('We are on it');
  });
  it('what she wrote is kept when it does not go', async () => {
    await show(<MyHomeAsk io={{ mine: () => ok({ state: 'waiting', home: 'x', words: [] }), write: async () => ({ ok: false, reason: 'offline' }) }} />);
    await type('ask-body', 'hello');
    await tap('ask-send');
    expect(at('ask-body').value).toBe('hello');
    expect(box.textContent).toContain('Not sent: offline');
  });
  it('the moment she is connected the app opens her home', async () => {
    const onIn = vi.fn();
    await show(<MyHomeAsk io={{ mine: () => ok({ state: 'connected', home: 'x', words: [] }) }} onIn={onIn} />);
    expect(onIn).toHaveBeenCalled();
  });
});

const HOMES = [
  { tenancy_id: 't1', home: 'One', home_ref: 'one', who: 'Ruth Cole', phone: '(555) 010-0100', email: 'ruth@test.local', state: 'found' },
  { tenancy_id: 't2', home: 'Two', home_ref: 'two', who: 'Dan Rowe', phone: null, email: null, state: 'not asked' },
  { tenancy_id: 't3', home: 'Three', home_ref: 'three', who: 'Naomi Reed', phone: null, email: null, state: 'in' },
];
describe('the owner', () => {
  const wrote = [
    {
      id: 'a1',
      name: 'Ruth Cole',
      home: '1 Practice',
      match: 't1',
      phone: '5550100100',
      email: null,
      words: [{ id: 1, mine: false, body: 'The sink drips', at: '2026-12-28T21:00:00Z' }],
    },
  ];
  it('sees who wrote, with the matching home chosen, and lets them in with one press', async () => {
    const io = { whoWrote: () => ok(wrote), whoIsIn: () => ok(HOMES), connect: vi.fn(() => ok(null)), answer: vi.fn(() => ok(null)) };
    await show(<PeopleWhoWrote instanceId="i" owner io={io} />);
    expect(at('wrote-home').value).toBe('t1');
    await tap('wrote-connect');
    expect(io.connect).toHaveBeenCalledWith({ home: 't1', askId: 'a1', as: 'tenant' });
  });
  it('a manager answers, and is not offered to let anyone in', async () => {
    const io = { whoWrote: () => ok(wrote), whoIsIn: () => ok(HOMES), answer: vi.fn(() => ok(null)) };
    await show(<PeopleWhoWrote instanceId="i" io={io} />);
    expect(at('wrote-connect')).toBeNull();
    await type('wrote-body', 'Coming today');
    await tap('wrote-send');
    expect(io.answer).toHaveBeenCalledWith('a1', 'Coming today');
  });
  it('counts who is in, the ones to act on first, and connects an account that is there', async () => {
    const io = {
      whoIsIn: () => ok(HOMES),
      connect: vi.fn(() => ok(null)),
      story: () => ok({ in: false, cell: true, email: true, alerts: false, steps: [{ at: '2026-12-28T21:23:00Z', kind: 'cannot open', ok: false }] }),
    };
    await show(<WhoIsIn instanceId="i" owner io={io} />);
    expect(at('who-is-in-count').textContent).toContain('1 of 3 homes are in');
    expect(box.querySelector('li').textContent).toContain('Ruth Cole');
    await tap('connect-found');
    expect(io.connect).toHaveBeenCalledWith({ home: 't1' });
    await tap('story-open');
    expect(at('home-story').textContent).toContain('They could not open it');
  });
  it('is told on the messages page when nobody there can read', async () => {
    await show(<ThreadTab messages={[]} notIn="Ruth Cole" onSend={() => {}} />);
    expect(at('thread-not-in').textContent).toContain('cannot read this here');
  });
});

describe('the record says what failed, and why', () => {
  it('every step has words, and a failure has its reason', () => {
    for (const kind of ['written', 'invited', 'account', 'came in', 'signed in', 'asked', 'from them', 'cannot open', 'rang', 'opened since', 'no ring']) {
      expect(sayStep({ kind, ok: true }).title).not.toBe(kind);
    }
    for (const kind of ['cannot open', 'no ring', 'signed in']) expect(sayStep({ kind, ok: false }).why).not.toBe('');
  });
  it('and what to do next', () => {
    expect(whatIsNext({ in: false })).toMatch(/no cell or email/);
    expect(whatIsNext({ in: false, cell: true })).toMatch(/signing in with/);
    expect(whatIsNext({ in: true, alerts: false })).toMatch(/text them/);
    expect(whatIsNext({ in: true, alerts: true })).toBe('');
  });
});

describe('adding a tenant from Signups or Contacts', () => {
  const space = { instanceId: 'i', slug: 'poe-properties' };
  const person = { name: 'Ruth Cole', emails: ['RUTH@test.local'], phones: [], account: { userId: 'u1' } };
  it('finds the home that already has them on it', () => {
    expect(homeFor(person, HOMES).tenancy_id).toBe('t1');
    expect(homeFor({ phones: ['+1 555-010-0100'] }, HOMES).tenancy_id).toBe('t1');
    expect(homeFor({ emails: [''], phones: [''] }, HOMES)).toBeNull();
  });
  it('lets them into that home, and never writes "Tenant" with no home', async () => {
    const connect = vi.fn(async () => ({ ok: true }));
    const inviteToProperties = vi.fn(async () => ({ ok: true }));
    const none = await placePerson({ person, space, placement: 'tenant', connect, inviteToProperties });
    expect(none.outcome).toBe('error');
    const r = await placePerson({ person, space, placement: 'tenant', connect, inviteToProperties, home: { id: 't1', label: 'One', ref: 'one' } });
    expect(r.detail).toContain('in now');
    expect(connect).toHaveBeenCalledWith({ home: 't1', as: 'tenant', user: 'u1' });
    expect(inviteToProperties).not.toHaveBeenCalled();
    await placePerson({
      person: { ...person, account: null },
      space,
      placement: 'tenant',
      connect,
      inviteToProperties,
      home: { id: 't1', label: 'One', ref: 'one' },
    });
    expect(inviteToProperties.mock.calls[0][0]).toMatchObject({ tenancyId: 't1', scopeRef: 'one' });
  });
  it('a worker is added as before', async () => {
    const inviteToProperties = vi.fn(async () => ({ ok: true }));
    await placePerson({ person, space, placement: 'field_worker', inviteToProperties });
    expect(inviteToProperties.mock.calls[0][0]).toMatchObject({ tenancyId: null, scopeRef: '*' });
  });
});

describe('an owner edits a tenant (Darrell, 2026-12-28: "Why can\'t I edit her information?")', () => {
  const tenancy = { id: 't1', instance_id: 'i', tenant_name: 'Ruth Cole', tenant_phone: '5550100100', tenant_email: 'ruth@test.local', status: 'active' };
  const file = { otherPhone: '', emergencyName: 'Naomi Reed', emergencyPhone: '5550100300' };
  const io = (o = {}) => ({
    updateTenancy: vi.fn(async () => ({ ok: true })),
    updateRental: vi.fn(),
    leavingDay: async () => null,
    loadTenantRecord: async () => ({ ok: true, details: file }),
    saveTenancyDetails: vi.fn(async () => ({ ok: true })),
    ...o,
  });
  const openIt = async (x) => {
    const { default: WhoLivesHere } = await import('../modules/properties/WhoLivesHere.jsx');
    await show(<WhoLivesHere tenancy={tenancy} owner io={x} />);
    expect(box.querySelector('button').textContent).toBe('Edit contact information');
    await tap('change-who');
  };
  it('all contact information, from the first button', async () => {
    const x = io();
    await openIt(x);
    for (const k of [
      'name',
      'phone',
      'email',
      'otherPhone',
      'otherEmail',
      'mailingAddress',
      'emergencyName',
      'emergencyPhone',
      'emergencyRelation',
      'household',
    ])
      expect(at(`who-${k}`), k).not.toBeNull();
    expect(at('who-emergencyName').value).toBe('Naomi Reed');
    expect(at('who-save').disabled).toBe(true);
    await type('who-email', 'not whole');
    expect(at('who-save').disabled).toBe(true);
    await type('who-email', ' New@Test.local ');
    await type('who-otherPhone', '5550100199');
    await type('who-emergencyName', '');
    await tap('who-save');
    expect(x.updateTenancy.mock.calls[0].slice(0, 2)).toEqual(['t1', { tenant_name: 'Ruth Cole', tenant_phone: '5550100100', tenant_email: 'new@test.local' }]);
    expect(x.saveTenancyDetails).toHaveBeenCalledWith('t1', { otherPhone: '5550100199', emergencyName: '' });
  });
  it('one that did not save says which, and keeps what was typed', async () => {
    const x = io({ saveTenancyDetails: async () => ({ ok: false, reason: 'offline' }) });
    await openIt(x);
    await type('who-phone', '5550100199');
    await type('who-otherPhone', '5550100198');
    await tap('who-save');
    expect(at('edit-tenant').textContent).toContain('Saved their name, cell and email. The rest was not saved: offline');
    expect(at('who-otherPhone').value).toBe('5550100198');
  });
  it('a manager sees them and does not edit', async () => {
    const { default: WhoLivesHere } = await import('../modules/properties/WhoLivesHere.jsx');
    await show(<WhoLivesHere tenancy={tenancy} io={{ leavingDay: async () => null }} />);
    expect(at('change-who')).toBeNull();
    expect(at('who-email-shown').textContent).toBe('ruth@test.local');
  });
});

it('a lock screen says there is something, never who or where', () => {
  for (const side of ['newcomer', 'answered']) expect(messageWords({ side, home_id: null }).url).toBe('/properties/app/');
});
