#!/usr/bin/env node
// open-gaps: the true list of what we left open, and the brake on leaving it there (DR-2486).
//
//   node scripts/open-gaps.mjs            the list, the latest first (shown when a session starts)
//   node scripts/open-gaps.mjs --report   the same, as markdown for the rolling issue
//   node scripts/open-gaps.mjs --guard    refuses a NEW decision record while an old gap is more than GRACE days past its day
//
// Only the "## Gaps" tables are read (DR-2342), the last cell of each row: that is the one place an open gap is written as open.
// Dates anywhere else in the records are history, and counting them as overdue buried the real ones.
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { openPeople } from './people-on-record.mjs';

const DIR = join(import.meta.dirname, '..', 'docs', 'decisions');
export const GRACE = 3;
const DAY = 86400000;

/** The rows of a record's gap table, without its heading. */
export function gapRows(md) {
  const part = (/^## Gaps\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(md) || [])[1] || '';
  return part
    .split('\n')
    .filter((l) => /^\|/.test(l) && !/^\|\s*:?-/.test(l))
    .slice(1)
    .map((l) =>
      l
        .replace(/^\||\|\s*$/g, '')
        .split(/(?<!\\)\|/)
        .map((c) => c.trim())
    );
}
/** The ones still open: { id, what, next, due }. A row is open by the first word of its last cell. */
export function openGaps(records) {
  return records.flatMap(({ id, md }) =>
    gapRows(md)
      .filter((c) => /^\**open\b/i.test(c.at(-1) || ''))
      .map((c) => ({ id, what: c[0], next: c.at(-1), due: (/re-review:?\s*`?(\d{4}-\d\d-\d\d)/.exec(c.at(-1)) || [])[1] || null }))
  );
}
export const daysLate = (gap, today) => (gap.due ? Math.round((Date.parse(today) - Date.parse(gap.due)) / DAY) : Infinity);
export const byDue = (gaps) => [...gaps].sort((a, b) => String(a.due || '').localeCompare(String(b.due || '')) || a.id.localeCompare(b.id));

/** Why new work may not land, or [] when it may. Changing what already exists is never held: that is how a gap gets closed. */
export function refusal(gaps, newRecords, today, grace = GRACE) {
  if (!newRecords.length) return [];
  return byDue(gaps.filter((g) => daysLate(g, today) > grace));
}

const read = () =>
  readdirSync(DIR)
    .filter((f) => /^DR-\d+.*\.md$/.test(f))
    .map((f) => ({ id: f.slice(0, 7), md: readFileSync(join(DIR, f), 'utf8') }));
const line = (g, today) => {
  const n = daysLate(g, today);
  const when = n === Infinity ? 'NO DAY' : n > 0 ? `${n} day${n === 1 ? '' : 's'} late` : n === 0 ? 'today' : g.due;
  return `${when} · ${g.id} · ${g.what} · ${g.next.replace(/^\**open\**:?\s*/i, '').replace(/[;,.]?\s*`?re-review:?\s*`?\d{4}-\d\d-\d\d`?/, '')}`;
};
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());

if (process.argv[1] === import.meta.filename) {
  const day = today();
  const gaps = byDue([...openGaps(read()), ...openPeople(JSON.parse(readFileSync(join(import.meta.dirname, 'people-on-record.json'), 'utf8')))]);
  const due = gaps.filter((g) => daysLate(g, day) >= 0);
  if (process.argv.includes('--guard')) {
    let added;
    try {
      added = execFileSync('git', ['diff', '--name-only', '--diff-filter=A', 'origin/main...HEAD', '--', 'docs/decisions/'], { encoding: 'utf8', cwd: DIR })
        .split('\n')
        .filter((f) => /\/DR-\d+/.test(f));
    } catch {
      console.log('open-gaps: not checked here, there is no main to compare with.');
      process.exit(0);
    }
    const why = refusal(gaps, added, day);
    if (why.length) {
      console.error(`open-gaps: FAIL. New work waits: ${why.length} gap(s) we wrote down are more than ${GRACE} days past their day.`);
      console.error('Close each one, or write in its row what was found when it was looked at and the next day.\n');
      for (const g of why) console.error(`  ${line(g, day)}`);
      process.exit(1);
    }
    console.log(`open-gaps: OK. ${gaps.length} open, ${due.length} due, none more than ${GRACE} days late.`);
  } else if (process.argv.includes('--report')) {
    console.log(`**Open gaps due now (${due.length})** of ${gaps.length} open. From the gap tables only (DR-2486).\n`);
    for (const g of due) console.log(`- ${line(g, day)}`);
    console.log(`\n**Next**\n`);
    for (const g of gaps.filter((x) => daysLate(x, day) < 0).slice(0, 25)) console.log(`- ${line(g, day)}`);
  } else {
    console.log(`OPEN GAPS: ${due.length} due now, ${gaps.length} open in all. These come before new work (DR-2486).`);
    for (const g of [...due, ...gaps.filter((x) => daysLate(x, day) < 0 && daysLate(x, day) >= -2)].slice(0, 30))
      console.log(`- ${line(g, day).slice(0, 260)}`);
  }
}
