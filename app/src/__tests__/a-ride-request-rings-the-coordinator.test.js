// A ride request is saved, then whoever runs the bus is rung; a newcomer to the church can ask too (DR-2453).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const db = vi.hoisted(() => ({ church: 'c1', rpc: null, wrote: [], fails: null }));
vi.mock('../lib/supabase.js', () => {
  const table = () => ({
    insert: async (row) => (db.wrote.push(row), { error: db.fails }),
    update: (row) => ({ eq: async () => (db.wrote.push(row), { error: db.fails }) }),
  });
  const supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'me', email: 'a@b.c', user_metadata: {} } } } }) },
    from: table,
    rpc: async (name, args) => (db.wrote.push({ name, args }), db.rpc),
  };
  return { default: supabase, supabase, onAuthChange() {} };
});
vi.mock('../lib/church-instance.js', () => ({
  churchInstanceId: async () => db.church,
  churchInstanceResolve: async () => ({ ok: true, value: db.church }),
}));

const { submitRideRequest, updateRideRequest } = await import('../lib/bus-ministry-sync.js');
const { messageWords } = await import('../../functions/api/rental-alert.js');
const form = { riderName: 'New Person', riderPhone: '1', pickupAddress: '1 Main', passengers: 2, serviceDate: '2026-12-30' };
let rang;
beforeEach(() => {
  rang = [];
  Object.assign(db, { church: 'c1', rpc: null, wrote: [], fails: null });
  vi.stubGlobal('fetch', async (u, i) => (rang.push([u, JSON.parse(i.body)]), new Response('{}')));
});
afterEach(() => vi.unstubAllGlobals());
const settle = () => new Promise((r) => setTimeout(r, 5));

describe('asking for a ride', () => {
  it('is saved first, then rings', async () => {
    expect(await submitRideRequest(form)).toEqual({ saved: true });
    await settle();
    expect(db.wrote[0]).toMatchObject({ instance_id: 'c1', rider_name: 'New Person', passengers: 2, status: 'new' });
    expect(rang).toEqual([['/api/rental-alert', { kind: 'ride', key: 'c1' }]]);
  });
  it('rings nobody when it was not saved, and says so', async () => {
    db.fails = { message: 'no' };
    expect((await submitRideRequest(form)).skipped).toBe('insert-error');
    await settle();
    expect(rang).toEqual([]);
  });
  it('works for someone signed in who is not in the church yet', async () => {
    db.church = null;
    db.rpc = { data: { saved: true, church: 'c9' } };
    expect(await submitRideRequest(form)).toEqual({ saved: true });
    await settle();
    expect(db.wrote[0]).toMatchObject({ name: 'ask_for_a_ride', args: { p_ride: { pickup_address: '1 Main' } } });
    expect(rang[0][1]).toEqual({ kind: 'ride', key: 'c9' });
    db.rpc = { data: { skipped: 'enough-today' } };
    expect(await submitRideRequest(form)).toEqual({ skipped: 'enough-today' });
  });
  it('tells the rider when it moves, not when only a note is kept', async () => {
    await updateRideRequest('r1', { coordinatorNote: 'x' });
    await updateRideRequest('r1', { status: 'scheduled' });
    await settle();
    expect(rang).toHaveLength(1);
  });
  it('a lock screen never says who or where, and the tap opens the bus page', () => {
    for (const side of ['bus', 'rider']) {
      const w = messageWords({ side, home_id: null, rider_name: 'New Person', pickup_address: '1 Main' });
      expect(JSON.stringify(w)).not.toMatch(/New Person|1 Main/);
      expect(w.url).toBe('/lovecorner/app/?view=church&sub=bus');
    }
  });
});
