// @vitest-environment jsdom
// A change made with no signal is kept, shown, and sent once (DR-2466). The church here is a small table that answers,
// goes silent, takes a change and loses its answer, or says no, the way a real one does.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const S = vi.hoisted(() => ({ rows: {}, mode: 'ok', calls: [], refuse: null }));
vi.mock('../lib/supabase.js', () => {
  const answer = (op) => {
    S.calls.push(op);
    if (S.mode === 'dead') return { data: null, error: { message: 'TypeError: Failed to fetch', code: '' } };
    if (S.refuse && op.kind !== 'read') return { data: null, error: S.refuse };
    const all = (S.rows[op.table] ||= []);
    const hit = (r) => op.where.every(([how, c, v]) => (how === 'in' ? v.includes(r[c]) : r[c] === v));
    let data = null;
    if (op.kind === 'insert') {
      const rows = [].concat(op.rows);
      if (rows.some((r) => all.some((x) => x.id === r.id)))
        return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "bus_vans_pkey"' } };
      all.push(...structuredClone(rows));
      data = rows;
    } else if (op.kind === 'update') {
      data = all.filter(hit);
      data.forEach((r) => Object.assign(r, op.patch));
    } else if (op.kind === 'delete') S.rows[op.table] = all.filter((r) => !hit(r));
    else data = structuredClone(all.filter(hit));
    if (S.mode === 'loses-the-answer') return { data: null, error: { message: 'TypeError: Failed to fetch', code: '' } };
    return { data: op.one ? (data || [])[0] || null : data, error: null };
  };
  const from = (table) => {
    const op = { table, kind: 'read', where: [] };
    const q = {
      insert: (rows) => ((op.kind = 'insert'), (op.rows = rows), q),
      upsert: (rows) => ((op.kind = 'upsert'), (op.rows = rows), q),
      update: (patch) => ((op.kind = 'update'), (op.patch = patch), q),
      delete: () => ((op.kind = 'delete'), q),
      select: () => q,
      eq: (c, v) => (op.where.push(['eq', c, v]), q),
      in: (c, v) => (op.where.push(['in', c, v]), q),
      maybeSingle: () => ((op.one = true), q),
      single: () => ((op.one = true), q),
      then: (ok, no) =>
        Promise.resolve()
          .then(() => answer(op))
          .then(ok, no),
    };
    return q;
  };
  const auth = { getUser: async () => ({ data: { user: null } }), getSession: async () => ({ data: { session: { user: { id: 'al' } } } }) };
  // The church's own door for an event: it remembers each send by its name.
  const rpc = async (fn, args) => {
    S.calls.push({ kind: 'ask', fn });
    if (S.mode === 'dead') return { data: null, error: { message: 'TypeError: Failed to fetch', code: '' } };
    if (S.noDoor) return { data: null, error: { code: 'PGRST202', message: 'Could not find the function' } };
    const id = ((S.sends ||= {})[args.send_in] ||= `event-${(S.rows.ministry_ops ||= []).push({ title: args.title_in, unit: args.unit_in })}`);
    return S.mode === 'loses-the-answer' ? { data: null, error: { message: 'TypeError: Failed to fetch', code: '' } } : { data: id, error: null };
  };
  const client = { from, auth, rpc };
  return { default: client, supabase: client, onAuthChange: () => () => {}, phoneLoginEmail: () => '', normalizePhone: () => '' };
});

import { held, heldChanges, sendHeld, sendMine, letGo, withHeld, HOLDS, HELD_KEY } from '../lib/held.js';
import { keep, keptFor } from '../lib/kept.js';
import HeldChanges from '../components/HeldChanges.jsx';

vi.mock('../modules/properties/tell-the-landlord.js', () => ({ ringForMessages: () => {}, tellTheLandlord: () => {}, ringForARide: () => {} }));

let me = 'al';
const signal = (on) => {
  S.mode = on ? 'ok' : 'dead';
  Object.defineProperty(navigator, 'onLine', { value: on, configurable: true });
};
const van = (more) => ({ id: 'van-1', name: 'Van 1', capacity: 12, notes: 'blue', ...more });
beforeEach(() => {
  localStorage.clear();
  me = 'al';
  keptFor(() => me);
  Object.assign(S, { rows: { bus_vans: [van()] }, calls: [], refuse: null, sends: {}, noDoor: false });
  signal(true);
  keep('rows:bus_vans', [van()]);
});

