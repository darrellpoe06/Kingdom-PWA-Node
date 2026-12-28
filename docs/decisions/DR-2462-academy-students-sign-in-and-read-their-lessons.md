# DR-2462 — Academy students sign in and read their lessons

- **Status:** Accepted
- **Date:** 2026-12-27
- **Declared by:** Darrell (Phase 2 brief: "go ahead and build the accounts")
- **Extends:** DR-2456 (the Academy's students and walls)

## Context

The Phase 2 brief requires student accounts and a student dashboard on real data, with paid lessons open only to whoever holds them.

## Decision

1. Accounts use the one sign-in system. Registration stays closed to all but a steward until launch is approved.
2. Signed-out and signed-in people reach the sign-in, reset, account, courses-held and lesson pages; every other Academy address stays the holding page.
3. The student dashboard and lesson reader show only what the database's row rules return. Lesson files open through one-hour signed links.

## What was measured

- Unit and rendered tests with a stubbed client; gates, lint and build.
- Account pages in a browser at 344, 390 and 884 wide: no sideways scroll, no price shown.

## Impact

Signed-out visitors gain the sign-in and reset pages. No database, permission or existing screen outside the Academy changes.

## Verification after merge

Confirm the deploy ran on the merged commit and site-health is green.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Signed-in screens not walked against the live server | agent | open: with the first loaded lesson; re-review: 2027-01-10 |
| No verification or reset email: the sign-in server has no mail password | owner | open: App Password into repo secret SMTP_APP_PASSWORD; re-review: 2027-01-10 |
| No lesson content is loaded | agent | open: private loading road from the manuscript; re-review: 2027-01-10 |
| Database functions filtered out by the auth-check pattern were not read, and the NAS database was not queried | agent | open: before registration opens; re-review: 2027-01-10 |
| `run_property_reminders` is callable without sign-in (daytime only, no repeats) | owner | open: approve removing public execute; re-review: 2027-01-10 |
