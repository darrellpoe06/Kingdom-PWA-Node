// What the silo sweep refuses (DR-2506). The sweep itself runs on the whole database with the practice people.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PUBLIC, faults } from '../../../scripts/silo-sweep.mjs';
import { givenName, namedAs } from '../lib/given-name.js';

const OWN = ['a church member', 'a church admin', 'a church IT member', 'the Moore owner', 'a TLC member'].map((w) => `OWN ${w} | reads | 100`);
const GOOD = ['planted 1640 rows in 404 tables', ...OWN, 'OPEN curriculum_courses | reads | signed out | moore-divahs'];

describe('the silo sweep', () => {
  it('passes what is public on purpose', () => {
    expect(faults(GOOD)).toEqual([]);
    expect(Object.values(PUBLIC).every((why) => why.length > 10)).toBe(true);
  });
  it('agrees with the church’s own silo test on what is public (DR-2451)', () => {
    const older = readFileSync(join(__dirname, '../../../scripts/silo-every-table.sql'), 'utf8');
    const open = /r\.tbl NOT IN \(([^)]+)\)/.exec(older)[1].match(/\w+/g);
    expect(open.filter((t) => !PUBLIC[t])).toEqual([]);
  });
  it('refuses a read that is not on the list, and any change at all', () => {
    expect(faults([...GOOD, 'OPEN transactions | reads | a new account | poe-family'])).toHaveLength(1);
    expect(faults([...GOOD, 'OPEN curriculum_courses | changes | a new account | poe-family'])).toHaveLength(1);
    expect(faults([...GOOD, 'OPEN picture_names | reads | a Poe manager | moore-divahs'])).toHaveLength(1);
  });
  it('refuses a sweep that tried little, or where nobody could read anything', () => {
    expect(faults(['planted 9 rows in 3 tables', ...OWN])).toHaveLength(1);
    expect(faults(GOOD.filter((l) => !l.startsWith('OWN a TLC')))).toHaveLength(1);
  });
});
describe('called by the name they gave', () => {
  it('their name before any piece of the email', () => {
    expect(givenName({ user: { email: 'grace.bell@practice.test', user_metadata: { name: 'Grace Bell' } } })).toBe('Grace Bell');
    expect(givenName({ user: { email: 'grace.bell@practice.test' } })).toBe('');
    expect(givenName({ user_metadata: { name: '12175550160' } })).toBe('');
    expect(namedAs('grace.bell@practice.test')).toBe('grace.bell');
  });
});
