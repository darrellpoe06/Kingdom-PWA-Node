# DR-1831: The tailnet road only shrinks

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A -- one test and a plan of record; no road removed or added
**Type:** ways
**Area:** `the-tailnet-road-only-shrinks.test.js`, `lesson-queue-census.py`, migration 0353, `served-lesson-queue.py`
**Sent in by:** Darrell, 2026-12-08: a review of the whole process, since we do not need the tailnet any more; SSH and the CLI
**Pairs with:** DR-1828 (we do not need Tailscale), DR-1360 (the NAS initiates every road), DR-1810 (the NAS registers its own runners), DR-1431 (the public road), DR-0108

## Context

DR-1828 ruled the 67 workflows that name `TS_AUTHKEY` are reversed under a down-only count. No count
existed, and nobody had measured how many of the 67 were actually dead.

## What was measured

- 67 workflow files name a tailnet credential. Newest finished run of each: 39 failed, 24 passed, 4
  never ran. Every failure read is the join step.
- The join last worked on 2026-10-28 (`lessons-sync` 01:26Z; `nas-health` 2026-10-27). Six weeks.
- 25 of the 67 run on a schedule, so the dead join spends hosted runner time on every tick while the
  lesson PRs wait in the same queue.
- The 24 that pass do not need the join: it is `continue-on-error` and they read the road the NAS
  publishes (`served-lesson-queue.py`, `served-anon-key.py`, `served-migration-receipt.py`).
- What the 67 do over the join: 47 SSH into the NAS, 14 reach the database, 19 only hold the secret.
- The road that needs no tailnet for SSH exists and is stuck: `house-runner-arm.yml` failed
  2026-12-08 at "Mint a registration token". The reason is in `last-run.json` on the NAS, and the
  only reader of that file (`loops-health`) reads it over the dead join.

## Impact

A new workflow cannot join the tailnet. Each reversal lowers the ceiling in the same change, so the
number left is always a tested fact.

## Decision

1. `the-tailnet-road-only-shrinks.test.js` pins the count at 67: more fails, and fewer fails until the
   ceiling is lowered.
2. Three roads replace the join, each already decided:
   a. **Reads:** the NAS publishes one receipt; the runner reads it over the public road (DR-1431).
      The per-service health witnesses fold into one reader of the NAS's own `health-check` loop.
   b. **Work into the NAS:** the NAS pulls it on the `services-sync` clock and writes its receipt
      (DR-1360). `lessons-sync`, `place-doors` and `complete-addresses` go first.
   c. **SSH and the CLI:** a job on the house runner is inside the house and reaches the NAS on the
      LAN (DR-1810). `house-runner`'s `last-run.json` is published so its refusal is readable.
3. Order: 2c's receipt, then the two lesson workflows, then the scheduled witnesses, then the rest.
   `re-review: 2026-12-12` for the first three; DR-1828's `2026-12-22` stands for the whole.

4. Built in this change: the census carries where the house runner stands as two enumerated words
   (`house_runner`, `house_runner_step`) through migration 0353 to `served-lesson-queue.py`.

## Verification

- 0353 on PostgreSQL 16: `refused` and `register` rode the receipt; `refused for Mary` and a
  token-shaped step were dropped.

- The test passes at 67; with one more workflow added to the read set it counts 68 (proven to catch).
- Not verified: whether the NAS-side `lesson-parity` loop already covers what `lessons-sync` did; the
  runner list (this session's access refuses that path); the OpsBoard as a user sees it.
