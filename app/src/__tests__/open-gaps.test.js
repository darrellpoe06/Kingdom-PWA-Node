// An open gap is a promise with a day on it, and new work does not pass one that is late (DR-2486).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { daysLate, gapRows, openGaps, refusal } from '../../../scripts/open-gaps.mjs';

const md = (rows) =>
  `# DR-9001\n\nre-review: 2020-01-01 in the words is history.\n\n## Gaps\n\n| Where | Before | After |\n| --- | --- | --- |\n${rows.join('\n')}\n\n## Verification\n\n| not | a | gap: open |\n`;
const rec = (rows) => [{ id: 'DR-9001', md: md(rows) }];

describe('what is still open', () => {
  it('only the rows of the gap table that say open, whatever else the record holds', () => {
    const gaps = openGaps(rec(['| The page | x | closed: it was open before |', '| The list | open door | open: walk it; re-review: 2027-01-02 |']));
    expect(gaps).toEqual([{ id: 'DR-9001', what: 'The list', next: 'open: walk it; re-review: 2027-01-02', due: '2027-01-02' }]);
  });
  it('a bar inside a cell does not move the last one', () => {
    expect(gapRows(md(['| a \\| b | c | closed |']))[0]).toHaveLength(3);
  });
});

describe('the brake', () => {
  const gaps = openGaps(rec(['| The list | x | open: walk it; re-review: 2026-12-20 |']));
  it('PROVEN TO CATCH: a new record waits when an old gap is more than three days late', () => {
    expect(refusal(gaps, ['DR-9002'], '2026-12-24')).toHaveLength(1);
    expect(refusal(gaps, ['DR-9002'], '2026-12-23')).toEqual([]);
  });
  it('never holds a repair, or the change that closes the gap', () => {
    expect(refusal(gaps, [], '2027-06-01')).toEqual([]);
  });
  it('a gap with no day is late already', () => {
    expect(daysLate({ due: null }, '2026-12-24')).toBe(Infinity);
  });
  it('is run on every change, shown when a session starts, and leads the daily report', () => {
    const at = (f) => readFileSync(`../${f}`, 'utf8');
    expect(at('.github/workflows/ci.yml')).toContain('scripts/open-gaps.mjs --guard');
    expect(at('.claude/settings.json')).toContain('scripts/open-gaps.mjs');
    expect(at('.github/workflows/review-watcher.yml')).toContain('scripts/open-gaps.mjs --report');
  });
});
