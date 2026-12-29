// Add, for a home nobody is written on yet (0439), and the rules an applicant reads (0438). DR-2505.
// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { asHome, useHomes } from '../components/WhichHome.jsx';
import { placePerson } from '../lib/people-placement.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const SPACE = { instanceId: 'i1', instanceType: 'landlord', slug: 'poe-properties', displayName: 'Poe Properties' };
const WHO = { name: 'Eve Marsh', emails: ['eve@practice.test'], phones: [], account: { userId: 'u1' } };
const EMPTY = { id: 'empty:r1', label: '5 Other Street', ref: 'r-5', empty: 'r1' };

describe('adding somebody to an empty home', () => {
  it('the list has the homes with a name, then the empty ones', async () => {
    let got;
    const io = {
      whoIsIn: async () => ({ ok: true, data: [{ tenancy_id: 't1', home: 'A', who: 'Ruth' }] }),
      emptyHomes: async () => ({ ok: true, data: [{ rental_id: 'r1', home: '5 Other Street', home_ref: 'r-5' }] }),
    };
    const Show = () => {
      got = useHomes('i1', true, io);
      return null;
    };
    const root = createRoot(document.createElement('div'));
    await act(async () => root.render(<Show />));
    expect(got.map((h) => h.who)).toEqual(['Ruth', 'nobody yet']);
    expect(asHome(got[1])).toEqual(EMPTY);
    await act(async () => root.unmount());
  });
  it('starts the tenancy in their name, then lets them in', async () => {
    const startIn = vi.fn(async () => ({ ok: true, data: 't9' }));
    const connect = vi.fn(async () => ({ ok: true }));
    const r = await placePerson({ home: EMPTY, startIn, connect, person: WHO, space: SPACE, placement: 'tenant' });
    expect(startIn).toHaveBeenCalledWith('r1', 'Eve Marsh');
    expect(connect).toHaveBeenCalledWith({ home: 't9', as: 'tenant', user: 'u1' });
    expect(r.outcome).toBe('added');
  });
  it('says so when it could not start, and lets nobody in', async () => {
    const connect = vi.fn();
    const r = await placePerson({
      home: EMPTY,
      startIn: async () => ({ ok: false, reason: 'somebody is already written on that home' }),
      connect,
      person: WHO,
      space: SPACE,
      placement: 'tenant',
    });
    expect(r).toMatchObject({ outcome: 'error', detail: 'somebody is already written on that home' });
    expect(connect).not.toHaveBeenCalled();
  });
  it('a household member waits for a tenant', async () => {
    const r = await placePerson({ home: EMPTY, startIn: vi.fn(), connect: vi.fn(), person: WHO, space: SPACE, placement: 'household' });
    expect(r.detail).toContain('add the tenant first');
  });
});
