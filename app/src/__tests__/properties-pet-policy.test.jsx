// @vitest-environment jsdom
// =============================================================================
// THE PET POLICY IS HELD ONCE, AND EVERY SURFACE READS IT FROM THERE
// =============================================================================
// Darrell, 2026-12-20, for the Poe Properties App: $300 refundable deposit per
// pet, $50 a month per pet, two pets at most, a suggested 40 lb limit for dogs,
// and eight requirements.
//
// Two things can go wrong with a policy like this and both read as finished.
// A second copy of a number drifts from the first, so the listing says $300
// and the lease says something else. And a pet charge is printed with no word
// about assistance animals, which tells a person with a service animal that
// the deposit is theirs to pay. Each assertion here is one of those two.
// =============================================================================
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../modules/properties/cloud.js', () => ({
  loadVacancyPhotos: async () => ({ ok: true, photos: [] }),
  loadVacancyPicture: async () => ({ ok: false }),
}));
import { VacancyCard } from '../modules/properties/Storefront.jsx';
import { ApplicationFields } from '../modules/properties/ApplicationFields.jsx';
import {
  PET_POLICY,
  PET_CHARGE_ROWS,
  PET_REQUIREMENTS,
  PET_QUESTION_NOTE,
  PET_APPLICATION_NOTE,
  PET_LEASE_TERM,
  PET_LEASE_CLAUSES,
  ASSISTANCE_ANIMAL_NOTICE,
  petCharges,
  reviewPet,
} from '../modules/properties/pet-policy.js';
import { buildDocument, availableDocuments, DOCUMENT_SET } from '../modules/properties/documents.js';
import { APPLICATION_SECTIONS, validateApplication } from '../modules/properties/intake.js';
import { legalValue, REQUIREMENT_TYPES } from '../modules/properties/jurisdictions.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const door = { property_label: '1003 Koehn', unit_label: 'Unit 1', state: 'IL', city: 'Champaign' };
const tenancy = { tenant_name: 'Leonard Morris', lease_start: '2026-09-01', lease_end: '2027-08-31', monthly_rent: 950, deposit: 950 };

describe('the numbers are the landlord’s, exactly', () => {
  it('holds the four figures he gave', () => {
    expect(PET_POLICY).toMatchObject({ depositPerPet: 300, monthlyRentPerPet: 50, maxPets: 2, dogWeightLimitLbs: 40 });
  });

  it('shows them as the four rows of his table', () => {
    expect(PET_CHARGE_ROWS.map((r) => [r.label, r.amount])).toEqual([
      ['Refundable pet deposit', '$300 per pet'],
      ['Monthly pet rent', '$50 per pet'],
      ['Maximum number of pets', '2'],
      ['Suggested dog weight limit', '40 lbs'],
    ]);
  });

  it('keeps all eight requirements, in his order', () => {
    expect(PET_REQUIREMENTS).toHaveLength(8);
    expect(PET_REQUIREMENTS[0]).toMatch(/written approval before entering/);
    expect(PET_REQUIREMENTS[2]).toMatch(/damages exceeding the deposit/);
    expect(PET_REQUIREMENTS[6]).toMatch(/renters insurance that covers their pets/);
    expect(PET_REQUIREMENTS[7]).toMatch(/Flea treatment, odor removal/);
  });
});

describe('the sum is done by the policy, not by hand', () => {
  it('prices none, one and two', () => {
    expect(petCharges(0)).toEqual({ ok: true, count: 0, deposit: 0, monthly: 0 });
    expect(petCharges(1)).toEqual({ ok: true, count: 1, deposit: 300, monthly: 50 });
    expect(petCharges(2)).toEqual({ ok: true, count: 2, deposit: 600, monthly: 100 });
  });

  it('refuses a third pet instead of pricing it, because a price reads as permission', () => {
    expect(petCharges(3)).toEqual({ ok: false, reason: 'over-the-limit', max: 2 });
  });

  it('refuses what is not a count', () => {
    // An unanswered count is not "no pets": null and '' must not price as zero.
    for (const bad of [-1, 1.5, 'two', null, undefined, '', ' ', false]) expect(petCharges(bad).ok, String(bad)).toBe(false);
  });
});

describe('the weight limit is SUGGESTED, so it flags and never refuses', () => {
  it('a 55 lb dog is flagged for the approver and still carries the ordinary charges', () => {
    const r = reviewPet({ kind: 'Dog', weightLbs: 55 });
    expect(r.pet).toBe(true);
    expect(r.charges).toEqual({ deposit: 300, monthly: 50 });
    expect(r.flags.join(' ')).toMatch(/55 lbs is over the suggested 40 lb limit/);
  });

  it('a cat of any weight, and a dog with no weight given, raise nothing', () => {
    expect(reviewPet({ kind: 'cat', weightLbs: 60 }).flags).toEqual([]);
    expect(reviewPet({ kind: 'dog' }).flags).toEqual([]);
    expect(reviewPet({ kind: 'dog', weightLbs: 40 }).flags).toEqual([]);
  });

  it('a third pet is flagged against the limit', () => {
    expect(reviewPet({ kind: 'cat', alreadyApproved: 2 }).flags.join(' ')).toMatch(/pet 3; the policy allows 2/);
  });
});