describe('with a signal', () => {
  it('a save goes straight to the church, and nothing waits', async () => {
    const r = await held.from('bus_vans').insert({ name: 'Van 2' });
    expect(r.error).toBe(null);
    expect(S.rows.bus_vans.map((v) => v.name)).toEqual(['Van 1', 'Van 2']);
    expect(heldChanges()).toEqual([]);
  });
  it('a no from the church is a no: it is not kept to be tried again', async () => {
    S.refuse = { code: '42501', message: 'not allowed' };
    const r = await held.from('bus_vans').insert({ name: 'Van 2' });
    expect(r.error.code).toBe('42501');
    expect(heldChanges()).toEqual([]);
  });
});

describe('with no signal', () => {
  beforeEach(() => signal(false));
  it('it is kept, is on the list at once as waiting, and goes when the signal returns', async () => {
    const r = await held.from('bus_vans').insert({ name: 'Van 2' }).select('id').maybeSingle();
    expect(r).toMatchObject({ error: null, held: true, data: { name: 'Van 2' } });
    expect(S.calls).toEqual([]);
    expect(withHeld('bus_vans', [van()]).map((v) => [v.name, !!v._waiting])).toEqual([
      ['Van 1', false],
      ['Van 2', true],
    ]);
    signal(true);
    expect(await sendHeld()).toBe(1);
    expect(S.rows.bus_vans.map((v) => v.name)).toEqual(['Van 1', 'Van 2']);
    expect(heldChanges()).toEqual([]);
  });
  it('add, then change, then remove go in the order they were made', async () => {
    const { data } = await held.from('bus_vans').insert({ name: 'Van 2' }).select('id').maybeSingle();
    await held.from('bus_vans').update({ name: 'The white van' }).eq('id', data.id);
    await held.from('bus_vans').delete().eq('id', 'van-1');
    expect(withHeld('bus_vans', [van()]).map((v) => v.name)).toEqual(['The white van']);
    signal(true);
    await sendHeld();
    expect(S.rows.bus_vans.map((v) => v.name)).toEqual(['The white van']);
  });
  it('someone else’s work on the rest of the row stays: only what was changed is sent', async () => {
    await held
      .from('bus_vans')
      .update(van({ capacity: 15 }))
      .eq('id', 'van-1');
    S.rows.bus_vans[0].notes = 'new tires';
    signal(true);
    await sendHeld();
    expect(S.rows.bus_vans[0]).toMatchObject({ capacity: 15, notes: 'new tires' });
  });
  it('the same thing changed by someone else is not written over; the person decides', async () => {
    await held.from('bus_vans').update({ capacity: 15 }).eq('id', 'van-1');
    S.rows.bus_vans[0].capacity = 9;
    signal(true);
    expect(await sendHeld()).toBe(0);
    expect(S.rows.bus_vans[0].capacity).toBe(9);
    expect(heldChanges()[0].why).toBe('changed');
    await sendHeld();
    expect(S.rows.bus_vans[0].capacity).toBe(9);
    await sendMine(heldChanges()[0].n);
    expect(S.rows.bus_vans[0].capacity).toBe(15);
    expect(heldChanges()).toEqual([]);
  });
  it('a work order waits, and the note, message and picture with it; assigning someone does not', async () => {
    const it2 = await import('../modules/properties/cloud.js');
    const made = await it2.fileWorkOrder({ instance_id: 'home', title: 'Kitchen sink' });
    expect(made).toMatchObject({ ok: true, waits: true, row: { title: 'Kitchen sink', created_by: 'al' } });
    expect(await it2.postJobDoc({ request_id: made.row.id, image_data: 'data:image/jpeg;base64,AA' })).toMatchObject({ ok: true, waits: true });
    expect(await it2.postNote({ body: 'Water is off' })).toMatchObject({ ok: true, waits: true });
    expect(await it2.postMessage({ instanceId: 'home', tenancyId: 't', body: 'On the way', fromRole: 'landlord' })).toMatchObject({ ok: true, waits: true });
    expect((await it2.assignWorkOrder(made.row.id, { assignedTo: 'bob' })).ok).toBe(false);
    expect(heldChanges()).toHaveLength(4);
    signal(true);
    expect(await sendHeld()).toBe(4);
    expect(S.rows.request_documentation[0].request_id).toBe(S.rows.tenant_maintenance_requests[0].id);
  });
  it('one the church refuses is kept and said, and the others still go', async () => {
    await held.from('bus_vans').update({ capacity: 15 }).eq('id', 'gone-van');
    await held.from('bus_routes').insert({ name: 'North' });
    signal(true);
    expect(await sendHeld()).toBe(1);
    expect(S.rows.bus_routes).toHaveLength(1);
    expect(heldChanges().map((h) => h.why)).toEqual(['gone']);
    letGo(heldChanges()[0].n);
    expect(heldChanges()).toEqual([]);
  });
  it('two changes to one thing, made one after the other, are both this person’s: neither is taken for someone else’s', async () => {
    S.rows.tenant_maintenance_requests = [{ id: 'job', status: 'submitted', updated_at: '2026-01-01T00:00:00Z' }];
    const jobs = () => held.from('tenant_maintenance_requests');
    await jobs().update({ status: 'scheduled', updated_at: new Date(Date.now() + 5000).toISOString() }).eq('id', 'job');
    await jobs().update({ status: 'resolved', updated_at: new Date(Date.now() + 9000).toISOString() }).eq('id', 'job');
    signal(true);
    expect(await sendHeld()).toBe(2);
    expect(S.rows.tenant_maintenance_requests[0].status).toBe('resolved');
  });
  it('is only ever sent by the person who made it', async () => {
    await held.from('bus_vans').insert({ name: 'Van 2' });
    signal(true);
    me = 'someone-else';
    expect(heldChanges()).toEqual([]);
    expect(await sendHeld()).toBe(0);
    me = 'al';
    expect(await sendHeld()).toBe(1);
  });
  it('a phone that cannot keep it says so, and never claims it did', async () => {
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    const r = await held.from('bus_vans').insert({ name: 'Van 2' });
    full.mockRestore();
    expect(r.error).toBeTruthy();
    expect(r.held).toBeUndefined();
  });
  it('money, the vault, clinical records, terms, bookings and who may open what never wait', async () => {
    const never = /vault|tlc|bank|money|giving|account|debt|transaction|venue|rent|tenancies|stays|member|teacher|role|access|invite|sermon|application/;
    expect(Object.keys(HOLDS).filter((t) => never.test(t))).toEqual([]);
    const r = await held.from('choir_members').insert({ display_name: 'Ruth' });
    expect(r.error).toBeTruthy();
    expect(localStorage.getItem(HELD_KEY)).toBe(null);
  });
});

