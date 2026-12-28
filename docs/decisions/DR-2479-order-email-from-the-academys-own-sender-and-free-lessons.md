# DR-2479 — Order email from the Academy's own sender, and free lessons

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell (priorities: automated customer communications; preparing the Academy for launch)
- **Extends:** DR-2472, DR-2474

## Context

A buyer heard nothing from the Academy after paying, and the free previews were placeholders.

## What was measured

- The test suite proves the mail sender against a stand-in server: sign-in, one message, a refusal that keeps the
  password out of the error, a timeout, and refusal of crafted addresses. It has not sent through Gmail.
- The Pages Functions bundle compiles with Cloudflare's socket module.

## Decision

1. The first payment word that marks an order paid sends the buyer a confirmation and the steward a note, with a
   line when a printed book must be shipped. A mail failure never undoes the purchase.
2. It sends over TLS from `ACADEMY_MAIL_ADDRESS` with `ACADEMY_MAIL_APP_PASSWORD`. No library or mail service is
   added. A separate Academy account is recommended, so the family mailbox password stays off the payment server.
3. Off until both secrets exist; the Square connector installs them.
4. The Start Free page lists published lessons marked free, for any signed-in person. The database rule for this
   already existed (0419). No certificate is offered on a course not held.

## Impact

No database change and no permission change.

## Verification after merge

Deploy and site-health green. With the secrets added, a sandbox purchase must deliver both messages.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| No message has been sent through Gmail | owner, then agent | open: add the two mail secrets, then buy in test mode; re-review: 2027-01-11 |
| No welcome, shipping or marketing email; no retry of a failed send | agent | open: after the first real send; re-review: 2027-01-11 |
| Readiness assessments have no questions | owner | open: choose them from the book; re-review: 2027-01-11 |
