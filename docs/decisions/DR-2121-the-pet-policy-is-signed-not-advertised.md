# DR-2121: The pet policy is a paper a tenant signs when a pet comes up; it is not advertised

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** B (takes one block of copy off the public listing card and one note off the public application; no schema, no money)
**Type:** fix
**Area:** `app/src/modules/properties/Storefront.jsx` (`VacancyCard`), `intake.js` (the pets section)
**Sent in by:** Darrell, 2026-12-20: "The pet policy is there not to be advertised!!!!! We can choose to advertised with a check mark... not automatic and at the top of the listing", then "Just something a tenants signs if they need to... not making us look like we want destructive pets", then "We just allow them".
**Reserved:** `refs/heads/reserve/dr-2121` on origin.
**Corrects:** DR-2105 (the pet policy is held once), which put the policy on the card and in front of the application's pet question.
**Pairs with:** DR-0076, DR-0101, DR-0111

## Context

He sent the pet policy with a section headed "What I Would Advertise". DR-2105 read that heading as an instruction and printed "Pets welcome with prior approval: $300 refundable deposit..." on every leased door's public card, and again above the pet question on the application. He saw it on the listing the same morning.

## What was measured

- **Where it showed.** `VacancyCard` drew `vacancy-pets` on every door whose offering was not short-stay only, directly under the price. `APPLICATION_SECTIONS` carried `PET_APPLICATION_NOTE` on the pets section, which `PropertiesDoor.jsx` prints above the questions.
- **How long.** From PR #3295's deploy this morning to this change: hours, on the public site.
- **The error was the reading, not the code.** A heading in a pasted document was taken as his decision to publish. He had not said to publish it.

## Impact

A listing that leads with pets reads as a house looking for them. That is the wrong tenant to invite and not what he offers: pets are allowed, on terms.

## Decision

- **Nothing about pets on the public card.** The block is removed for every offering.
- **The application asks, and says nothing first.** "Any pets? How many? Describe." stay; the policy note above them is removed.
- **The terms stay where a tenant signs them:** the lease's section 10 and the pet approval addendum, both still read from `pet-policy.js`. Nothing there changed.
- **Not decided here:** a per-door check mark to advertise it by choice. See below.

## Verification

`properties-pet-policy.test.jsx`, 25 cases, two of them new: no card prints the policy or a pet price on a lease, on both, or on short stays; the application's pets section carries no note, price or welcome. Proven to catch: against the card and form as they stood, both fail (2 of 25). The lease clauses and the addendum are asserted still present. The 150 test files touching the storefront, the application and the policy: 4,004 of 4,004.

## Not done, and why

- **The check mark is not built.** Advertising by choice needs a column on `rentals` and a new return column on `public_vacancies()`, the function every public listing is read through. That is a schema change to the public road and gets its own record and its own proof. Until then no door advertises it, which is what he asked for first. `re-review: 2026-12-23`.
- **The lease still says pets are allowed with approval.** He said "We just allow them"; the lease wording was not what he objected to. `re-review: 2026-12-27`, on his reading of section 10.
