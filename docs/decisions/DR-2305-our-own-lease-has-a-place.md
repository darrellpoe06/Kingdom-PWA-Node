# DR-2305 — Our own lease has a place, and it is the one that prints

**Status:** Accepted
**Date:** 2026-12-24
**Declared by:** Darrell
**Extends:** DR-2292 (a paper opens finished), DR-2303 (a handoff is part of done)

## Context

"I'm assuming there's a place for us to actually add all the things... so we can edit whatever and we can do what we want. It was built in. I'm not sure if it still is... validate that and verify that. Look at the DRs, the Ways... or don't create it, it's already there, and make sure it works properly."

## What was measured

It was not there. Since 2026-08-28 the lease file said an edited lease was stored "per instance (0157)". Migration 0157 is the order of the doors. No table, save or load ever existed, so every lease printed the default. The deposit on a home could not be edited on any screen, and a lease that was filed did not put its days on the home.

## Impact

He could not change his own lease, and a comment said he could. A false comment is worse than none: it stopped anyone from looking.

## Decision

1. **Documents, "Change our lease and our usual terms"**, for the owner. The words of every section, in plain writing, and the usual terms (late fee, insurance, day rent is due, guest days, utilities).
2. It is kept in the papers table (kind `house-lease`, 0371). Every save is a new version and the newest is in force. A filed or signed lease never changes.
3. Every lease after it uses it, a manager's too. A manager reads it and cannot change it; a worker and a tenant never read it.
4. When it cannot be read, the page says so. It never hands over the standard words in silence.
5. An edit that takes out something a lease needs is named before it is saved, and is not refused.
6. Filing a lease puts its days and deposit on the home. A deposit already on record is never changed by a paper. The deposit can be edited under Edit tenant.
7. A comment that names where something is kept is a claim, and is checked like one.

## Verification

0371 and its smoke; `our-own-lease.test.jsx` (every clause goes out in words and comes back exactly).

**re-review:** 2026-12-31, after he has changed it once himself.
