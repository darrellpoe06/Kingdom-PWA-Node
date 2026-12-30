// The day a roommate signs in, the owner is still the owner (2026-12-28, found by the practice people, DR-2502).
import { describe, expect, it } from 'vitest';
import { loadMyHousehold } from '../modules/properties/cloud.js';

const ROWS = [{ tenancy_id: 't1', member_user_id: 'lena', display_name: 'Lena', relationship: null, active: true }];
/** A database whose rules let this person read every row, as an owner may. */
const db = (me) => ({
  auth: { getSession: async () => ({ data: { session: { user: { id: me } } } }), getUser: async () => ({ data: { user: { id: me } } }) },
  from: () => ({
    select: () => ({ eq: async (col, v) => ({ data: ROWS.filter((r) => r[col] === v), error: null }), then: (go) => go({ data: ROWS, error: null }) }),
  }),
});

describe('whose roommate record it is', () => {
  it('the owner holds none, though he may read them all', async () => {
    expect((await loadMyHousehold(db('owner'))).memberships).toEqual([]);
  });
  it('the roommate holds her own', async () => {
    expect((await loadMyHousehold(db('lena'))).memberships).toHaveLength(1);
  });
});
