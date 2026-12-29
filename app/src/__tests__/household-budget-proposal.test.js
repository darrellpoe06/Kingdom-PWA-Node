import { describe, it, expect } from 'vitest';
import { proposeFromWorkbook } from '../lib/household-budget-proposal.js';
import { withPlan, budgetSettings, planFor } from '../lib/household-budget.js';

const pkg = {
  projected: [
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Payroll', inflow: 3000, outflow: 0 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Mortgage', inflow: 0, outflow: 1000 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Utilities', inflow: 0, outflow: 200 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Subscription', inflow: 0, outflow: 50 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Giving', inflow: 0, outflow: 300 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Unclassified – review', inflow: 0, outflow: 80 },
    { fundingEntity: 'Personal', budgetMonth: '2027-01', category: 'Internal transfer – confirm pair', inflow: 400, outflow: 0 },
    { fundingEntity: 'TLC', budgetMonth: '2027-01', category: 'Payroll', inflow: 9999, outflow: 0 },
    { fundingEntity: 'Poe Properties', budgetMonth: '2027-01', category: 'Mortgage', inflow: 0, outflow: 7777 },
    { fundingEntity: 'Personal', budgetMonth: '2027-02', category: 'Payroll', inflow: 3000, outflow: 0 },
  ],
};

describe('the plan proposed from the staged workbook', () => {
  const p = proposeFromWorkbook(pkg);
  it('reads only the Personal entity, never Poe Properties or TLC', () => {
    expect(p.months['2027-01'].income).toBe(3000);
    expect(p.months['2027-01'].necessities).toBe(1200);
    expect(p.months['2027-01'].discretionary).toBe(50);
    expect(p.months['2027-01'].giving).toBe(300);
  });
  it('leaves out unclear categories and transfers, and says how many', () => {
    expect(p.leftOut).toBe(2);
    expect(p.leftOutByCategory['Unclassified – review']).toBe(1);
  });
  it('proposes no savings amount: the workbook has none, so it stays unset', () => {
    expect(p.months['2027-01'].savings).toBeNull();
  });
  it('is labeled tentative and writes nothing until approved', () => {
    expect(p.tentative).toBe(true);
    let mp = null;
    for (const [month, plan] of Object.entries(p.months)) mp = withPlan(mp, { month, plan, who: 'household' });
    expect(Object.keys(budgetSettings({ moneyPlan: mp }).plans)).toEqual(['2027-01', '2027-02']);
    expect(planFor(budgetSettings({ moneyPlan: mp }), '2027-01').savings).toBeNull();
  });
});
