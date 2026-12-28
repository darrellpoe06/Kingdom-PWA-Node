# DR-2469 — An Academy course is bought through Square, and the payment server grants it

- **Status:** Accepted (built, closed; opening it needs the owner's Square sandbox keys, then approval for live payments)
- **Date:** 2026-12-28
- **Declared by:** Darrell (Phase 2 brief: cart and checkout, server-verified enrollment, Square only, no live payments before approval)
- **Extends:** DR-1451, DR-2456

## Context

The Academy could give access only by hand. The existing Square seam serves the PoeTech store; turning on its keys would open that store too.

## What was measured

- Square's link builder and signature check in `_lib/square.js` are reused unchanged.
- Unit tests with a stubbed database and Square: price from the database, shut by default, test and live never mixed, unsigned word ignored.
- Migration 0421 applied twice on Postgres 16; its smoke passed; four planted breaks (buyer may mark paid, buyer may edit orders, anyone reads orders, no price check) each failed it.
- No Square sandbox round trip yet: no keys exist for it.

## Decision

1. Separate `ACADEMY_SQUARE_*` settings and a separate webhook address. The PoeTech store and its webhook are not changed.
2. `ACADEMY_CHECKOUT=test` serves administrators against the sandbox only; `on` serves everyone against live Square only; anything else is closed.
3. Only courses and the bundle are sold. Books and audio wait for files and shipping.
4. An order is recorded at the database price before the buyer leaves; access is granted only from Square's signed completed payment, once.
5. A refund of the whole price removes the access that order gave. A part refund changes nothing.
6. Coupons are off until promo codes are decided.

## Impact

One new table and two server-only functions; no existing permission changes. The administration page shows paid orders and course sales.

## Verification after merge

Confirm migration 0421 applied, the deploy ran, site-health is green and the checkout answers closed.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Sandbox purchase and refund not run | owner | open: add the sandbox settings; re-review: 2027-01-11 |
| Sales tax is not calculated; bundle price gives no credit for a course already bought; no promo codes | owner | open: decide before live payments; re-review: 2027-01-11 |
| Chargebacks, certificate withdrawal on refund and an order-creation rate limit are not handled; refunding the first of two payments for one course removes access although the second stands | agent | open: handle before live payments; re-review: 2027-01-11 |
| Academy sales are not posted to the business books | agent | open: decide with the owner which entity; re-review: 2027-01-11 |