describe('an assistance animal is not a pet, on every surface that names a charge', () => {
  it('carries no charge and no flag, whatever its size or the count', () => {
    const r = reviewPet({ kind: 'dog', weightLbs: 90, alreadyApproved: 2, assistanceAnimal: true });
    expect(r).toMatchObject({ pet: false, charges: null, flags: [] });
    expect(r.note).toBe(ASSISTANCE_ANIMAL_NOTICE);
  });

  it('the notice names service and emotional support animals, and all three things that do not apply', () => {
    expect(ASSISTANCE_ANIMAL_NOTICE).toMatch(/service animal or emotional support animal/);
    expect(ASSISTANCE_ANIMAL_NOTICE).toMatch(/pet deposit, pet rent and the pet limits do not apply/);
  });

  it('PROVEN-TO-CATCH: the application, the lease and the addendum each say it beside the charge', () => {
    expect(PET_APPLICATION_NOTE).toContain(ASSISTANCE_ANIMAL_NOTICE);
    const lease = buildDocument('lease-whole-unit', { door, tenancy }).lines.join('\n');
    expect(lease).toMatch(
      /assistance animal[^\n]*is not a pet\. It is not charged a pet deposit or pet rent, is not counted toward the pet limit or held to the weight limit/
    );
    const addendum = buildDocument('pet-addendum', { door, tenancy }).lines;
    expect(addendum).toContain(ASSISTANCE_ANIMAL_NOTICE);
  });
});

