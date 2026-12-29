// =============================================================================
// household-budget-proposal — planned monthly amounts from the staged workbook
// =============================================================================
// Darrell and Christina: "Do not ask us to reenter information already provided.
// Prepare necessary financial changes for one batch approval."  The staged workbook
// (lib/money-workbook-staging.js, kept on the device that uploaded it) already holds
// the household's projected rows by budget month and category. This turns the
// PERSONAL entity's projected rows into one proposed plan per month. Nothing is
// saved here: the screen shows it, and ONE approval writes every month.
//   · only the Personal entity is read; Poe Properties and TLC rows are never counted;
//   · a category the workbook itself marks unclear or a transfer is LEFT OUT and counted,
//     so the screen can say how many rows the plan does not cover;
//   · the workbook has no savings plan, so savings stays unset, never zero.
// Pure.
// =============================================================================
const PLAN_BUCKET = {
  payroll: 'income',
  mortgage: 'necessities',
  utilities: 'necessities',
  insurance: 'necessities',
  debt: 'necessities',
  subscription: 'discretionary',
  giving: 'giving',
};
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function proposeFromWorkbook(pkg, { entity = 'Personal' } = {}) {
  const months = {};
  const left = {};
  let rows = 0;
  let leftOut = 0;
  for (const r of (pkg && pkg.projected) || []) {
    if (!r || r.fundingEntity !== entity || !/^\d{4}-\d{2}$/.test(String(r.budgetMonth || ''))) continue;
    const key = String(r.category || '')
      .trim()
      .toLowerCase();
    const bucket = PLAN_BUCKET[key];
    if (!bucket) {
      leftOut += 1;
      left[r.category || 'no category'] = (left[r.category || 'no category'] || 0) + 1;
      continue;
    }
    const amount = bucket === 'income' ? Number(r.inflow) || 0 : Number(r.outflow) || 0;
    const m = months[r.budgetMonth] || (months[r.budgetMonth] = { income: 0, necessities: 0, discretionary: 0, savings: null, giving: 0 });
    m[bucket] += amount;
    rows += 1;
  }
  for (const m of Object.values(months)) for (const k of ['income', 'necessities', 'discretionary', 'giving']) m[k] = round2(m[k]);
  return { months, rows, leftOut, leftOutByCategory: left, tentative: true, source: 'staged workbook, projected rows (date and amount still to be verified)' };
}
