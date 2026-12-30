// =============================================================================
// ONE HOUSE HAS ONE RENT, WHICHEVER TAB IT IS TYPED IN (DR-2212)
// =============================================================================
// Darrell 2026-12-22: "Properties tab and Real Estate tabs... should be
// connected... when the rental amount changes on either it does not change the
// other... it should". The database half (0354) is proven on a real PostgreSQL
// by 0354-one-house-one-rent-smoke.sql; this is the half the app holds.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { updateRental } from '../modules/properties/cloud.js';
import { mergeRemoteRentals, rentalFromRow } from '../lib/rentals-sync.js';
import { localPatchToCloud } from '../lib/rental-write.js';

/** One rentals row, answered the way the real client answers. */
function fakeCloud(row) {
  const writes = [];
  const client = {
    writes,
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: row, error: null }) }) }),
      update: (body) => {
        writes.push(body);
        Object.assign(row, body);
        return { eq: () => ({ select: () => ({ single: async () => ({ data: { ...row }, error: null }) }) }) };
      },
    }),
  };
  return client;
}
const door = () => ({ id: 'u-1', slug: 'r-1508', address: '1508 Holly Hill', monthly_rent: 1300, updated_at: '2026-10-13T00:00:00.000Z' });
// Real Estate edited this door last week, so its own copy carries a later time than the cloud's.
const onTheDevice = () => ({ ...rentalFromRow(door()), rent: 1300, updatedAt: '2026-12-15T00:00:00.000Z' });

describe('a rent saved in Properties reaches Real Estate', () => {
  it('is stamped, so the other tab takes it over its own older edit', async () => {
    const row = door();
    const cloud = fakeCloud(row);
    const res = await updateRental('u-1', { monthly_rent: 1400 }, {}, cloud);
    expect(res.ok).toBe(true);
    expect(mergeRemoteRentals([onTheDevice()], [rentalFromRow(row)])[0].rent).toBe(1400);
    // Proven to catch: the same save without its time is ignored, which is what he saw.
    const unstamped = { ...row, updated_at: door().updated_at };
    expect(mergeRemoteRentals([onTheDevice()], [rentalFromRow(unstamped)])[0].rent).toBe(1300);
  });

  it('shelf order is not news to Real Estate, so it carries no time', async () => {
    const cloud = fakeCloud(door());
    await updateRental('u-1', { showcase_order: 2 }, {}, cloud);
    expect(cloud.writes[0]).toEqual({ showcase_order: 2 });
  });
});

describe('a rent saved in Real Estate reaches Properties', () => {
  it('writes the one figure the database carries onto the advertised price', () => {
    expect(localPatchToCloud({ rent: '1400' })).toEqual({ monthly_rent: 1400 });
  });
});
