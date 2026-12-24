# DR-2292: A paper opens already finished from what we know

- **Date:** 2026-12-24
- **Status:** Accepted
- **Extends:** DR-2276, DR-2272**
- **re-review:** 2026-12-31

## Context

Darrell, over a lease that read "[leaseStart] and ends on [leaseEnd]": *"why not the date we are in currently as a default unless it is from the past?"* and *"We have all this data that's useful that should be integrated... from the standpoint of a tenant, a landlord, the law, and historical data being accurate and clear."*

## What was measured

A blank printed the program's own name for it. The desk read the home and the tenancy, and not the tenant's record or application: the lease named a tenant by first name and said "the people named in this lease" while naming none. No letter carried a date.

## Impact

A paper that was almost finished could not be handed to anyone.

## Decision

1. Each paper is filled from the home, the tenancy, the tenant's record, their application and the house's last choices. What is left has a line, in words.
2. A date we do not hold is today's and can be changed. A lease still running keeps its days; one that ended or was never written starts today for a year, and the page says why. A walk through the home is dated the day it was. Birth, move-in and job dates are the past, and stay the person's to say.
3. The lease names everyone who may live there. The tenant pays their own utilities and the landlord none, unless it is changed for that home (Darrell, the same morning).
4. A tenant on file by first name is completed from their own application, never replaced.

## Verification

`a-paper-opens-already-finished.test.jsx` opens every paper and finds no program name, no raw date and today's day on each.

**Amended 2026-12-24 (Darrell):** "We should only have to put in things we don't know... stop making work for humans." The form shows only what is missing; the rest is filled in and one tap from being changed. The deposit is one month's rent until another is on record. The late fee is his 10%, worked out in dollars ("$125.00 (10% of the monthly rent)"); Illinois sets no statewide number (P.A. 104-0479 as enacted), so the lease calls it ours, not the law's. A law question is never asked of him.
