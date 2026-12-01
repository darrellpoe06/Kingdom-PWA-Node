# DR-1757: A placed row spreads at every table size

- **Date:** 2026-12-01
- **Status:** Accepted
- **Tier:** A (repo tooling and one test; no app surface, no schema)
- **Type:** lane
- **Area:** `scripts/ai-usage-ledger.mjs` (`placementIndex`), `app/src/__tests__/two-decisions-merge-without-a-conflict.test.js`
- **Pairs with:** DR-1602 (a decision's row is placed, not appended), DR-1536 (the usage ledger places its entries), DR-0076 (a check is proven to catch)

## Context

DR-1602 places each new INDEX.md row, and DR-1536 each usage-ledger entry, at a slot read from its own id with FNV-1a, so two branches adding at once land apart and merge cleanly. Its test checked the spread at one table size, the live table's size at the time, and required at most 2 adjacent slots among the next 200 consecutive numbers.

## What was measured

On 2026-12-01 that test failed on #2983 with "expected 29 to be less than or equal to 2". The test reads the table's size from INDEX.md. Main's live table then held 744 rows, so every PR that added exactly one decision row met it at 745.

Measured across table sizes, for DR-1602 to DR-1802:
- FNV-1a alone: 0 adjacent pairs at every size from 740 to 800 except 745, which gives 29. From 300 to 3000, 46 sizes go over 2, and the worst is 128, at 325. FNV-1a leaves the last character's effect in a few low bits, so ids that differ only in their final digit fall on neighbouring slots whenever the modulus lines up with them.
- FNV-1a followed by MurmurHash3's 32-bit finalizer: no such sizes. The worst size from 300 to 3000 has 7 adjacent pairs.
- No hash keeps every size at 2 or under. With 200 pairs and about 3 slots in (n − 39) per pair, a well-spread hash still goes over 2 at about one size in twenty-five by chance (117 of 2701 sizes with the finalizer).

## Decision

1. `placementIndex` mixes the FNV-1a hash with MurmurHash3's 32-bit finalizer before taking the modulus. Same inputs and outputs, still deterministic. Rows and entries already placed keep their spots. Only new placements move, and the tail guards (DR-1602, DR-1536) are unchanged.
2. The test checks the property at every table size from 300 to 3000, with a bound of 8 adjacent pairs, instead of at today's size with a bound of 2.

## Verification

`two-decisions-merge-without-a-conflict.test.js` (9 tests) and `ledger-adds-off-the-tail.test.js` (5 tests): 14 pass. Proven to catch: with `scripts/ai-usage-ledger.mjs` restored to main's version, the new test fails with "expected 128 to be less than or equal to 8". A second test pins the FNV-only defect itself: 29 adjacent pairs at 745 rows, and a worst size over 8.

## Impact

No PR goes red just because its table landed on an unlucky size. Consecutive records added at the same time still land apart, which is what DR-1602 is for.

re-review: 2026-12-03, with DR-1602's own review (count INDEX and ledger conflicts between placed records over the week).
