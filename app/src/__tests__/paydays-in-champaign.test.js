// The clocks change in Champaign and not on the test machines (DR-2333): a payday after
// November's change came out a day early on the family's phones while every test passed.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const lib = join(process.cwd(), 'src', 'lib');
const inZone = (TZ, code) =>
  execFileSync(process.execPath, ['--input-type=module', '-e', code], { env: { ...process.env, TZ }, encoding: 'utf8', timeout: 20000 }).trim();
const next = (dates, TZ) =>
  inZone(
    TZ,
    `import { detectRecurring } from ${JSON.stringify(`file://${lib}/recurring-payments.js`)};
     const rows = ${JSON.stringify(dates)}.map((date, i) => ({ id: 'r' + i, date, description: 'ACME PAYROLL', amount: 1500 }));
     const [r] = detectRecurring(rows, { direction: 'in', nowMs: Date.parse(rows.at(-1).date) });
     const d = r && r.nextExpected; console.log(d ? [d.getMonth() + 1, d.getDate(), d.getHours()].join(' ') : 'none');`
  );

it.each(['America/Chicago', 'UTC'])('the next payday keeps its day across both clock changes in %s', (TZ) => {
  expect(next(['2026-09-25', '2026-10-09', '2026-10-23'], TZ)).toBe('11 6 0');
  expect(next(['2027-02-05', '2027-02-19', '2027-03-05'], TZ)).toBe('3 19 0');
});
