// The page and the read together (2026-12-28). The page hides everything before a tenancy began, and the read never asked for
// when that was, so every real tenant saw an empty home from October 21 on. Each half had passed its own test.
import { describe, expect, it } from 'vitest';
import { loadMyDoors } from '../modules/properties/cloud.js';
import { forThisTenancy } from '../modules/properties/model.js';

const ROW = {
  id: 't1',
  instance_id: 'i1',
  rental_ref: 'r1',
  tenant_name: 'Ruth Cole',
  tenant_user_id: 'u1',
  tenant_from: '2026-12-24T10:00:00Z',
  created_at: '2026-12-24T10:00:00Z',
  status: 'active',
};
/** A database that gives back only the columns that were asked for, as the real one does. */
const db = {
  from: () => ({
    select: (cols) => ({
      order: async () => ({ data: [Object.fromEntries(cols.split(',').map((c) => [c.trim(), ROW[c.trim()] ?? null]))], error: null }),
    }),
  }),
};

describe('a tenant sees what the app loads', () => {
  it('her message and her repair are there with only the columns that were read', async () => {
    const { doors } = await loadMyDoors(db);
    const seen = forThisTenancy(
      {
        messages: [{ id: 'm1', tenancy_id: 't1', sent_at: '2026-12-25T10:00:00Z' }],
        requests: [{ id: 'w1', tenancy_id: 't1', created_at: '2026-12-26T10:00:00Z' }],
      },
      doors[0],
    );
    expect(seen.vacant).toBe(false);
    expect(seen.messages).toHaveLength(1);
    expect(seen.requests).toHaveLength(1);
  });
});
