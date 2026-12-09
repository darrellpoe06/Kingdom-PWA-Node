// @vitest-environment node
// =============================================================================
// the tailnet road only shrinks (DR-1831; the count DR-1828 promised)
// =============================================================================
// Measured 2026-12-08: 67 of the workflow files still name TS_AUTHKEY. 39 of
// them failed their newest run at the join, and the join last worked on
// 2026-10-28. DR-1828 said the 67 are reversed "under a down-only count" and no
// such count existed. This is it: a new workflow may not join the tailnet, and
// the ceiling is lowered in the same change that reverses a road.
// =============================================================================
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve(__dirname, '../../../.github/workflows');
export const CEILING = 67;

export function namesTheTailnetKey(text) {
  return /\bTS_AUTHKEY\b|\bTS_OAUTH_(CLIENT_ID|SECRET)\b/.test(text);
}

export function onTheTailnetRoad(files) {
  return Object.keys(files)
    .filter((f) => namesTheTailnetKey(files[f]))
    .sort();
}

describe('the tailnet road only shrinks', () => {
  const files = {};
  for (const f of fs.readdirSync(DIR)) {
    if (/\.ya?ml$/.test(f)) files[f] = fs.readFileSync(path.join(DIR, f), 'utf8');
  }
  const on = onTheTailnetRoad(files);

  it('no more workflows name a tailnet credential than the ceiling', () => {
    expect(on.length, `over the ceiling; a new road into the house is refused (DR-1360): ${on.join(', ')}`).toBeLessThanOrEqual(CEILING);
  });

  it('the ceiling is lowered when a road is reversed, never left slack', () => {
    expect(on.length, 'a road was reversed: lower CEILING to the new count in this change').toBe(CEILING);
  });

  it('PROVEN TO CATCH: one more workflow on the road is counted', () => {
    const more = { ...files, 'a-new-road.yml': 'with:\n  authkey: ${{ secrets.TS_AUTHKEY }}\n' };
    expect(onTheTailnetRoad(more).length).toBe(CEILING + 1);
    expect(onTheTailnetRoad({ 'clean.yml': 'run: python3 scripts/served-lesson-queue.py\n' })).toEqual([]);
    expect(namesTheTailnetKey('oauth-secret: ${{ secrets.TS_OAUTH_SECRET }}')).toBe(true);
  });
});
