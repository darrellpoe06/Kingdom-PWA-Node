# DR-2294: Our notes are ours, and the tenant is kept told

- **Date:** 2026-12-24
- **Status:** Accepted
- **Amends:** DR-2222 and 0150 (notes a tenant could read)**
- **re-review:** 2026-12-31

## Context

Darrell: *"The tenants can read what we allow... those messages are our businesses not tenants... however we will update the tenants on timelines."* And why: *"We've had 1099 workers say stuff that wasn't reality, just assumptions... get what we know, analyze the truth, and then come together with a plan."*

## What was measured

0150 let a tenant and their household read every note on their tenancy and every worker's note and picture on their jobs, unless a note was marked for the family alone. A worker could write on the tenant's thread. The lease promised the tenant "every message".

## Impact

A guess, written down to be worked through, could reach the tenant as news.

## Decision

1. A tenant's side reads what it wrote and what we chose to show it (0368), older notes included.
2. A worker tells the team, not the tenant: what they saw and checked, and what they are not sure of. The family, or a manager given messages, writes to the tenant.
3. "Update the tenant" on a job sends one message and the day it is expected to be done, beginning "We are taking care of it."
4. The lease says the tenant gets those updates, and that what we write to one another is our own.
5. The thread between the tenant and the family is unchanged.

## Verification

`0368-our-notes-are-ours-smoke.sql`: tenant, household, worker, manager and owner each read and write what they should. The earlier smokes for 0150, 0306 and 0357 pass before and after.
