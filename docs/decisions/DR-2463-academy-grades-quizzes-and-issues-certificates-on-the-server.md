# DR-2463 — The Academy grades quizzes and issues certificates on the server

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell (reuse the existing education work where it is secure; keep the Academy separate)
- **Extends:** DR-2456, DR-2462

## Context

The brief asks that existing education code be reviewed and reused where technically compatible and secure, without changing Love Corner or the Institute and without carrying their data or content into the Academy. The review is in `docs/academy-reuse-review.md`.

## What was measured

- A local PostgreSQL 16 database: 0420 applies twice and `0420-academy-quizzes-smoke.sql` passes.
- The smoke also attacks completion, purchases and the admin role. It failed, naming the wall, when the answer key was made readable, when a student could write an attempt, and when the quiz requirement was removed.
- Unit and rendered tests with a stubbed client.

## Decision

1. Nothing is imported from the Institute. The Academy has its own tables, screens and rules.
2. Answer keys are readable by an admin only. The database grades, and allows ten tries a day per quiz.
3. A lesson is accepted as complete only if the person may read it and has passed its quiz; the database stamps the time.
4. Academy admin is held by account id, recorded once from the stewards' existing accounts, never matched by address afterwards.
5. A certificate is issued only by the database, after every published lesson is marked complete and every published quiz passed. It names its issuer, can be withdrawn, and says it is not an academic credential.
6. Read-aloud uses an offline device voice only.

## Impact

Production gains six tables, three functions, a trigger on `academy_progress` and a narrower Academy admin check. Nothing outside the Academy changes. A steward without an account when 0420 runs must be added to `academy_admins` by hand.

## Verification after merge

Confirm db-migrate applied 0420, the deploy ran on the merged commit, and site-health is green.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No quiz questions exist; they must come from the manuscript and be approved | owner | open: with lesson loading; re-review: 2027-01-10 |
| Watching or reading a lesson cannot be proven; completion is backed by the quiz where a lesson has one | owner | open: decide whether every lesson needs a quiz; re-review: 2027-01-10 |
| No admin screen for quizzes, grants or certificate withdrawal | agent | open: administration slice; re-review: 2027-01-10 |
| Not walked against the live server | agent | open: with the first loaded lesson; re-review: 2027-01-10 |
