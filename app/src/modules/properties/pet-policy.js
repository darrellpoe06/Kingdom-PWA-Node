// =============================================================================
// properties/pet-policy — the house pet policy, held once
// =============================================================================
// Darrell, 2026-12-20, for the Poe Properties App: a refundable pet deposit of
// $300 per pet, pet rent of $50 per month per pet, two pets at most, a suggested
// 40 lb limit for dogs, and eight requirements a tenant with a pet keeps.
//
// Until today the lease printed "[pets]" (documents.js LEASE_TERMS.pets: null),
// on purpose: a pet policy is a DECISION, and a lease that invents one is worse
// than a lease with a blank in it. This file is that decision, made by the
// landlord and written down in one place. The lease clause, the application,
// the listing card and the pet approval addendum all read it from here, so a
// number changed here changes on every surface and there is no second copy.
//
// WHAT IS NOT DECIDED HERE, said plainly (DR-0076):
//   · No statute is quoted. Whether a place limits a pet deposit, or counts it
//     with the security deposit, is a jurisdictions.js requirement
//     ('pet-deposit-rules') that prints a cited blank until a person verifies it.
//   · The weight limit is the policy's own word: SUGGESTED. It is a guide for
//     the approval, never a line the code refuses on.
//   · An assistance animal is not a pet. None of the charges or limits apply.
//
// PURE: no I/O, no React. Not legal advice.
// =============================================================================

export const PET_POLICY_VERSION = '2026-12-20.1';

/** The numbers, exactly as the landlord gave them. */
export const PET_POLICY = Object.freeze({
  depositPerPet: 300,        // refundable
  monthlyRentPerPet: 50,
  maxPets: 2,
  dogWeightLimitLbs: 40,     // suggested, see above
  approval: 'written-before-entry',
});

/** The policy table as rows, for a surface that shows it as one. */
export const PET_CHARGE_ROWS = Object.freeze([
  Object.freeze({ id: 'deposit', label: 'Refundable pet deposit', amount: `$${PET_POLICY.depositPerPet} per pet` }),
  Object.freeze({ id: 'rent', label: 'Monthly pet rent', amount: `$${PET_POLICY.monthlyRentPerPet} per pet` }),
  Object.freeze({ id: 'max', label: 'Maximum number of pets', amount: String(PET_POLICY.maxPets) }),
  Object.freeze({ id: 'weight', label: 'Suggested dog weight limit', amount: `${PET_POLICY.dogWeightLimitLbs} lbs` }),
]);

/** The eight requirements, in the landlord's order and words. */
export const PET_REQUIREMENTS = Object.freeze([
  'All pets must receive written approval before entering the property.',
  'Pets must be house-trained and properly vaccinated.',
  'Tenants are responsible for all pet-related damages, including damages exceeding the deposit.',
  'Excessive barking, aggressive behavior and disturbances are prohibited.',
  'Tenants must immediately remove pet waste from the property.',
  'Unauthorized pets constitute a lease violation.',
  'Tenants must maintain renters insurance that covers their pets.',
  'Flea treatment, odor removal and repairs resulting from pet damage are the tenant’s responsibility.',
]);

/**
 * The line every surface carries beside the charges. The Fair Housing Act is the
 * reason it is never optional: a surface that prints a pet deposit without it
 * tells a person with an assistance animal that the deposit is theirs to pay.
 */
export const ASSISTANCE_ANIMAL_NOTICE =
  'A qualifying service animal or emotional support animal is not a pet under the Fair Housing Act. The pet deposit, pet rent and the pet limits do not apply to an assistance animal.';

/** What Poe Properties advertises. */
export const PET_ADVERTISEMENT =
  `Pets are welcome with prior approval. A refundable pet deposit of $${PET_POLICY.depositPerPet} per pet and an additional $${PET_POLICY.monthlyRentPerPet} per month per pet are required. A maximum of two approved pets is permitted. Weight restrictions and additional requirements apply. Tenants are responsible for all pet-related damages.`;

/** The same offer in one line, for a listing card. */
export const PET_CARD_LINE =
  `Pets welcome with prior approval: $${PET_POLICY.depositPerPet} refundable deposit and $${PET_POLICY.monthlyRentPerPet}/mo per pet, two at most.`;

