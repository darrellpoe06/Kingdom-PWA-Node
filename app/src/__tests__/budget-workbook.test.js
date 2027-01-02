import { describe, it, expect } from 'vitest';
import { isBudgetWorkbook, parseBudgetSheets, planFromBudget, suggestBucket } from '../lib/budget-workbook.js';

const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const line = (label, monthly, over = {}) => [label, monthly, ...M.map((_, i) => (over[i] != null ? over[i] : monthly)), monthly * 12, 'note'];
// Invented figures; the layout mirrors a planning workbook.
const sheets = {
  'Monthly budget': [
    ['2031 monthly budget'],
    ['Planning estimates.'],
    ['Item', 'Monthly amount', ...M, 'Year', 'Basis'],
    ['MONEY IN'],
    line('Main payroll', 3000, { 5: 4000 }),
    line('Side rent', 1000),
    line('TLC receipts', 500),
    line('Total in', 4500),
    ['POE PROPERTIES'],
    line('Rental mortgage', 400),
    line('Rental total', 400),
    ['TLC THERAPY'],
    line('Software', 100),
    ['HOME AND FAMILY'],
    line('Home mortgage', 1200),
    line('Giving', 300),
    line('Hair, nails, fun', 80),
    line('Mystery item', 55),
    line('Home and family total', 1635),
    ['LOANS'],
    line('Car loan', 250),
    line('Loans total', 250),
    ['RESULT'],
    line('Total out', 2385),
    line('Left over as things stand', 2115),
  ],
  'Debt snowball': [
    ['Debt snowball 2031'],
    ['note'],
    ['Balance at month end', 'Opening balance', 'Interest rate', 'Regular monthly payment', 'Third payment', ...M],
    ['Card A', 500, 0.2, 50, 0, ...M.map((_, i) => 500 - 40 * (i + 1))],
    ['Card B', 1000, 0, 100, 50, ...M.map((_, i) => 1000 - 100 * (i + 1))],
    ['Total', 1500, null, 150, 50],
  ],
};

describe('reading a household budget workbook', () => {
  it('recognises the layout by its twelve month headings', () => {
    expect(isBudgetWorkbook(sheets)).toBe(true);
    expect(isBudgetWorkbook({ 'Monthly budget': [['Date', 'Amount']] })).toBe(false);
    expect(isBudgetWorkbook({})).toBe(false);
  });
  it('reads sections and lines from the file, skipping total and result rows', () => {
    const p = parseBudgetSheets(sheets);
    expect(p.year).toBe(2031);
    expect(p.sections.map((s) => s.name)).toEqual(['MONEY IN', 'POE PROPERTIES', 'TLC THERAPY', 'HOME AND FAMILY', 'LOANS', 'RESULT']);
    expect(p.sections[0].lines.map((l) => l.label)).toEqual(['Main payroll', 'Side rent', 'TLC receipts']);
    expect(p.sections[0].lines[0].byMonth[5]).toBe(4000);
  });
  it('reads the debt list as the file states it', () => {
    const p = parseBudgetSheets(sheets);
    expect(p.debts.map((d) => d.label)).toEqual(['Card A', 'Card B']);
    expect(p.debts[0]).toMatchObject({ opening: 500, rate: 0.2, regular: 50 });
    expect(p.debts[1].monthEnd[11]).toBe(-200);
  });
  it('suggests a bucket only where it is clear, and leaves the rest for a choice', () => {
    expect(suggestBucket('HOME AND FAMILY', 'Giving')).toBe('giving');
    expect(suggestBucket('HOME AND FAMILY', 'Hair, nails, fun')).toBe('discretionary');
    expect(suggestBucket('HOME AND FAMILY', 'Home mortgage')).toBe('necessities');
    expect(suggestBucket('HOME AND FAMILY', 'Mystery item')).toBe('review');
    expect(suggestBucket('MONEY IN', 'Side rent')).toBe('business');
  });
  it('keeps business money apart and out of the household plan', () => {
    const plan = planFromBudget(parseBudgetSheets(sheets));
    expect(plan.months['2031-01'].income).toBe(3000);
    expect(plan.months['2031-06'].income).toBe(4000);
    expect(plan.apart.properties).toEqual({ in: 1000, out: 400 });
    expect(plan.apart.practice).toEqual({ in: 500, out: 100 });
  });
  it('counts a loan payment once, inside necessities, and names it', () => {
    const m = planFromBudget(parseBudgetSheets(sheets)).months['2031-01'];
    expect(m.necessities).toBe(1200 + 250);
    expect(m.debtPayments).toBe(250);
    expect(m.giving).toBe(300);
    expect(m.discretionary).toBe(80);
  });
  it('leaves an unclear line out and says how much, until the person chooses', () => {
    const open = planFromBudget(parseBudgetSheets(sheets));
    expect(open.left).toEqual([{ label: 'Mystery item', monthly: 55 }]);
    expect(open.leftTotal).toBe(55);
    const chosen = planFromBudget(parseBudgetSheets(sheets), { 'Mystery item': 'discretionary' });
    expect(chosen.left).toEqual([]);
    expect(chosen.months['2031-01'].discretionary).toBe(135);
  });
  it('never invents a savings plan', () => {
    const m = planFromBudget(parseBudgetSheets(sheets)).months['2031-01'];
    expect(m.savings).toBeNull();
  });
  it("totals the debt list as the file states it, labelled as the workbook's own", () => {
    const t = planFromBudget(parseBudgetSheets(sheets)).debtTotals;
    expect(t).toEqual({ opening: 1500, regular: 150, yearEnd: 20 + -200, count: 2 });
  });
});
