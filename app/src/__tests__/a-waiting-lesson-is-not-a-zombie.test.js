// DR-1876: keep-prs-current never leaves a lesson PR as "idle".
//
// MEASURED 2026-12-15 (run 49429793404): 8 of 26 open lesson PRs were skipped
// as "idle > 72h; left for its owner / pr-janitor". They were not abandoned:
// they had waited more than 72 hours on the runner queue, so the lane that
// exists to keep them mergeable stopped touching them.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const WF = readFileSync(join(process.cwd(), '..', '.github/workflows/keep-prs-current.yml'), 'utf8');
const idleLine = WF.split('\n').find((l) => l.includes('IDLE_HOURS * 3600'));

describe('a waiting lesson is not a zombie', () => {
  it('the idle rule exempts claude/lesson-* branches', () => {
    expect(idleLine, 'the idle rule is still one condition').toBeTruthy();
    expect(idleLine).toContain('[[ "$b" != claude/lesson-* ]]');
  });

  it('the exemption is part of the idle condition, so it runs before the skip', () => {
    expect(idleLine.indexOf('claude/lesson-*')).toBeLessThan(idleLine.indexOf('; then'));
  });
});
