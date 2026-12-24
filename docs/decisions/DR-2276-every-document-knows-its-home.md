# DR-2276: Every document knows its home, its tenant and the law

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-0936 (papers and signing), DR-0101 (fair and lawful screening)
- **re-review:** 2026-12-30

## Context

Darrell, over a past-due notice that said "This door has no state recorded": *"What?!!!!!! STATE?!!!! ILLINOIS!!!!!!!??... FIX IT"* and *"Review all documents!!!"*

## What was measured

Of the twelve papers, each was built from the tenant's record, which has no address, so none had the state, city or full address the home's own record holds. Four never opened, because nothing passed them an applicant, a worker or a job. Blanks could not be filled in. A paper sent for signature still said DRAFT.

## Impact

No paper could be finished in the app, and the legal lines asked a question the state had already answered in print.

## Decision

1. `home-place.js` joins the home and the tenant. The state comes from the home, then its address, then the one state every other home shares. Two states settle nothing.
2. Illinois values are read from the legislature's own pages, each with its page and day: rent demand, deposit statement, deposit return, deposit interest. They stay unverified until a named person confirms them.
3. Entry notice is the house's own, at least 24 hours, because Illinois sets no statewide number.
4. The lease opens with everything a tenant pays, as 765 ILCS 705/35 requires of leases made from January 1, 2027.
5. Every blank has a line to fill in; every paper opens.
6. What is sent to be signed is the final copy. With a blank left, it is not sent.

A room lease still waits on the per-home clearance (DR-029).

## Verification

`every-document-knows-its-home.test.jsx`, including the notice as it failed on his screen.
