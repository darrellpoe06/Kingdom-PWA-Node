# DR-2306 — We do not advertise pets, and Poe is spelled P-O-E

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Amends:** DR-2105 (the pet policy is held once): its listing-card line and its advertisement are withdrawn. The policy, the lease section and the addendum stand.

## Context

"Why are we still advertising pets inside of the Poe Properties app when we already stated that that's just something for tenants if they decide they want it? We're not promoting it." Then: "Why do you keep typing PO properties as PO instead of POE? You should recognize that." And: "We would prefer never to have a pet... we do not want to act like we like it."

## What was measured

- Every place offered on a lease printed "Pets welcome with prior approval: $300 refundable deposit and $50/mo per pet" on its public card, and the application printed the same line to every applicant, pet or none.
- "Po Properties" is on no page of ours. The app's own microphone wrote whatever the phone heard, with nothing to correct our names.
- Our notice rested on the federal Fair Housing Act alone. HUD rescinded its assistance-animal guidance on 2026-05-22 and now pursues only trained animals; Illinois's own Assistance Animal Integrity Act (310 ILCS 120) still covers support animals. The notice now names Illinois law.
- Illinois requires allowing assistance animals. An ordinary pet is the landlord's choice.

## Impact

A stranger read pets as something we offer, against what he had already said. Anything spoken into the app could go out with the family's name wrong.

## Decision

1. **No listing, ad or card mentions pets.** The advertisement text is deleted, not hidden.
2. **The application asks "Any pets?" plainly.** The terms appear only under a yes.
3. **The line that a service or support animal is not a pet stays above the question**, with no price beside it, and stays beside the charges wherever charges are printed.
4. **A pet is still allowed, by his choice, not because a law makes him:** "I don't want to deprive people of the quality of life that they want to have... as long as they're willing to pay for the damages." The lease and the addendum keep the terms: written approval, the deposit and pet rent, and the tenant pays for damage beyond the deposit, odor removal, flea treatment and repairs. Animals wear a building and leave it worse for the next family; the terms exist for that.
5. **The microphone spells our names:** Poe Properties, PoeTech, Darrell Poe. Whole names only, so "PO box" stays as said.

## Verification

`properties-pet-policy.test.jsx` (every kind of offering, no word about pets; the terms wait for a yes) and `our-names-are-spelled-right.test.js`.

**re-review:** 2027-01-24: other names of ours the microphone gets wrong, from what people correct by hand.
