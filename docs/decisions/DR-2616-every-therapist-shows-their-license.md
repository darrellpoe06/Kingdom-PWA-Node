# DR-2616 — Every therapist shows their license

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2601 (the faces first), DR-0344 (the live roster over the first cards)

## Context

"All the therapists should have their licenses like Christina's shows LCSW. Why is the other one's not in there? Fix that."

## What was measured

Only Christina's card had letters, because only hers were typed into `tlc-practice.js`. The practice's own Find Your Therapist page, read 2026-12-31, prints letters for all eight.

## Decision

1. Each card shows what the practice prints: Sheronda Smith-Williams LCSW, Carolyn Nicole Johnson LSW, Candace Godbolt LCSW, Jeffrey Boyd LCSW, Dr. Wamaitha Sullivan DNP, FNP-BC, PMHNP-BC, Dr. Candace Gwin Ph.D. and Dr. Carileigh Jones Ph.D.
2. The last two are degrees, not licenses, and they are shown as what they are.
3. A license is never guessed. The letters change when the practice's page or its owner says so.
4. A card the office edits in the app still replaces the first card for the same person, with or without a title or letters, and a card saved without letters keeps the ones we have.

## Impact

A person choosing a therapist sees who is licensed, and as what, before they tap.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The TLC app, Practice in PoeTech and Practice in Moore Divahs read one list | done |
| Every person | Clients, staff and visitors see the same names | done |
| Not in the app yet | License numbers were not looked up with the state | open: Christina holds them; re-review: 2027-01-07 |
| Not in the app yet | An outside listing still says pre-licensed beside one LCSW | open: Christina confirms; re-review: 2027-01-07 |
| Not in the app yet | The practice's page calls Dr. Gwin Director of Educational Programs and Dr. Jones a sociologist; the app calls both Specialist | open: Christina's word; re-review: 2027-01-07 |
| What was already there | Every card, picture, link and role | kept |
| What could be lost | A second card for one person when the office edits theirs | matched by name alone, tested |
| Every road in | The faces, the match list and the booking names | done |
| When it fails | The first cards show, letters and all | done |
| Who watches it | `tlc-practice.test.js` | done |
| Signed in as them | Christina's eye on each name | open: Christina; re-review: 2027-01-02 |

## Verification

The letters are pinned one by one, and an edited card is proved to replace, not double.