/** What the application says above its pet questions. */
export const PET_APPLICATION_NOTE =
  `${PET_CARD_LINE} Dogs: ${PET_POLICY.dogWeightLimitLbs} lbs suggested limit. Every pet is approved in writing before it comes to the property. ${ASSISTANCE_ANIMAL_NOTICE}`;

/** The `{{pets}}` merge field of the lease (lease-template.js, section 10). */
export const PET_LEASE_TERM =
  `allowed only with Landlord’s written approval, given before the animal enters the Premises, and no more than ${PET_POLICY.maxPets} approved pets at a time. For each approved pet Tenant pays a refundable pet deposit of $${PET_POLICY.depositPerPet} and pet rent of $${PET_POLICY.monthlyRentPerPet} per month, due with the rent. The suggested weight limit for a dog is ${PET_POLICY.dogWeightLimitLbs} lbs`;

/**
 * The lease's own clauses for the requirements, in the lease's voice (Tenant /
 * Landlord / the Premises). Same substance as PET_REQUIREMENTS; the first
 * requirement is already the `{{pets}}` sentence above, so the other seven
 * follow, and the last clause says where the deposit is held.
 */
export const PET_LEASE_CLAUSES = Object.freeze([
  'Every pet is house-trained and kept current on its vaccinations. Tenant shows proof of vaccination when asked.',
  'Tenant pays for all damage a pet causes, including damage that costs more than the pet deposit.',
  'Excessive barking, aggressive behavior and disturbance of neighbours are not permitted.',
  'Tenant removes pet waste from the Premises and the grounds immediately.',
  'An animal kept without Landlord’s written approval is a breach of this lease.',
  'Tenant with an approved pet carries renter’s insurance that covers the pet for the whole time the pet lives at the Premises.',
  'Flea treatment, odor removal and repairs made necessary by a pet are Tenant’s cost.',
  'The pet deposit is refundable. It is held and accounted for with the security deposit under section 4. Whether the law limits a pet deposit or counts it with that deposit: {{legal:pet-deposit-rules}}.',
]);

/**
 * What a household with `count` approved pets pays. Returns
 * { ok, count, deposit, monthly } or { ok:false, reason, max }.
 * Zero is a real answer (no pets, nothing owed). A count over the limit is
 * refused rather than priced, because a price would read as permission.
 */
export function petCharges(count) {
  // An unanswered count is not zero pets: Number(null) and Number('') are 0.
  const blank = count === null || count === undefined || typeof count === 'boolean' || String(count).trim() === '';
  const n = blank ? NaN : Number(count);
  if (!Number.isInteger(n) || n < 0) return { ok: false, reason: 'not-a-count', max: PET_POLICY.maxPets };
  if (n > PET_POLICY.maxPets) return { ok: false, reason: 'over-the-limit', max: PET_POLICY.maxPets };
  return { ok: true, count: n, deposit: n * PET_POLICY.depositPerPet, monthly: n * PET_POLICY.monthlyRentPerPet };
}

/**
 * Read one animal against the policy for the person approving it. Never a
 * decision: it names what the approver should look at. An assistance animal
 * returns no charges and no flags, whatever its size or the count.
 */
export function reviewPet({ kind = '', weightLbs = null, assistanceAnimal = false, alreadyApproved = 0 } = {}) {
  if (assistanceAnimal) return { pet: false, charges: null, flags: [], note: ASSISTANCE_ANIMAL_NOTICE };
  const flags = [];
  const held = Number(alreadyApproved) || 0;
  if (held >= PET_POLICY.maxPets) flags.push(`This would be pet ${held + 1}; the policy allows ${PET_POLICY.maxPets}.`);
  const w = Number(weightLbs);
  if (/dog/i.test(String(kind)) && weightLbs !== null && Number.isFinite(w) && w > PET_POLICY.dogWeightLimitLbs) {
    flags.push(`${w} lbs is over the suggested ${PET_POLICY.dogWeightLimitLbs} lb limit for a dog.`);
  }
  return {
    pet: true,
    charges: { deposit: PET_POLICY.depositPerPet, monthly: PET_POLICY.monthlyRentPerPet },
    flags, note: '',
  };
}
