// =============================================================================
// budget-workbook — read a household's own monthly budget workbook
// =============================================================================
// A household's "Monthly budget" and "Debt snowball" workbook holds a year of
// planned amounts by line, in sections (money in, a rental business, a practice,
// home and family, loans, cards), and a debt list with balances, rates and
// payments. The Upload card reads bank activity; it cannot read a PLAN. This reads
// the plan and turns it into planned amounts for the household budget
// (lib/household-budget.js), for ONE approval. Nothing is saved here.
//
//   · every number is read from the file's own cells; nothing is computed into a
//     figure the file did not carry, except the monthly sums a person approves;
//   · Poe Properties and TLC lines are kept apart: their money in and out is shown,
//     never counted as household income or household spending;
//   · each line gets a SUGGESTED bucket; an unclear line is left for the person
//     to choose and stays out of the plan until they do;
//   · debt balances and rates are the workbook's own estimates: labeled as such.
// Pure: rows in (arrays of cells), plan out.
// =============================================================================
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const text = (v) => (v == null ? '' : String(v).trim());

/** Sheet detection: a "Monthly budget" sheet with the twelve month headers. */
export function isBudgetWorkbook(sheets) {
  const rows = sheets && sheets['Monthly budget'];
  return !!rows && rows.some((r) => MONTHS.every((m, i) => text(r && r[2 + i]) === m));
}

// Where a line belongs by default. 'review' = the person decides; nothing is guessed.
const SECTION_SIDE = (name) => {
  const s = name.toLowerCase();
  if (s.includes('money in')) return 'in';
  if (s.includes('propert') || s.includes('rental')) return 'properties';
  if (s.includes('tlc') || s.includes('practice') || s.includes('therapy')) return 'practice';
  if (s.includes('loans') || s.includes('cards')) return 'debt';
  if (s.includes('home')) return 'home';
  return 'other';
};
const SUGGEST_HOME = [
  [/giving|tithe|offering/i, 'giving'],
  [/hair|nails|fun|gift|birthday|christmas|subscription|streaming|dining|entertain/i, 'discretionary'],
  [
    /mortgage|electric|gas|utilit|water|sanitary|recycling|internet|cable|phone|insurance|food|grocer|household|charging|upkeep|tuition|orthodont|medical|dental/i,
    'necessities',
  ],
];
export function suggestBucket(sectionName, label) {
  const side = SECTION_SIDE(sectionName);
  if (side === 'properties' || side === 'practice') return 'business';
  if (side === 'debt') return 'debt';
  if (side === 'in') {
    if (/rent|tlc|receipts/i.test(label)) return 'business';
    if (/payroll|church|salary|wage/i.test(label)) return 'income';
    return 'review';
  }
  if (side === 'home') {
    for (const [re, b] of SUGGEST_HOME) if (re.test(label)) return b;
  }
  return 'review';
}

/** Parse the "Monthly budget" and "Debt snowball" sheets. */
export function parseBudgetSheets(sheets) {
  const rows = sheets['Monthly budget'] || [];
  const title = text(rows[0] && rows[0][0]);
  const year = Number((title.match(/\b(20\d\d)\b/) || [])[1]) || null;
  const sections = [];
  let cur = null;
  for (const r of rows) {
    const label = text(r[0]);
    if (!label) continue;
    const monthly = num(r[1]);
    const byMonth = MONTHS.map((_, i) => num(r[2 + i]));
    const isLine = monthly != null || byMonth.some((v) => v != null);
    if (!isLine) {
      if (/^(item|month)$/i.test(label) || /monthly budget|planning estimates/i.test(label)) continue;
      cur = { name: label, lines: [] };
      sections.push(cur);
      continue;
    }
    if (!cur || /total|left over|shortage|extra to|cushion|balance|changes to try|refund/i.test(label)) continue;
    cur.lines.push({ label, monthly: monthly == null ? 0 : round2(monthly), byMonth: byMonth.map((v) => (v == null ? 0 : round2(v))), note: text(r[15]) });
  }
  const snow = sheets['Debt snowball'] || [];
  const debts = [];
  let head = snow.findIndex((r) => /opening balance/i.test(text(r && r[1])));
  if (head >= 0) {
    const cols = snow[head].map(text);
    const monthStart = cols.findIndex((c) => c === 'Jan');
    for (let i = head + 1; i < snow.length; i += 1) {
      const r = snow[i];
      const label = text(r[0]);
      if (!label) continue;
      if (/^total$/i.test(label)) break;
      const opening = num(r[1]);
      if (opening == null) continue;
      const bal = monthStart >= 0 ? MONTHS.map((_, k) => num(r[monthStart + k])) : [];
      debts.push({ label, opening: round2(opening), rate: num(r[2]), regular: round2(num(r[3]) || 0), third: round2(num(r[4]) || 0), monthEnd: bal });
    }
  }
  return { title, year, sections, debts };
}

/**
 * Turn the parse into planned amounts per month.
 * @param choices { [label]: bucket } the person's own choices (they win over suggestions)
 */
export function planFromBudget(parsed, choices = {}) {
  const year = parsed.year || new Date().getFullYear();
  const months = {};
  const left = [];
  const apart = { properties: { in: 0, out: 0 }, practice: { in: 0, out: 0 } };
  const lines = [];
  for (const sec of parsed.sections) {
    for (const ln of sec.lines) {
      const side = SECTION_SIDE(sec.name);
      const suggested = suggestBucket(sec.name, ln.label);
      const bucket = choices[ln.label] || suggested;
      lines.push({ section: sec.name, side, label: ln.label, monthly: ln.monthly, suggested, bucket, note: ln.note });
      if (bucket === 'review') {
        left.push({ label: ln.label, monthly: ln.monthly });
        continue;
      }
      if (bucket === 'business') {
        const k = side === 'practice' ? 'practice' : 'properties';
        if (sec.name.toLowerCase().includes('money in')) apart[/tlc/i.test(ln.label) ? 'practice' : 'properties'].in += ln.monthly;
        else apart[k].out += ln.monthly;
        continue;
      }
      const target = bucket === 'debt' ? 'necessities' : bucket;
      if (!['income', 'necessities', 'discretionary', 'giving', 'savings'].includes(target)) continue;
      ln.byMonth.forEach((v, i) => {
        const key = `${year}-${String(i + 1).padStart(2, '0')}`;
        const m = months[key] || (months[key] = { income: 0, necessities: 0, discretionary: 0, savings: null, giving: 0, debtPayments: 0 });
        m[target] = round2((m[target] || 0) + v);
        if (bucket === 'debt') m.debtPayments = round2(m.debtPayments + v);
      });
    }
  }
  const debtTotals = {
    opening: round2(parsed.debts.reduce((s, d) => s + d.opening, 0)),
    regular: round2(parsed.debts.reduce((s, d) => s + d.regular, 0)),
    yearEnd: parsed.debts.length && parsed.debts.every((d) => d.monthEnd[11] != null) ? round2(parsed.debts.reduce((s, d) => s + d.monthEnd[11], 0)) : null,
    count: parsed.debts.length,
  };
  for (const k of ['properties', 'practice']) {
    apart[k].in = round2(apart[k].in);
    apart[k].out = round2(apart[k].out);
  }
  return { year, months, lines, left, leftTotal: round2(left.reduce((s, l) => s + l.monthly, 0)), apart, debtTotals };
}