describe('the lease reads the policy, and no longer asks', () => {
  const doc = buildDocument('lease-whole-unit', { door, tenancy });
  const text = doc.lines.join('\n');

  it('section 10 states approval, the limit and both charges', () => {
    expect(text).toContain(`Pets: ${PET_LEASE_TERM}.`);
    expect(text).toMatch(/written approval, given before the animal enters the Premises/);
    expect(text).toMatch(/no more than 2 approved pets/);
    expect(text).toMatch(/refundable pet deposit of \$300 and pet rent of \$50 per month/);
    expect(text).toMatch(/suggested weight limit for a dog is 40 lbs/);
  });

  it('every requirement of his reaches the lease in the lease’s own voice', () => {
    for (const needle of [
      /house-trained/,
      /vaccinations/,
      /more than the pet deposit/,
      /Excessive barking/,
      /removes pet waste/,
      /without Landlord’s written approval is a breach/,
      /renter’s insurance that covers the pet/,
      /Flea treatment, odor removal/,
    ]) {
      expect(text, String(needle)).toMatch(needle);
    }
    expect(PET_LEASE_CLAUSES.length).toBeGreaterThanOrEqual(PET_REQUIREMENTS.length - 1);
  });

  it('"pets" is not a blank any more, and no statute is asserted in its place', () => {
    expect(doc.blanks).not.toContain('pets');
    // What the law says about a pet deposit is a cited blank until verified.
    expect(text).toMatch(/\[Whether a pet deposit is limited, or counted with the security deposit — confirm against City of Champaign municipal code/);
    expect(doc.blanks.some((b) => b.startsWith('pet-deposit-rules'))).toBe(true);
  });

  it('a door’s own terms still win over the house policy', () => {
    const own = buildDocument('lease-whole-unit', { door, tenancy, leaseTerms: { pets: 'not permitted at this address' } });
    expect(own.lines.join('\n')).toContain('Pets: not permitted at this address.');
  });
});

describe('the pet-deposit law is a question the registry asks, never a number it recalls', () => {
  it('is a named requirement, unverified, with a citation at state and city level', () => {
    expect(REQUIREMENT_TYPES.map((t) => t.id)).toContain('pet-deposit-rules');
    const state = legalValue('pet-deposit-rules', { state: 'IL', city: 'Danville' });
    expect(state).toMatchObject({ verified: false, value: null, level: 'state' });
    expect(state.blank).toMatch(/765 ILCS 710 and 765 ILCS 715/);
    const city = legalValue('pet-deposit-rules', { state: 'IL', city: 'Champaign' });
    expect(city).toMatchObject({ verified: false, value: null, level: 'city' });
  });
});

describe('the addendum is the written approval the policy requires', () => {
  it('is in the set, regulated, and ready for a door with a tenancy', () => {
    const spec = DOCUMENT_SET.find((d) => d.id === 'pet-addendum');
    expect(spec.regulated).toMatch(/Fair Housing Act/);
    expect(availableDocuments({ door, tenancy }).find((d) => d.id === 'pet-addendum').ready).toBe(true);
    expect(buildDocument('pet-addendum', { door })).toEqual({ ok: false, reason: 'missing-tenancy' });
  });

  it('fills the tenant and the door, prices one pet and two, and lists all eight requirements', () => {
    const doc = buildDocument('pet-addendum', { door, tenancy });
    const text = doc.lines.join('\n');
    expect(text).toContain('1003 Koehn · Unit 1');
    expect(text).toContain('Leonard Morris');
    expect(text).toContain('Refundable pet deposit: $300 for one approved pet, $600 for 2.');
    expect(text).toContain('Pet rent: $50 per month for one approved pet, $100 for 2, due with the rent.');
    for (const r of PET_REQUIREMENTS) expect(text).toContain(`• ${r}`);
  });

  it('names the animal’s own facts as blanks, because the app holds no pet record to fill them from', () => {
    const doc = buildDocument('pet-addendum', { door, tenancy });
    expect(doc.blanks).toEqual(expect.arrayContaining(['the animal approved', 'vaccination record date', 'renter’s insurance covering the pet']));
  });
});

describe('the application asks, and says the terms only to a person with a pet', () => {
  const pets = APPLICATION_SECTIONS.find((s) => s.id === 'pets');

  it('the question carries no price and no welcome; the terms wait for a yes', () => {
    expect(pets.note).toBe(PET_QUESTION_NOTE);
    expect(pets.note).not.toMatch(/\$|welcome|deposit/i);
    expect(pets.noteWhenYes).toEqual({ field: 'hasPets', note: PET_APPLICATION_NOTE });
    expect(PET_APPLICATION_NOTE).toMatch(/written approval before it comes to the property/);
    expect(PET_APPLICATION_NOTE).toMatch(/\$300 refundable deposit and \$50 a month per pet, 2 at most/);
    expect(PET_APPLICATION_NOTE).toMatch(/40 lbs suggested limit/);
    const drawn = (values) => renderToStaticMarkup(createElement(ApplicationFields, { values, set: () => () => {}, only: ['pets.hasPets'] }));
    expect(drawn({})).not.toContain('$300');
    expect(drawn({ 'pets.hasPets': 'no' })).not.toContain('$300');
    expect(drawn({ 'pets.hasPets': 'yes' })).toContain('$300');
  });

  it('asks whether, how many, and what; only the yes or no is needed (DR-2280)', () => {
    expect(pets.fields.map((f) => f.id)).toEqual(['hasPets', 'howMany', 'describe']);
    expect(pets.fields.filter((f) => f.required).map((f) => f.id)).toEqual(['hasPets']);
    // "No" is a whole answer: nothing more about pets is asked for.
    expect(validateApplication({ 'pets.hasPets': 'no' }).missing.some((k) => k.startsWith('pets.'))).toBe(false);
  });
});

// Darrell, 2026-12-24: "Why are we still advertising pets... We're not promoting it."
describe('no listing advertises pets (DR-2306)', () => {
  let container;
  let root;
  afterEach(() => {
    if (root) act(() => root.unmount());
    if (container) container.remove();
    root = container = null;
  });
  async function mount(unit) {
    container = document.createElement('div');
    document.body.appendChild(container);
    await act(async () => {
      root = createRoot(container);
      root.render(createElement(VacancyCard, { unit }));
    });
    for (let i = 0; i < 6; i += 1)
      await act(async () => {
        await Promise.resolve();
      });
  }
  const UNIT = {
    rentalId: 'r1',
    label: '805 North Prospect Avenue',
    unit: 'Apt 2',
    where: 'Champaign, Illinois',
    offering: 'long-term',
    rent: 750,
    addressShown: true,
    area: null,
    nearby: [],
  };

  it('PROVEN TO CATCH: no offering says a word about pets', async () => {
    for (const offering of ['long-term', 'both', 'short-term']) {
      await mount({ ...UNIT, offering, nightly: 60 });
      expect(container.textContent).toContain('Champaign');
      expect(container.textContent, offering).not.toMatch(/\bpets?\b/i);
      act(() => root.unmount());
      container.remove();
      root = container = null;
    }
  });

  it('nothing outside the lease, its addendum and the application can print a pet offer', () => {
    const files = readdirSync('src/modules/properties').filter((f) => /\.jsx?$/.test(f));
    const offers = files.filter((f) => /pets? (are )?welcome|pet[- ]friendly/i.test(readFileSync(`src/modules/properties/${f}`, 'utf8')));
    expect(offers).toEqual([]);
  });
});
