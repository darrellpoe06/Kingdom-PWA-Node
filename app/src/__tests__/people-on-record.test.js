// Whoever we wrote down gets in (DR-2499). The list is held to the database's own definitions, on every release.
import { describe, expect, it } from 'vitest';
import { faults, openPeople, placesIn, read } from '../../../scripts/people-on-record.mjs';

const now = read();
describe('every place that keeps a cell or an email', () => {
  it('says how that person gets in, and the test that proves it signs in as them', () => expect(faults(now.places, now.list, now)).toEqual([]));
  it('is really being found', () => {
    expect(Object.keys(now.places).length).toBeGreaterThanOrEqual(38);
    expect(now.places.rental_tenancies).toEqual(['tenant_email', 'tenant_phone']);
  });
  it('the open ones are shown with the other gaps', () => {
    const open = openPeople(now.list);
    expect(open.length).toBe(Object.values(now.list).filter((x) => x.state === 'open').length);
    for (const g of open) expect(g.due).toMatch(/^\d{4}-\d\d-\d\d$/);
  });
});

describe('PROVEN TO CATCH', () => {
  const table = 'CREATE TABLE IF NOT EXISTS public.guests (\n  id uuid,\n  guest_email text\n);';
  const smoke = "INSERT INTO auth.users (id) VALUES ('x'); INSERT INTO guests VALUES ('x'); SET ROLE authenticated;";
  const x = { app: 'A', who: 'a guest', state: 'in', door: 'let_guest', proof: 'g.sql' };
  const at = (o = {}) => ({ files: { 'g.sql': smoke }, ci: 'g.sql', sql: 'FUNCTION public.let_guest(', ...o });
  const places = placesIn([table]);
  it('a new table with an email that nobody answered for', () => expect(faults(places, {}, at())[0]).toMatch(/nobody has said how that person gets in/));
  it('a column added later', () =>
    expect(placesIn(['ALTER TABLE public.guests ADD COLUMN IF NOT EXISTS cell_phone text;'])).toEqual({ guests: ['cell_phone'] }));
  it('a full answer passes', () => expect(faults(places, { guests: x }, at())).toEqual([]));
  it('a door that is not there, a test that is missing, not run, never signs in, or never writes them down', () => {
    expect(faults(places, { guests: x }, at({ sql: '' }))[0]).toMatch(/no function/);
    expect(faults(places, { guests: x }, at({ files: {} }))[0]).toMatch(/no test/);
    expect(faults(places, { guests: x }, at({ ci: '' }))[0]).toMatch(/not run/);
    expect(faults(places, { guests: x }, at({ files: { 'g.sql': 'INSERT INTO guests' } }))[0]).toMatch(/never signs in/);
    expect(faults(places, { guests: x }, at({ files: { 'g.sql': smoke.replace('INTO guests', 'INTO other') } }))[0]).toMatch(/never writes that person down/);
  });
  it('an open one with no day, and "no login" with no reason', () => {
    expect(faults(places, { guests: { app: 'A', who: 'b', state: 'open', why: 'x' } }, at())[0]).toMatch(/the day/);
    expect(faults(places, { guests: { app: 'A', who: 'b', state: 'no login' } }, at())[0]).toMatch(/reason/);
  });
});
