# DR-2105: The Poe Properties pet policy is held once, and every surface reads it from there

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** B (one line on the public listing card; lease and application wording; no schema, no money moved)
**Type:** feature
**Area:** `app/src/modules/properties/pet-policy.js` (new); `lease-template.js` (section 10, version `2026-12-20.1`), `documents.js` (`LEASE_TERMS.pets`, the `pet-addendum` document), `jurisdictions.js` (`pet-deposit-rules`), `intake.js` (the pets section), `Storefront.jsx` (the card)
**Sent in by:** Darrell, 2026-12-20, "This is for the Poe Properties App": the pet policy as a table of four figures, eight requirements, the wording to advertise, and the note that service and emotional support animals are not pets.
**Reserved:** `refs/heads/reserve/dr-2105` on origin.
**Pairs with:** DR-0076 (no claim without evidence), DR-0061 (real data), DR-0101 (the fair-housing guardrail), DR-029 (co-living)

## Context

The lease printed `[pets]`. `LEASE_TERMS.pets` was `null` on purpose and a test held it there: a pet policy is the landlord's decision, and a lease that invents one is worse than a blank. Darrell has now made the decision.

## What was measured

- Before: `documents.js:54` `pets: null`; `lease-template.test.js:102` required it. The application asked "Any pets?" and "Describe" with no terms. The listing card said nothing about pets.
- The HOSTED project, 2026-12-20: `rental_tenancies` 0 rows, `rental_applications` 0 rows, `rentals` 12. That is not the database the app reads. The sovereign one was asked through `sovereign-read` (run 50576968184) and the run failed at the tailnet join, so its count is not known today. The module README measured `rental_tenancies` empty on 2026-08-26.
- Nothing stored is rewritten either way: a lease is drawn from the template when it is opened, and an application keeps the answers it was sent with.
- No table holds a pet. `leases.pet_deposit` is a column of the older books table, which this module does not read.

## Impact

The same four figures now appear on a public card, an application, a lease and an addendum. Four copies would drift. A pet charge printed without the assistance-animal sentence tells a person with a service animal that the deposit is theirs to pay.

## Decision

- **The policy, as given.** Refundable deposit $300 per pet; pet rent $50 per month per pet; two pets at most; suggested weight limit for a dog 40 lbs; the eight requirements in his order.
- **One file.** `pet-policy.js` holds the figures, the requirements, the advertisement, the card line, the lease term and the sums. Every surface imports from it.
- **The lease no longer asks.** Section 10 states approval before entry, the limit, both charges and the requirements. A door's own `leaseTerms.pets` still overrides the house policy.
- **The written approval is a document.** `pet-addendum` in the Documents tab, for a door with a tenancy, priced for one pet and for two.
- **The application says the terms before the question**, and asks how many and what.
- **The card advertises it** on every place offered on a lease, and never on a short-stays-only door.
- **An assistance animal is not a pet**: said on the card, the application, the lease and the addendum, beside the charge each time.
- **The weight limit flags and never refuses**, because his word for it is "suggested".
- **Not decided here:** what Illinois or a city says about a pet deposit. `pet-deposit-rules` prints a cited blank until a named person verifies it. No statute is quoted from memory.

## Verification

`properties-pet-policy.test.jsx`, 26 cases: the figures and the advertisement word for word; the sums for none, one and two, a third refused, an unanswered count never priced as zero; a 55 lb dog flagged and still charged normally; an assistance animal with no charge and no flag; the lease text, with `pets` gone from its blanks and the cited blank in its place; a door's own term winning; the addendum filled and its blanks named; the application's note and fields; the card on a lease, on both, and absent on a short-stays-only door. `lease-template.test.js` and `properties-documents.test.js` were changed to hold the new truth.

## Not done, and why

- **Counsel has not read section 10 or the addendum.** Every draft still leads with the counsel line. `re-review: 2027-01-20`.
- **The live tenancy count was not read.** `re-review: 2026-12-27`, through a road the NAS itself reports (DR-1360).
- **The app does not hold a pet, so pet rent is not added to the rent it records.** A pet record on the tenancy, with its approval and its charges on the rent roll, is the next build. `re-review: 2027-01-20`, or the first tenancy entered.
- **A door cannot yet say "no pets here" on its own card.** The lease takes a per-door term; the card does not read one. This matters first for a bed in a shared bedroom (DR-0952). `re-review: 2027-01-06`.
