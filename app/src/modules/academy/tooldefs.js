// The thirteen tools: what each asks and what it works out. One form draws them all (Tools.jsx).
import { num, payment, principalFor, payoff, lines, payDown } from './toolmath.js';

export const money = (v) => v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
export const pct = (v) => `${v.toFixed(1)}%`;
export const span = (months) => {
  if (months === null) return 'Not paid off within 50 years';
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y && `${y} year${y === 1 ? '' : 's'}`, (m || !y) && `${m} month${m === 1 ? '' : 's'}`].filter(Boolean).join(' ');
};
const share = (part, whole) => (whole > 0 ? pct((part / whole) * 100) : 'Enter the figures above');

const f = (id, label, start = '') => ({ id, label, start });
const area = (id, label) => ({ id, label, start: '', area: true });
const BUDGET = ['Giving', 'Housing', 'Utilities', 'Food', 'Transportation', 'Insurance', 'Debt payments', 'Savings', 'Everything else'];
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-');

export const TOOL_DEFS = Object.freeze({
  assessment: {
    fields: [
      f('income', 'Monthly take-home income'),
      f('expenses', 'Monthly living expenses'),
      f('debts', 'Monthly debt payments'),
      f('saved', 'Emergency savings now'),
    ],
    run: (v) => {
      const out = num(v.expenses) + num(v.debts);
      return [
        ['Left over each month', money(num(v.income) - out)],
        ['Share of income going to debt', share(num(v.debts), num(v.income))],
        ['Months your savings would cover', out > 0 ? (num(v.saved) / out).toFixed(1) : 'Enter your expenses'],
      ];
    },
  },
  tithing: {
    fields: [f('income', 'Monthly income'), f('tithe', 'Tithe, percent', '10'), f('offering', 'Offerings each month')],
    run: (v) => {
      const tithe = (num(v.income) * num(v.tithe)) / 100;
      const all = tithe + num(v.offering);
      return [
        ['Tithe', money(tithe)],
        ['Total giving each month', money(all)],
        ['Total giving each year', money(all * 12)],
        ['Left after giving', money(num(v.income) - all)],
      ];
    },
  },
  budget: {
    fields: [f('income', 'Monthly take-home income'), ...BUDGET.map((c) => f(slug(c), c))],
    run: (v) => {
      const total = BUDGET.reduce((s, c) => s + num(v[slug(c)]), 0);
      return [
        ['Assigned', money(total)],
        ['Still to assign (below zero means overspent)', money(num(v.income) - total)],
        ['Share of income assigned', share(total, num(v.income))],
      ];
    },
  },
  savings: {
    fields: [f('goal', 'Savings goal'), f('saved', 'Saved so far'), f('monthly', 'Added each month')],
    run: (v) => {
      const need = Math.max(num(v.goal) - num(v.saved), 0);
      const months = need === 0 ? 0 : num(v.monthly) > 0 ? Math.ceil(need / num(v.monthly)) : null;
      return [
        ['Still needed', money(need)],
        ['Time to reach it', months === null ? 'Enter what you add each month' : span(months)],
      ];
    },
  },
  debt: {
    fields: [area('debts', 'One debt per line: name, balance, interest rate %, minimum payment'), f('extra', 'Extra you can pay each month')],
    run: (v) => {
      const debts = lines(v.debts).map((d) => ({ name: d.name, balance: d.values[0], rate: d.values[1] || 0, minimum: d.values[2] || 0 }));
      if (!debts.length) return [['Your debts', 'Add at least one line, for example: Card, 2500, 24, 75']];
      const snow = payDown(debts, num(v.extra), 'snowball');
      const aval = payDown(debts, num(v.extra), 'avalanche');
      return [
        ['Snowball (smallest balance first)', `${span(snow.months)}${snow.months ? `, ${money(snow.interest)} interest` : ''}`],
        ['Avalanche (highest rate first)', `${span(aval.months)}${aval.months ? `, ${money(aval.interest)} interest` : ''}`],
      ];
    },
  },
  affordability: {
    fields: [
      f('income', 'Monthly income before tax'),
      f('debts', 'Other monthly debt payments'),
      f('limit', 'Most of your income for housing and debt, percent', '36'),
      f('down', 'Down payment'),
      f('rate', 'Mortgage interest rate, percent'),
      f('years', 'Loan length, years', '30'),
      f('escrow', 'Property tax and insurance each month'),
    ],
    run: (v) => {
      const housing = Math.max((num(v.income) * num(v.limit)) / 100 - num(v.debts), 0);
      const loan = principalFor(housing - num(v.escrow), num(v.rate), num(v.years));
      return [
        ['Housing payment within your limit', money(housing)],
        ['Loan that payment carries', money(loan)],
        ['Home price with your down payment', money(loan + num(v.down))],
      ];
    },
  },
  deal: {
    fields: [
      f('price', 'Purchase price'),
      f('down', 'Down payment'),
      f('closing', 'Closing and repair costs paid in cash'),
      f('rate', 'Loan interest rate, percent'),
      f('years', 'Loan length, years', '30'),
      f('rent', 'Monthly rent'),
      f('expenses', 'Monthly operating expenses (tax, insurance, upkeep, fees)'),
      f('vacancy', 'Vacancy allowance, percent', '8'),
    ],
    run: (v) => {
      const noi = (num(v.rent) * (1 - num(v.vacancy) / 100) - num(v.expenses)) * 12;
      const debt = payment(Math.max(num(v.price) - num(v.down), 0), num(v.rate), num(v.years)) * 12;
      return [
        ['Loan payment each month', money(debt / 12)],
        ['Cash flow each month', money((noi - debt) / 12)],
        ['Net operating income each year', money(noi)],
        ['Capitalization rate', share(noi, num(v.price))],
        ['Cash-on-cash return', share(noi - debt, num(v.down) + num(v.closing))],
      ];
    },
  },
  seventy: {
    fields: [f('arv', 'After repair value'), f('repairs', 'Repair costs'), f('rule', 'Rule, percent', '70')],
    run: (v) => [['Maximum offer', money((num(v.arv) * num(v.rule)) / 100 - num(v.repairs))]],
  },
  payoff: {
    fields: [f('balance', 'Mortgage balance'), f('rate', 'Interest rate, percent'), f('years', 'Years remaining'), f('extra', 'Extra principal each month')],
    run: (v) => {
      const due = payment(num(v.balance), num(v.rate), num(v.years));
      if (!due) return [['Result', 'Enter the balance and years remaining']];
      const plain = payoff(num(v.balance), num(v.rate), due);
      const faster = payoff(num(v.balance), num(v.rate), due + num(v.extra));
      return [
        ['Principal and interest each month', money(due)],
        ['Paid off as scheduled in', span(plain.months)],
        ['Paid off with the extra in', span(faster.months)],
        ['Interest saved', money(Math.max(plain.interest - faster.interest, 0))],
      ];
    },
  },
  refinance: {
    fields: [
      f('value', 'Property value'),
      f('balance', 'Loan balance now'),
      f('now', 'Loan payment now, each month'),
      f('ltv', 'New loan as a percent of value', '75'),
      f('rate', 'New interest rate, percent'),
      f('years', 'New loan length, years', '30'),
      f('costs', 'Refinance closing costs'),
      f('rent', 'Monthly rent'),
      f('expenses', 'Monthly expenses other than the loan'),
    ],
    run: (v) => {
      const loan = (num(v.value) * num(v.ltv)) / 100;
      const next = payment(loan, num(v.rate), num(v.years));
      const spare = num(v.rent) - num(v.expenses);
      return [
        ['New loan', money(loan)],
        ['Cash to you after payoff and costs', money(loan - num(v.balance) - num(v.costs))],
        ['Equity left in the property', money(num(v.value) - loan)],
        ['New payment each month', money(next)],
        ['Cash flow each month, before and after', `${money(spare - num(v.now))} → ${money(spare - next)}`],
      ];
    },
  },
  profit: {
    fields: [
      f('rent', 'Monthly rent'),
      f('mortgage', 'Mortgage payment'),
      f('tax', 'Property tax each month'),
      f('insurance', 'Insurance each month'),
      f('other', 'Other monthly costs'),
      f('vacancy', 'Vacancy, percent of rent', '8'),
      f('repairs', 'Repairs reserve, percent of rent', '5'),
      f('capital', 'Major replacements reserve, percent of rent', '5'),
      f('manage', 'Management, percent of rent', '0'),
    ],
    run: (v) => {
      const set = (num(v.rent) * (num(v.vacancy) + num(v.repairs) + num(v.capital) + num(v.manage))) / 100;
      const profit = num(v.rent) - set - num(v.mortgage) - num(v.tax) - num(v.insurance) - num(v.other);
      return [
        ['Set aside each month', money(set)],
        ['Profit each month', money(profit)],
        ['Profit each year', money(profit * 12)],
      ];
    },
  },
  portfolio: {
    fields: [
      f('owned', 'Rental properties you own'),
      f('each', 'Monthly profit per property'),
      f('goal', 'Monthly income you want'),
      f('pace', 'Properties you plan to add each year', '1'),
    ],
    run: (v) => {
      if (!num(v.each)) return [['Result', 'Enter the profit per property']];
      const need = Math.ceil(num(v.goal) / num(v.each));
      const more = Math.max(need - num(v.owned), 0);
      return [
        ['Properties needed', String(need)],
        ['More to acquire', String(more)],
        ['Years at your pace', more === 0 ? '0' : num(v.pace) ? String(Math.ceil(more / num(v.pace))) : 'Enter your yearly pace'],
      ];
    },
  },
  legacy: {
    fields: [
      area('own', 'What you own, one per line: name, value'),
      area('owe', 'What you owe, one per line: name, amount'),
      area('plan', 'Who should receive what, and who to contact'),
    ],
    run: (v) => {
      const sum = (t) => lines(t).reduce((s, l) => s + l.values[0], 0);
      return [
        ['Total owned', money(sum(v.own))],
        ['Total owed', money(sum(v.owe))],
        ['Net worth', money(sum(v.own) - sum(v.owe))],
      ];
    },
  },
});

export const startValues = (id) => Object.fromEntries((TOOL_DEFS[id]?.fields || []).map((x) => [x.id, x.start]));
