// DR-2303, handoff: job-crew -> the books -> the 1099 total. Darrell, 2026-12-24: "Integration gaps... Fix that!"
// What a worker was paid is written once, on the job. Made-up people.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { payAlreadyInBooks, payToBookEntry, priceSaid } from '../modules/properties/job-crew.js';
import { deriveContractorYtdPaid } from '../lib/contractor-ytd.js';
import { TX_CATEGORIES } from '../lib/categorize.js';
import JobCrew from '../modules/properties/JobCrew.jsx';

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
const labelled = (w) => [...host.querySelectorAll('label')].find((l) => l.textContent.includes(w)).querySelector('input,select,textarea');

const PAID = { id: 'c1', name: 'Coby Sampleton', title: 'Leak under the sink', paid_amount: 120, paid_on: '2026-12-20', rental_id: 'r1' };

describe('from the job to the books to the 1099', () => {
  it('is money out, on that home, in a category the books keep, and the 1099 total finds it', () => {
    const entry = payToBookEntry(PAID, { place: '1 Sample St', entitySlug: 'e-poeprops' });
    expect(entry).toMatchObject({ id: 'jobpay-c1', amount: -120, date: '2026-12-20', linkedToKind: 'rental', linkedToId: 'r1', entityOverride: 'e-poeprops' });
    expect(TX_CATEGORIES).toContain(entry.category);
    expect(deriveContractorYtdPaid({ name: 'Coby Sampleton' }, [entry], 2026)).toMatchObject({ ytdPaid: 120, count: 1 });
  });

  it('the bank already brought the same payment in: tied to it, never counted twice', () => {
    const bank = { id: 'tx9', date: '2026-12-22', description: 'ZELLE TO COBY SAMPLETON 0042', amount: -120 };
    expect(payAlreadyInBooks([bank], PAID)).toBe('tx9');
    expect(payAlreadyInBooks([{ ...bank, amount: -121 }], PAID)).toBeNull();
    expect(payAlreadyInBooks([{ ...bank, date: '2026-11-20' }], PAID)).toBeNull();
    expect(payAlreadyInBooks([{ ...bank, description: 'ZELLE TO ANN OTHER' }], PAID)).toBeNull();
    expect(payAlreadyInBooks([{ ...bank, amount: 120 }], PAID)).toBeNull();
  });

  it('starts at the price they gave, and guesses nothing from two numbers', () => {
    expect([priceSaid({ price: 'about $1,250' }), priceSaid({ price: '80 to 100' }), priceSaid(null)]).toEqual(['1250', '', '']);
  });
});

describe('on the job', () => {
  const crew = (over = {}) => [
    { id: 'c1', request_id: 'j1', name: 'Coby Sampleton', part: 'lead', added_at: '2026-12-18T12:00:00Z', answer: { can: true, price: '$90' }, ...over },
  ];
  it('the owner writes it once, prefilled; a manager is not offered it', async () => {
    const payCrew = vi.fn(async () => ({ ok: true }));
    const io = { loadCrew: async () => ({ ok: true, crew: crew() }), payCrew };
    await show(<JobCrew canPay request={{ id: 'j1', title: 'Leak' }} io={io} />);
    await press(button('We paid them'));
    expect(labelled('How much').value).toBe('90');
    await press(button('Save'));
    expect(payCrew).toHaveBeenCalledWith('c1', 90, expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/));
    await act(async () => root.unmount());
    host.remove();
    await show(<JobCrew request={{ id: 'j1', title: 'Leak' }} io={io} />);
    expect(button('We paid them')).toBeUndefined();
  });
  it('once it is in the books it says so and is corrected there', async () => {
    await show(
      <JobCrew
        canPay
        request={{ id: 'j1', title: 'Leak' }}
        io={{ loadCrew: async () => ({ ok: true, crew: crew({ paid_amount: 90, paid_on: '2026-12-20', paid_tx_id: 'jobpay-c1' }) }) }}
      />
    );
    expect(at('crew-paid').textContent).toContain('Paid $90.00 on Dec 20. In the books.');
    expect(button('Change')).toBeUndefined();
  });
});