it('a weak signal that takes it and loses the answer: it lands once, not twice', async () => {
  S.mode = 'loses-the-answer';
  const r = await held.from('bus_vans').insert({ name: 'Van 2' });
  expect(r.held).toBe(true);
  S.mode = 'ok';
  expect(await sendHeld()).toBe(1);
  expect(S.rows.bus_vans.filter((v) => v.name === 'Van 2')).toHaveLength(1);
});

describe('a ministry leader’s calendar event', () => {
  const add = async () => {
    const { postCalendarEvent } = await import('../lib/church-calendar-sync.js');
    return postCalendarEvent({ name: 'Choir Night', date: '2027-01-31' }, { unit: 'Choir', resolveChurch: async () => ({ ok: true, value: 'colg' }) });
  };
  const events = () => (S.rows.ministry_ops || []).map((e) => `${e.title} (${e.unit})`);
  it('waits with no signal, is on the calendar as waiting, and goes once', async () => {
    signal(false);
    expect(await add()).toMatchObject({ saved: 1, waits: true });
    expect(withHeld('ministry_ops', [])).toMatchObject([{ title: 'Choir Night', week_of: '2027-01-31', _waiting: true }]);
    signal(true);
    expect(await sendHeld()).toBe(1);
    expect(events()).toEqual(['Choir Night (Choir)']);
  });
  it('taken by the church with the answer lost: one event, not two', async () => {
    S.mode = 'loses-the-answer';
    expect(await add()).toMatchObject({ waits: true });
    S.mode = 'ok';
    expect(await sendHeld()).toBe(1);
    expect(events()).toEqual(['Choir Night (Choir)']);
  });
  it('waits, and is not lost, while the church’s new door is not there yet', async () => {
    signal(false);
    await add();
    signal(true);
    S.noDoor = true;
    expect(await sendHeld()).toBe(0);
    expect(heldChanges()[0].why).toBeUndefined();
    S.noDoor = false;
    expect(await sendHeld()).toBe(1);
  });
});

describe('the bar', () => {
  let root;
  let box;
  afterEach(async () => act(async () => root.unmount()));
  it('says it was kept, lists it, and says when it has gone', async () => {
    box = document.createElement('div');
    root = createRoot(box);
    await act(async () => root.render(createElement(HeldChanges)));
    expect(box.textContent).toBe('');
    signal(false);
    await act(async () => held.from('bus_vans').insert({ name: 'Van 2' }));
    expect(box.textContent).toMatch(/No signal\. Kept on this phone\. It sends by itself\..*1.*Waiting/);
    await act(async () => box.querySelector('[data-testid=dock-held]').click());
    expect(box.textContent).toMatch(/New · Van: Van 2.*Kept today/);
    signal(true);
    await act(async () => window.dispatchEvent(new Event('online')));
    await act(async () => new Promise((go) => setTimeout(go, 20)));
    expect(box.textContent).toBe('Sent. Nothing is waiting.');
    expect(S.rows.bus_vans).toHaveLength(2);
  });
});
