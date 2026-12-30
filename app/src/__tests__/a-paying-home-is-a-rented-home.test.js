// DR-2273. Darrell, 2026-12-23: "We only have the advertised places empty... the
// others we have their data and they pay currently". Made-up homes, his shape.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { hasTenant, isRentedDoor } from '../lib/door-occupancy.js';
import { apartFromHome, portfolioRows, portfolioTotals } from '../modules/properties/portfolio.js';
import { homesBoard } from '../modules/properties/tenant-form.js';
import { doorState } from '../lib/real-estate-door.js';
import { rentalFromRow } from '../lib/rentals-sync.js';

const home = (id, x = {}) => ({
  id,
  slug: id,
  instance_id: 'i',
  address: `${id} Street`,
  display_name: id,
  status: 'paying',
  property_type: 'single-family',
  monthly_rent: 900,
  ...x,
});
const LISTED = { listed_at: '2026-12-01T00:00:00Z' };
const HOMES = [
  ...['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id) => home(id)),
  home('late', { status: 'late' }),
  home('ad1', LISTED), // still says paying, and it is advertised
  home('ad2', LISTED),
  home('ad3', { ...LISTED, status: 'unrented' }),
];

describe('rented or empty, by one rule', () => {
  it('eight pay and three are advertised: 8 rented, 3 empty', () => {
    expect(HOMES.filter((h) => isRentedDoor(h)).length).toBe(8);
  });
  it('Overview says the same, and our own home is never a door (DR-1169, DR-2288)', () => {
    const { doors, homes } = apartFromHome(portfolioRows({ rentals: [...HOMES, home('ours', { status: 'owner-occupied', property_type: 'primary-home' })] }));
    const t = portfolioTotals(doors);
    expect([t.doors, t.occupied]).toEqual([11, 8]);
    expect(homes.map((h) => h.id)).toEqual(['ours']);
  });
  it('a tenant on record is a tenant, even while the home is advertised for the next one', () => {
    expect(isRentedDoor(home('x', LISTED), { status: 'active', tenant_name: 'Sam Doe' })).toBe(true);
    expect(hasTenant({ status: 'pending', tenant_name: '' })).toBe(false);
    expect(isRentedDoor(home('x', { status: 'vacant' }), { status: 'pending' })).toBe(false);
  });
  it('a home being fixed up, sold, or never set is not called rented', () => {
    for (const status of ['rehab', 'for-sale', 'sold', 'vacant', 'unrented', '', null]) expect(isRentedDoor(home('x', { status }))).toBe(false);
    expect(isRentedDoor(null)).toBe(false);
  });
});

describe('every page gives the same answer', () => {
  it('Current tenants lists all eight, named or not, and none that is advertised', () => {
    expect(
      homesBoard({ rentals: HOMES })
        .map((r) => r.id)
        .sort()
    ).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'late']);
  });
  it('Real Estate counts the same three empty', () => {
    const s = doorState({ rentals: HOMES.map(rentalFromRow), entities: [] });
    expect(s.attention.find((b) => b.key === 'vacant').count).toBe(3);
  });
  it('the Doors board and the home at the top read the shared rule', () => {
    const read = (f) => readFileSync(join(__dirname, '../modules/properties', f), 'utf8');
    expect(read('DoorTabs.jsx')).toMatch(/rented: isRentedDoor\(r, tenancy\)/);
    expect(read('PropertiesApp.jsx')).toMatch(/isRentedDoor\(rental, active\)/);
  });
});
