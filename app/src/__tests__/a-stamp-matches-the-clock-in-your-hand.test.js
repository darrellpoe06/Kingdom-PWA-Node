// DR-1878: a stored moment is shown on the reader's own clock, never as raw UTC.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { localWhen } from '../lib/local-when.js';

const CT = { zone: 'America/Chicago' };

describe('localWhen', () => {
  it("shows Darrell's own row at the hour his phone read", () => {
    expect(localWhen('2026-12-15T01:48:10.000Z', CT)).toBe('2026-12-14 7:48 PM');
  });
  it('keeps the same day when the evening has not crossed midnight UTC', () => {
    expect(localWhen('2026-12-14T21:51:00Z', CT)).toBe('2026-12-14 3:51 PM');
  });
  it('follows daylight time in the summer', () => {
    expect(localWhen('2026-07-04T17:05:00Z', CT)).toBe('2026-07-04 12:05 PM');
  });
  it('reads a stored moment with no zone on it as UTC', () => {
    expect(localWhen('2026-12-15 01:48:10', CT)).toBe('2026-12-14 7:48 PM');
    expect(localWhen('2026-12-15T01:48', CT)).toBe('2026-12-14 7:48 PM');
  });
  it('follows the device, so another zone reads its own hour', () => {
    expect(localWhen('2026-12-15T01:48:10Z', { zone: 'America/New_York' })).toBe('2026-12-14 8:48 PM');
  });
  it('leaves a bare date on its own day', () => {
    expect(localWhen('2026-12-15', CT)).toBe('2026-12-15');
  });
  it('never invents a moment', () => {
    expect(localWhen('', CT)).toBe('');
    expect(localWhen(null, CT)).toBe('');
    expect(localWhen('not a time', CT)).toBe('not a time');
  });
});

describe('no screen prints the first sixteen characters of a stored moment', () => {
  const dir = join(process.cwd(), 'src', 'components');
  const RAW = /slice\(0, ?16\)\.replace\('T', ' '\)|replace\('T', ' '\)\.slice\(0, ?16\)/;
  // The signing screens keep the stored record text: a signature's time is evidence,
  // and one of them is the signer's own device time. re-review: 2026-12-22 (DR-1878).
  const SIGNING = new Set(['TlcDocumentAcknowledge.jsx', 'TlcOnboardingForm.jsx', 'TlcOnboardingReadout.jsx']);
  it('across every component', () => {
    const hits = readdirSync(dir)
      .filter((f) => f.endsWith('.jsx') && !SIGNING.has(f))
      .filter((f) => RAW.test(readFileSync(join(dir, f), 'utf8')));
    expect(hits).toEqual([]);
  });
});
