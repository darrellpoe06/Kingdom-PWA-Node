# DR-2403 — The reminder clock has the right key

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (DR-0076, DR-0381: a check that never works is not a check)
- **Extends:** DR-2310 (what the app sends by itself), DR-0398 (the order path has a live witness)

## Context

Reading the first ring of the house clock (DR-2402), the line above it was not a count. It said "Invalid authentication credentials."

## What was measured

- Three of three site-health runs read, from 2026-12-25 and 2026-12-26, were refused the same way. The step was allowed to fail and nobody was told.
- It sent the stored key. The house database takes the key the served app carries, which `scripts/served-anon-key.py` already reads for three other jobs.
- The Moore Divahs order check in the same file sent the same stored key to the same address.

## Impact

A reminder an owner turned on would have gone out only while an owner or manager had the app open. None is known to have been missed.

## Decision

1. The clock reads the key from the served app and asks with that. Its switches and brakes stay in the database: off until an owner turns one on, nine to six Central, once each.
2. An answer that is not a count is an error on the run.
3. The order check uses the same key, and reads the database's own spacing: it answered `{"ok": true}` and the check, looking for no space, called a pass "not measured".

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Other steps in this file still hold the stored key for the older address | agent | open: read each one and retire what no longer answers; re-review: 2027-01-05 |

## Verification

`the-reminder-clock-has-the-right-key.test.js`, and a run of the real job from this branch.
