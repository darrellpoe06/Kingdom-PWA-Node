# DR-2509: What a customer asked for reaches the shop, and no form asks for what we hold

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A (a request that reached nobody, and boxes that asked twice)
**Type:** build
**Area:** `app/src/components/ShopRequests.jsx`, `app/src/lib/shop-requests.js`, `app/src/lib/what-we-have.js`, `infra/supabase/migrations-auto/0443-a-shop-knows-who-is-writing.sql`, `scripts/e2e/practice-people.mjs`
**Sent in by:** Darrell, 2026-12-28, 5:19 PM CT: "Why would we be asking that for anybody... you already have that information... Make sure the whole workflow works." 8:22 PM: "Gap analysis... also workflows."
**Pairs with:** DR-0081, DR-0374, DR-2502, DR-2508

## Context

Practice people walked Moore Divahs and the church bus on a phone, as DR-2502 promised.

## What was measured

- A customer sent an order request from the Moore Divahs app and was told the shop would reach out. The request was kept in the CRM. The shop's own board said "No orders yet." DR-0374 made the sending work; no screen of the shop's read it.
- The shop's message list called a customer "Customer" and eight letters of a number.
- "Sign in" under My orders left the shop's app for a page headed PoeTech.
- The ride form and the order form asked for the name, cell and email the person had given a minute before.
- 0442 (DR-2508) passed every test and was refused by the live database: the church roll table is in our test copy and not there. Twenty such tables were found. "Who is who" (DR-2501) and "who goes first" (0403) read the same table, so they failed live too.

## Decision

What was decided before, and how it stands:

| Decision | How it stands |
|---|---|
| DR-0081: one CRM, and an order begins when a request is taken | kept. The request stays a CRM row; "Start the order" moves it to booked and makes the order |
| DR-0374: a request that fails says so | kept |
| Payment is the owner's hand | kept. Nothing here touches money |

1. Requests sent from the shop's app are at the top of the shop's Orders: who, how to reach them, their own words. Start the order, I reached out, or Not going ahead. Each move is kept with its time.
2. The shop reads its customers by the name they gave. Nobody else does.
3. Signing in happens inside the shop's app.
4. A form for the person signed in starts with what we hold. Only an empty box is filled, and it is theirs to change. It is done on the ride, order, conference, venue and ministry forms. A prayer request stays blank, because somebody may want it so.
5. The church roll is made live, empty, for the church office only. The test copy now lacks every table the live one lacks, so a change that needs one is stopped before it lands. With the first draft of 0442 it stops.

## Impact

Requests already waiting appear the first time the shop opens its board. Nothing costs money.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the shop's app has no bell | requests lead the first tab | open: tell the shop when one comes in; re-review: 2026-12-31 |
| Every person: customer, second customer, shop, rider, coordinator | walked | open: class student, class teacher, TLC, PoeTech; re-review: 2026-12-31 |
| Not in the app yet: requests set aside as not going ahead | kept in the CRM, off this list | open: a list of them; re-review: 2027-01-04 |
| What was already there: + New order, messages, the CRM | untouched | closed |
| What could be lost: an order made twice | the request moves first; refused means no order | closed |
| Every road in: name and cell from an email or a cell sign-up | both filled | closed |
| When it fails: the list cannot be read | it says so | closed |
| Who watches it: every release | the walk runs on every change | closed |
| The other nineteen tables: written once, never live, read by no screen; and the roll has no screen to fill it | left out of the test copy | open: Darrell says which are wanted; re-review: 2027-01-04 |
| Signed in as them: customer, shop, rider, coordinator | walked | closed |

## Verification

`0443-a-shop-knows-who-is-writing-smoke.sql`, `what-a-customer-asked-for-reaches-the-shop.test.jsx`, `practice-people.mjs --only=customer` and `--only=rider`.
