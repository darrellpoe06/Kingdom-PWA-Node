import { describe, expect, it } from 'vitest';
import { payment, principalFor, payoff, payDown, lines } from '../modules/academy/toolmath.js';
import { TOOL_DEFS, startValues, span } from '../modules/academy/tooldefs.js';
import { TOOLS } from '../modules/academy/catalog.js';

const out = (id, values) => Object.fromEntries(TOOL_DEFS[id].run({ ...startValues(id), ...values }));

describe('the loan arithmetic', () => {
  it('matches the published payment on a 30-year loan', () => {
    expect(payment(200000, 6, 30)).toBeCloseTo(1199.1, 2);
    expect(principalFor(1199.101, 6, 30)).toBeCloseTo(200000, 0);
    expect(payment(1200, 0, 1)).toBe(100);
  });
  it('clears a loan on schedule, and says so when it never would', () => {
    expect(payoff(200000, 6, payment(200000, 6, 30)).months).toBe(360);
    expect(payoff(10000, 24, 100).months).toBeNull();
    expect(span(null)).toMatch(/Not paid off/);
    expect(span(14)).toBe('1 year 2 months');
  });
  it('orders debts two ways, and the highest rate first never costs more', () => {
    const debts = [
      { balance: 500, rate: 5, minimum: 25 },
      { balance: 3000, rate: 25, minimum: 90 },
    ];
    const snow = payDown(debts, 100, 'snowball');
    const aval = payDown(debts, 100, 'avalanche');
    expect(aval.interest).toBeLessThan(snow.interest);
    expect(payDown([{ balance: 100, rate: 0, minimum: 50 }], 0, 'snowball')).toEqual({ months: 2, interest: 0 });
  });
});

describe('the thirteen tools', () => {
  it('has a calculation for every tool listed, and none fails on an empty form', () => {
    expect(Object.keys(TOOL_DEFS).sort()).toEqual(TOOLS.map((t) => t.id).sort());
    for (const t of TOOLS)
      for (const [label, value] of TOOL_DEFS[t.id].run(startValues(t.id))) expect(`${label}: ${value}`).not.toMatch(/NaN|Infinity|undefined/);
  });
  it('works the figures a reader can check by hand', () => {
    expect(out('seventy', { arv: '200,000', repairs: '30000' })['Maximum offer']).toBe('$110,000');
    expect(out('tithing', { income: '4000', offering: '50' })['Total giving each month']).toBe('$450');
    expect(out('savings', { goal: '1000', saved: '400', monthly: '250' })['Time to reach it']).toBe('3 months');
    expect(out('portfolio', { owned: '1', each: '300', goal: '1500', pace: '2' })['Years at your pace']).toBe('2');
    expect(out('legacy', { own: 'House, 150000\nCar, 10000', owe: 'Mortgage, 90000' })['Net worth']).toBe('$70,000');
    const deal = out('deal', { price: '100000', down: '100000', rent: '1000', expenses: '200', vacancy: '0' });
    expect(deal['Cash flow each month']).toBe('$800');
    expect(deal['Capitalization rate']).toBe('9.6%');
  });
  it('keeps a thousands comma inside its number', () => {
    expect(lines('Card, 2,500, 24, 75')).toEqual([{ name: 'Card', values: [2500, 24, 75] }]);
    expect(lines('House,150000')).toEqual([{ name: 'House', values: [150000] }]);
    expect(out('legacy', { own: 'House, $150,000', owe: '' })['Net worth']).toBe('$150,000');
  });
  it('skips a line it cannot read', () => {
    expect(lines('Card, 500, 20, 25\nnonsense\n, 4')).toEqual([{ name: 'Card', values: [500, 20, 25] }]);
  });
});
