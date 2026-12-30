// @vitest-environment jsdom
// DR-2276. Darrell, 2026-12-23, over a past-due notice reading "This door has no
// state recorded": "What?!!!!!! STATE?!!!! ILLINOIS!!!!!!!??" and "Review all
// documents!!!". Made-up homes and people.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { blanksIn, fillIn, finalLines, fullAddress, recordsForHome, stateOfHome } from '../modules/properties/home-place.js';
import { DOCUMENT_IDS, PICKED, buildDocument } from '../modules/properties/documents.js';
import DocumentsDesk from '../modules/properties/DocumentsDesk.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const HOME = {
  id: 'h1',
  slug: 'oak',
  address: '1 Oak Street',
  unit: 'Apt 2',
  city: 'Danville',
  state: 'Illinois',
  zip: '61832',
  monthly_rent: 900,
  tenant_name: 'Ada Sample',
};
const TENANCY = {
  id: 't1',
  instance_id: 'i',
  rental_ref: 'oak',
  property_label: '1 Oak',
  tenant_name: 'Ada Sample',
  monthly_rent: 900,
  deposit: 900,
  lease_start: '2026-02-01',
  lease_end: '2027-01-31',
  status: 'active',
};

describe('where a home is', () => {
  it('the home’s own state, then its address, then the one all the other homes share', () => {
    expect(stateOfHome(HOME)).toBe('IL');
    expect(stateOfHome({ address: '2 Elm, Champaign, IL 61821' })).toBe('IL');
    expect(stateOfHome({ address: '3 Ash' }, [HOME, { state: 'IL' }])).toBe('IL');
  });
  it('homes in two states settle nothing', () => {
    expect(stateOfHome({ address: '3 Ash' }, [HOME, { state: 'IN' }])).toBe('');
    expect(stateOfHome({}, [])).toBe('');
  });
  it('the whole address, each part once', () => {
    expect(fullAddress(HOME)).toBe('1 Oak Street, Apt 2, Danville, IL 61832');
    expect(fullAddress({ address: '2 Elm, Champaign, IL 61821', city: 'Champaign', state: 'IL', zip: '61821' })).toBe('2 Elm, Champaign, IL 61821');
  });
});

describe('every document, for a home in Illinois', () => {
  const base = recordsForHome({ rental: HOME, tenancy: TENANCY, rentals: [HOME] });
  const all = {
    ...base,
    today: '2026-12-23',
    application: { applicant_name: 'Dee Person' },
    worker: { name: 'Sam Fix', trade: 'HVAC' },
    request: { title: 'Furnace' },
  };
  it.each(DOCUMENT_IDS.filter((id) => id !== 'lease-by-room'))('%s opens and never says it does not know the state', (id) => {
    const d = buildDocument(id, all);
    expect(d.ok).toBe(true);
    expect(d.lines.join('\n')).not.toMatch(/no state recorded|not in the registry/);
  });
  it('the past-due notice says who, where, how much and what the law gives', () => {
    const t = buildDocument('notice-late-rent', all).lines.join('\n');
    expect(t).toMatch(/Tenant: Ada Sample/);
    expect(t).toMatch(/Home: 1 Oak Street, Apt 2, Danville, IL 61832/);
    expect(t).toMatch(/Rent past due: \$900\.00/);
    expect(t).toMatch(/at least 5 days after the written notice is served, or 30 days/);
    expect(t).toMatch(/ONLY FULL PAYMENT/);
  });
  it('PROVEN-TO-CATCH: built from the tenant’s record alone it loses the state, as it did on his screen', () => {
    expect(buildDocument('notice-late-rent', { door: TENANCY, tenancy: TENANCY }).lines.join('\n')).toMatch(/no state recorded/);
  });
  it('a tenant kept on the home’s record alone is still named', () => {
    expect(recordsForHome({ rental: HOME, tenancy: { ...TENANCY, tenant_name: '' } }).tenancy.tenant_name).toBe('Ada Sample');
  });
});

describe('blanks', () => {
  it('are listed once, filled where they stand, and left when empty', () => {
    const lines = ['Tenant: [tenant name]', 'Again [tenant name], on [date]'];
    expect(blanksIn(lines)).toEqual(['tenant name', 'date']);
    expect(fillIn(lines, { 'tenant name': 'Ada' })).toEqual(['Tenant: Ada', 'Again Ada, on [date]']);
  });
  it('the final copy carries none of the notes meant for the landlord', () => {
    const out = finalLines(buildDocument('notice-late-rent', { ...recordsForHome({ rental: HOME, tenancy: TENANCY }) }).lines).join('\n');
    expect(out).toMatch(/^POE PROPERTIES/);
    expect(out).not.toMatch(/DRAFT|REGULATED|legal advice/);
  });
});

let root;
const show = async (props) => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(DocumentsDesk, props)));
  await act(async () => {});
  return box;
};
const press = async (box, re) => act(async () => [...box.querySelectorAll('button')].find((b) => re.test(b.textContent)).click());
const pick = async (el, value) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
afterEach(() => {
  act(() => root?.unmount());
  document.body.innerHTML = '';
});

describe('on the screen', () => {
  const filed = [];
  const props = {
    rental: HOME,
    rentals: [HOME],
    tenancy: TENANCY,
    load: async () => ({ ok: true, applications: [{ id: 'a1', rental_id: 'h1', applicant_name: 'Dee Person' }] }),
    file: async (r) => {
      filed.push(r);
      return { ok: true };
    },
  };
  const openTitle = async (box, title) =>
    act(async () =>
      [...box.querySelectorAll('[data-testid="documents-desk"] > div')]
        .find((d) => d.textContent.startsWith(title))
        .querySelector('button')
        .click()
    );
  it('a notice is finished on the page and filed whole', async () => {
    const box = await show(props);
    await openTitle(box, 'Notice — rent past due');
    expect(box.querySelector('[data-testid="document-page"]').textContent).not.toMatch(/DRAFT|REGULATED/);
    expect(box.querySelector('[data-testid="document-left"]').textContent).toMatch(/5 days or 30 days/); // the month is this one until changed (DR-2292)
    await pick(box.querySelector('select[aria-label="5 days or 30 days"]'), '30 days');
    await pick(box.querySelector('input[aria-label="Which month or months"]'), 'December 2026');
    expect(box.querySelector('[data-testid="document-left"]')).toBeNull();
    expect(box.querySelector('[data-testid="document-page"]').textContent).toMatch(/within 30 days after you receive/);
    await press(box, /^File it/);
    expect(decodeURIComponent(filed[0].storage_path)).toMatch(/December 2026/);
  });
  it('the papers about a person or a job open too, by picking or by hand', async () => {
    const box = await show(props);
    await openTitle(box, 'Application approved');
    await pick(box.querySelector('select[aria-label="Who applied"]'), 'a1');
    expect(box.querySelector('[data-testid="document-page"]').textContent).toMatch(/Applicant: Dee Person/);
    for (const id of PICKED) expect(buildDocument(id, { ...recordsForHome({ rental: HOME }), application: {}, worker: {}, request: {} }).ok).toBe(true);
  });
});
