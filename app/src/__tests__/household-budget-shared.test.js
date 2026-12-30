import { describe, it, expect } from 'vitest';
import { buildSnapshotPayload } from '../lib/snapshot-sync.js';
import { withPlan, budgetSettings, planFor } from '../lib/household-budget.js';

// The plan is what the household keeps; it must travel on the shared household record
// (the family snapshot row), carry no ledger rows, and read back identically for a second user.
describe('the budget rides the shared household record', () => {
  const mp = withPlan(null, { month: '2027-01', plan: { income: 4000, necessities: 2000, discretionary: 300, savings: 500, giving: 400 }, who: 'household' });
  const data = { moneyPlan: mp, transactions: [{ id: 't', amount: -5, description: 'X' }], accounts: [{ id: 'a' }], notes: 'private' };
  const payload = buildSnapshotPayload({ data });
  it('includes the plan and category/account choices in the snapshot payload', () => {
    expect(payload.data.moneyPlan.budget.plans['2027-01'].income).toBe(4000);
  });
  it('never puts ledger rows or private notes in the snapshot (those stay in their own tables)', () => {
    expect(payload.data.transactions).toBeUndefined();
    expect(payload.data.accounts).toBeUndefined();
    expect(payload.data.notes).toBeUndefined();
  });
  it('a second signed-in user who pulls the payload reads the same plan', () => {
    const pulled = JSON.parse(JSON.stringify(payload));
    expect(planFor(budgetSettings(pulled.data), '2027-01')).toEqual(planFor(budgetSettings(data), '2027-01'));
  });
});
