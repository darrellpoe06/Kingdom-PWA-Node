// DR-2302. Darrell, 2026-12-24: "tenants pay off $100000 in 10 years... we borrow against it 80% for a down-payment on a
// 30 unit new build", and "PoeTech has our money tab... integration should be obvious and not undermine the other space."
import { describe, it, expect, afterEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { homeEquity, levelUp, monthlyPayment } from '../lib/level-up.js';
import MoneyLevelUp from '../components/money/MoneyLevelUp.jsx';
import { OurHomes } from '../modules/properties/DevelopmentTab.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const HOMES = [
  { id: 'a', name: 'First', estimatedValue: 100000, mortgage: { balance: 0 } },
  { id: 'b', name: 'Second', estimatedValue: 100000, mortgage: { balance: 60000, rate: 6, monthlyPI: 666.13 } },
  { id: 'c', name: 'Third', estimatedValue: 0, mortgage: { balance: 40000, rate: 6, monthlyPI: 500 } },
  { id: 'home', name: 'Where we live', propertyType: 'primary-home', estimatedValue: 500000, mortgage: { balance: 1 } },
];
let root;
let host;
const show = (money) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  act(() => root.render(<MoneyLevelUp money={money} />));
};
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
  root = null;
});
const at = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('what our homes can build', () => {
  it('his own example: a $100,000 home paid off is $80,000 at 80%', () => {
    expect(homeEquity(HOMES[0], { paidOff: ['a'] }).canBorrow).toBe(80000);
    expect(homeEquity(HOMES[1]).canBorrow).toBe(20000);
    expect(homeEquity(HOMES[1]).paidOffIn).toBe(120);
  });

  it('a home with something missing is named, never counted as zero, and our own home is not in it', () => {
    const u = levelUp(HOMES);
    expect(u.homes.map((h) => h.id)).toEqual(['a', 'b', 'c']);
    expect(u.missing.map((h) => [h.id, h.missing])).toEqual([
      ['a', ['what is owed']],
      ['c', ['what it is worth']],
    ]);
    expect(u.value).toBe(100000);
  });

  it('says how far the homes are from the build, today and paid off', () => {
    const u = levelUp(HOMES, { paidOff: ['a'], costPerUnit: 150000, rate: 8 });
    expect([u.cost, u.need, u.canBorrow, u.gap, u.whenPaidOff, u.reachesWhenPaidOff]).toEqual([4500000, 900000, 100000, 800000, 160000, false]);
    expect(u.newPayment).toBe(836);
    expect(monthlyPayment(100000, '', 20)).toBeNull();
  });

  it('the page says it in words, warns the payment is due either way, and saves only the what-ifs', () => {
    const setData = vi.fn();
    const data = { inflows: { rentals: HOMES }, moneyPlan: { levelUp: { costPerUnit: 150000, rate: 8 } } };
    show({ data, setData });
    expect(at('level-up-answer').textContent).toContain('short today');
    expect(at('level-up-payment').textContent).toContain('whether or not every tenant pays');
    expect(at('level-up-missing').textContent).toContain('Third: what it is worth');
    act(() => [...host.querySelectorAll('button')].find((b) => b.textContent.includes('Nothing is owed')).click());
    const next = setData.mock.calls[0][0](data);
    expect(next.moneyPlan.levelUp).toEqual({ costPerUnit: 150000, rate: 8, paidOff: ['a'] });
    expect(next.inflows).toBe(data.inflows);
  });

  it('it is one piece in both apps: the same component, never a second copy', () => {
    expect(readFileSync('src/components/money/MoneySections.jsx', 'utf8')).toContain('<MoneyLevelUp money={money} />');
    const dev = readFileSync('src/modules/properties/DevelopmentTab.jsx', 'utf8');
    expect(dev).toContain("import MoneyLevelUp from '../../components/money/MoneyLevelUp.jsx'");
    expect(dev).not.toMatch(/level-up\.js/);
    expect(readFileSync('src/modules/properties/PropertiesApp.jsx', 'utf8')).toContain('<DevelopmentTab rentals={rawRentals} />');
  });

  it('inside Poe Properties it reads the same home rows and the same saved plan', async () => {
    host = document.body.appendChild(document.createElement('div'));
    root = createRoot(host);
    const row = {
      id: 'u1',
      slug: 'x',
      display_name: 'First',
      property_type: 'single-family',
      current_market_value: 100000,
      mortgage_balance: 60000,
      mortgage_rate: 6,
      mortgage_payment: 666.12,
    };
    const readPlan = async () => ({ payload: { data: { moneyPlan: { levelUp: { costPerUnit: 150000 } } } } });
    await act(async () => root.render(<OurHomes rentals={[row]} readPlan={readPlan} />));
    expect(at('level-up-homes').textContent).toContain('could borrow $20,000');
    expect(at('level-up-answer').textContent).toContain('$900,000');
    expect(host.querySelector('a').getAttribute('href')).toContain('sub=goals');
  });
});
