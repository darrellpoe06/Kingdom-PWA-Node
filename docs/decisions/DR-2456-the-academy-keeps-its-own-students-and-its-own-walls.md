# DR-2456 — The Academy keeps its own students and its own walls

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell (Phase 2 brief: security and accounts before public registration)
- **Extends:** DR-2444 (the Academy's own address), DR-0187 (no membership without a claim)

## Context

The Phase 2 brief requires that an Academy customer never receives a family app or reaches household, tenant, contractor, property or financial records, and that the server enforces this. Sign-up on the backend is already open, and every new account got its own family instance on its first call to the app.

## What was measured

- A local PostgreSQL 16 database with the real schema files: 0419 applies twice, and `0419-academy-walls-smoke.sql` passes.
- Removing the no-instance clause made the smoke fail on "a flagged student was given an instance"; opening the lesson policy made it fail on "unpaid student sees more than the preview".
- Cloud project, read-only, 2026-12-27: every table in `public` had row level security on. The sovereign database was not queried.

## Decision

1. One sign-in system. Academy data lives in new `academy_*` tables; being a customer is a row in `academy_customers`.
2. `join_default_instance` returns nothing for an Academy customer who belongs to no instance. Anyone with a membership is unchanged.
3. Paid lessons and files open only to a holder of the course or of a bundle containing it. Files sit in the private bucket `academy-media`.
4. Purchases are written by an admin or the payment server, never by the customer.
5. Admins see customers, purchases and progress, never worksheet answers or notes.
6. Every product and lesson starts as a draft. Registration, payments and the banner stay off until launch is approved.

## Impact

Production gains eight empty tables, one private bucket and one clause in an existing function. No existing row or policy changes.

## Verification after merge

Confirm db-migrate applied 0419 to both databases, the deploy ran on the merged commit, and site-health is green.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No registration, sign-in or recovery pages yet | agent | open: next slice; re-review: 2027-01-10 |
| Whether verification and reset emails send from production is unverified | agent | open: test before registration opens; re-review: 2027-01-10 |
| The main app has not been walked as a signed-in Academy customer | agent | open: with the registration slice; re-review: 2027-01-10 |
| Database functions callable by any signed-in account have not all been read | agent | open: review before registration opens; re-review: 2027-01-10 |
| Some public tables accept or show rows to any signed-in account by design | agent | open: confirm each against a student; re-review: 2027-01-10 |
