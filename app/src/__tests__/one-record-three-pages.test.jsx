// Messages, History and Door history hold the same words, before and after somebody moves out (DR-2705).
import { describe, it, expect, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { buildHistory } from '../modules/properties/model.js';
import { buildPropertyTimeline } from '../modules/properties/timeline.js';
import { ThreadTab } from '../modules/properties/PropertiesApp.jsx';
import TenantsWaiting from '../components/TenantsWaiting.jsx';
import { arrivalLanding, arrivalNotification, arrivalsAtDoor, isPeople, tenantWroteArrivals } from '../lib/arrivals.js';
import { ringsFor } from '../lib/arrival-choices.js';
import { byWhoseTime, timeWords } from '../modules/properties/whose-time.js';

const AL = {
  id: 'al',
  rental_ref: 'h',
  instance_id: 'i',
  tenant_name: 'Al Former',
  status: 'ended',
  lease_start: '2025-01-01',
  lease_end: '2026-10-31',
  tenant_from: '2025-01-01T00:00:00Z',
  created_at: '2025-01-01T00:00:00Z',
};
// The empty home's own record, which Dee's name was put on when she moved in (DR-0870): what came before December is not hers.
const DEE = {
  id: 'dee',
  rental_ref: 'h',
  instance_id: 'i',
  tenant_name: 'Dee Tenant',
  status: 'active',
  tenant_from: '2026-12-01T00:00:00Z',
  created_at: '2026-11-01T00:00:00Z',
};
const EMPTY = { id: 'e', rental_ref: 'h', instance_id: 'i', status: 'pending', created_at: '2026-11-01T00:00:00Z' };
const messages = [
  { id: 'm1', tenancy_id: 'al', from_role: 'tenant', sent_at: '2026-05-01T12:00:00Z', body: 'the sink' },
  { id: 'm2', tenancy_id: 'dee', from_role: 'landlord', sent_at: '2026-11-15T12:00:00Z', body: 'where are the keys' },
  { id: 'm3', tenancy_id: 'dee', from_role: 'tenant', sent_at: '2027-01-02T12:00:00Z', body: 'good morning' },
];
const requests = [
  {
    id: 'w1',
    tenancy_id: null,
    rental_id: 'r',
    title: 'Porch light',
    status: 'resolved',
    created_at: '2026-12-26T12:00:00Z',
    updated_at: '2027-01-01T12:00:00Z',
  },
];
const notes = [{ id: 'n1', tenancy_id: null, rental_id: 'r', body: 'painted', created_at: '2026-11-10T12:00:00Z' }];
const pages = (tenancies, current, msgs = messages) => {
  const events = buildHistory({ messages: msgs, requests, notes });
  const m = byWhoseTime(msgs, tenancies, current);
  return { events, m, doors: buildPropertyTimeline({ tenancies, events }) };
};
const idsOf = (list) => list.map((x) => x.id).sort();
const under = (doors, label) =>
  doors
    .filter((c) => c.label === label)
    .flatMap((c) => c.events.map((e) => `${e.kind}:${e.id}`))
    .sort();

describe('one record, three pages', () => {
  it.each([
    ['somebody lives there', [DEE, AL], 'dee'],
    ['she has moved out too', [{ ...DEE, status: 'ended', lease_end: '2027-01-31' }, AL], null],
    ['the homes are not read yet', [], 'dee'],
  ])('nothing is missing from any page: %s', (_, tenancies, current) => {
    const { events, m, doors } = pages(tenancies, current);
    expect(idsOf([...m.now, ...m.before.flatMap((g) => g.messages)])).toEqual(['m1', 'm2', 'm3']);
    expect(idsOf(events.filter((e) => e.kind === 'message'))).toEqual(['m1', 'm2', 'm3']);
    // Every line of History is on Door history once, a job's closing too.
    const there = doors
      .flatMap((c) => c.events)
      .filter((e) => !['move-in', 'move-out'].includes(e.kind))
      .map((e) => `${e.kind}:${e.id}`);
    expect(there.sort()).toEqual(events.map((e) => `${e.kind}:${e.id}`).sort());
  });
  it('each is under whoever it was with, and what came before her is never under her name', () => {
    const { m, doors, events } = pages([DEE, AL], 'dee');
    expect(idsOf(m.now)).toEqual(['m3']);
    expect(m.before.map((g) => [g.name, g.left, idsOf(g.messages)])).toEqual([
      ['', false, ['m2']],
      ['Al Former', true, ['m1']],
    ]);
    expect(under(doors, 'Al Former')).toContain('message:m1');
    expect(under(doors, 'Dee Tenant')).toEqual(['message:m3', 'work-order-closed:w1', 'work-order:w1']);
    const say = (id) =>
      timeWords(
        events.find((e) => e.id === id),
        [DEE, AL],
        'dee'
      );
    expect([say('m1'), say('m2'), say('m3')]).toEqual(['while Al Former lived here', 'before Dee Tenant', '']);
  });
  it('the day somebody left is the day written down, not the day before', () => {
    const { doors } = pages([DEE, AL], 'dee');
    const left = doors.find((c) => c.label === 'Al Former').movedOut;
    expect(new Date(left).toLocaleDateString('en-US', { timeZone: 'America/Chicago' })).toBe('10/31/2026');
  });
  it('an empty home shows its own words openly, and is not called a household', () => {
    const mine = messages.map((x) => ({ ...x, tenancy_id: 'e' }));
    const { m, doors } = pages([EMPTY], 'e', mine);
    expect(m.now).toHaveLength(3);
    expect(m.before).toEqual([]);
    expect(doors[0]).toMatchObject({ label: 'Nobody living here', empty: true });
  });
});

describe('a tenant who wrote is on every page until somebody answers', () => {
  const row = { message_id: 'm3', tenancy_id: 'dee', at: '2027-01-02T12:00:00Z', who: 'Dee Tenant', home: '1 Tell Way' };
  const mount = async (el) => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.body.appendChild(document.createElement('div'));
    await act(async () => createRoot(host).render(el));
    return host;
  };
  const press = (host, words) => act(async () => [...host.querySelectorAll('button')].find((b) => b.textContent === words).click());
  const win = (items) =>
    Object.assign(new EventTarget(), { __ptArrivals: { all: items }, localStorage, location: { pathname: '/properties/app/', search: '' } });
  it('is counted for the people who run homes, never in a church, and never by name on a lock screen', () => {
    const [it1] = tenantWroteArrivals([row]);
    expect(arrivalsAtDoor([it1], { pathname: '/properties/app/' }).here).toHaveLength(1);
    expect(arrivalsAtDoor([it1], { pathname: '/lovecorner/app/' }).here).toHaveLength(0);
    expect(JSON.stringify(arrivalNotification(it1))).not.toMatch(/Dee|Tell Way/);
    expect(arrivalLanding({ item: it1 })).toBe('/properties/app/?p=thread&door=dee');
    expect(isPeople(it1)).toBe(true);
    expect(ringsFor(it1, null)).toBe(true);
  });
  it('one press opens her messages; "No answer needed" clears it only when it was saved', async () => {
    const onAnswer = vi.fn();
    const noAnswer = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    const host = await mount(<TenantsWaiting win={win(tenantWroteArrivals([row]))} onAnswer={onAnswer} noAnswer={noAnswer} />);
    expect(host.textContent).toMatch(/A tenant wrote, and nobody has answeredDee Tenant, 1 Tell Way/);
    await press(host, 'Read and answer');
    expect(onAnswer).toHaveBeenCalledWith('/properties/app/?p=thread&door=dee');
    await press(host, 'No answer needed');
    expect(host.textContent).toMatch(/was not saved/);
    await press(host, 'No answer needed');
    expect(host.textContent).toBe('');
  });
  it('Messages keeps a tenant who moved out under their own name', async () => {
    const host = await mount(<ThreadTab messages={messages} tenancies={[DEE, AL]} home="dee" office onSend={() => {}} />);
    const folds = [...host.querySelectorAll('[data-testid="earlier-messages"]')].map((d) => d.textContent);
    expect(folds[1]).toMatch(/With Al Former, who has moved out \(1\).*the sink/);
    expect(folds[0]).toMatch(/Kept on the home, with no tenant named \(1\)/);
  });
});
