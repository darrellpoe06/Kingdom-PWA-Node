# DR-2283: How we evaluate an applicant, written where the work is done

- **Date:** 2026-12-23
- **Status:** Accepted
- **Extends:** DR-0101 §7 (fair and lawful screening), DR-2119, DR-2278
- **re-review:** 2027-01-06

## Context

Darrell: *"Earleen and owners should be alert to the application and begin the process of evaluating the potential tenants... is the Way to do that documented in the app?"* *"The process should be to call the landlord, call the references, and take notes about everything that they say."* *"Look and see who pays the taxes at the last location and make sure the landlord is the landlord."* *"the last 5 years is what we prefer"*

## What was measured

It was not documented. There was an Approve button, a Decline button and a reason box.

## Impact

Each person who reviewed did it their own way, and what a landlord said was kept in nobody's record.

## Decision

1. Applications opens with the steps, in order, and what may never be asked.
2. Each application lists who to call. Every question stands beside what the applicant wrote; each answer is marked as matching or not. What does not match comes back before a decision.
3. Before each landlord is called, the owner is looked up on the county's own tax page, and the names are compared. A different name is a question: they may manage it.
4. Every call is its own row with who called and when (0362). None is written over.
5. How long they stayed in each home is shown against five years.
6. The refusal list gains Illinois's own: source of income, arrest record, immigration status and the rest.

The tax page is opened, not read by the app. Neither county publishes a way for a program to ask, and the City of Champaign's parcel service requires a login.

## Verification

`0361-application-work-smoke.sql`, `an-application-is-seen-whole-and-worked.test.jsx`.
