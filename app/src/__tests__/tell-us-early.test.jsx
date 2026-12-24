// DR-2301. Darrell, 2026-12-24: "we respect when tenants are transparent... we work with and have worked with tenants to
// help them weather the storm... why would we want another tenant?" Court is the last step. Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { DEFAULT_LEASE } from '../modules/properties/lease-template.js';
import { buildDocument } from '../modules/properties/documents.js';
import { carryNote, defaultAnswers } from '../modules/properties/document-defaults.js';
import { ThreadTab } from '../modules/properties/PropertiesApp.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let root, host;
const show = async (el) => {
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  await act(async () => root.render(el));
  for (let i = 0; i < 3; i += 1) await act(async () => new Promise((r) => setTimeout(r, 0)));
};
afterEach(async () => {
  if (root) await act(async () => root.unmount());
  document.body.innerHTML = '';
  root = null;
});
const press = (el) => act(async () => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (w) => [...host.querySelectorAll('button')].find((b) => b.textContent.includes(w));
const at = (id) => host.querySelector(`[data-testid="${id}"]`);

describe('tell us early', () => {
  it('the lease says talk first, then a written plan, and court last, and still promises no lock-out', () => {
    const lease = buildDocument('lease-whole-unit', {
      door: { address: '1 Sample St', state: 'IL' },
      tenancy: { tenant_name: 'Ada Sample' },
      leaseTemplate: DEFAULT_LEASE,
    });
    const text = lease.lines.join('\n');
    const [early, plan, notice, court] = [
      'Tell us early.',
      'Work it out together, in writing.',
      'If rent is unpaid, Landlord gives written notice',
      'Court is the last step, never the first.',
    ].map((w) => text.indexOf(w));
    expect(early).toBeGreaterThan(0);
    expect([early, plan, notice, court]).toEqual([early, plan, notice, court].sort((a, b) => a - b));
    expect(text).toContain('does not lock Tenant out');
    expect(text).toContain('only through the court process the law provides');
  });

  it('a rent plan fills in who and what is known, asks the rest, and forgives nothing by accident', () => {
    const plan = buildDocument('rent-plan', {
      door: { address: '1 Sample St' },
      tenancy: { tenant_name: 'Ada Sample', monthly_rent: 900, lease_start: '2024-05-01' },
      today: '2026-12-24',
    });
    const text = plan.lines.join('\n');
    expect(plan.ok).toBe(true);
    expect(text).toContain('Ada Sample');
    expect(text).toContain('$900.00');
    expect(text).toContain('With us since: May 1, 2024');
    expect(text).toContain('The rent is still owed.');
    expect(plan.blanks).toContain('how much and on which days');
    expect(defaultAnswers({ today: '2026-12-24' })['day we talk again']).toBe('2027-01-07');
  });

  it('what we can carry is ours to know: in the desk, never on a paper', () => {
    expect(carryNote(900)).toContain('2 months of rent, about $1,800 here');
    expect(defaultAnswers({ today: '2026-12-24' })['day it is all caught up']).toBe('2027-02-22');
    const plan = buildDocument('rent-plan', { door: { address: '1 Sample St' }, tenancy: { tenant_name: 'Ada Sample', monthly_rent: 900 } }).lines.join(' ');
    const lease = JSON.stringify(DEFAULT_LEASE);
    for (const text of [plan, lease]) {
      expect(text).toContain('communication, cooperation and real effort');
      expect(text).not.toMatch(/\b(2|two) months\b/i);
    }
  });

  it('a tenant gets a start on the message, and sends it himself', async () => {
    const onSend = vi.fn();
    await show(<ThreadTab messages={[]} onSend={onSend} tenant />);
    await press(button('Rent may be late'));
    expect(host.querySelector('textarea').value).toContain('What I am doing about it');
    expect(onSend).not.toHaveBeenCalled();
    await press(button('Send'));
    expect(onSend.mock.calls[0][0]).toContain('My rent may be late');
  });

  it('the family and a worker are not asked if their rent is late', async () => {
    await show(<ThreadTab messages={[]} onSend={() => {}} />);
    expect(at('tell-us-early')).toBeNull();
  });
});
