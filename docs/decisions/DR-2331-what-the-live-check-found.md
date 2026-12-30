# DR-2331 — What the daily live check found: a refused file, hidden lessons, one door for a download

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell (DR-2326: gaps are found and fixed until we are done)
- **Extends:** DR-1241 (the live check), DR-0076 (nothing is done until measured)

## Context

The check that tests each wall on the live database was red. It had been red on every run looked at but two, and the red was read as noise.

## What was measured

- **A landlord's file was refused whole** when a home in it had no rent. The live table must hold a number there; the test database did not ask for one, so every test passed.
- **The lessons to review showed the oldest 200 waiting.** With that many waiting, a new one reached nobody. The same test fails the same way with 250 waiting, and passes with the repair.
- One image registry refused a download ("Data limit exceeded") and held every merge.

## Impact

A landlord could not bring in records. A member's lesson could wait where Darrell would never see it.

## Decision

1. A home with no rent comes in, and reads as "not written down".
2. The newest 1000 waiting lessons are read, oldest first.
3. The NAS's Python image is asked for from three registries in turn (`scripts/nas-py38.sh`).
4. **A red live check is work, first in line.** It is read before new building starts.

## Verification

`0377-landlord-import-smoke.sql` and `0237-member-lesson-review-smoke.sql` (now with 250 waiting), failing before 0387 and passing after; both run on the live database daily.
