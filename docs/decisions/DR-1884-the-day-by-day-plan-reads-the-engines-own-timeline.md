# DR-1884: The day-by-day payment plan reads the Safe to Spend engine's own timeline and only proposes moves

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B (real money view; read-only; no record is written, no payment is moved)
**Type:** feature
**Area:** `app/src/lib/daily-payment-plan.js`, `app/src/components/money/MoneyDailyPlan.jsx` (a "Day by day" view in the Bills section of `MoneySections.jsx`)
**Sent in by:** Darrell, 2026-12-15: continue the missing daily payment plan and cash-flow functionality, reusing existing calculations; every transaction, amount, account, status and running balance, including empty days; daily, weekly and monthly totals; which payments to move to prevent overdrafts.
**Reserved:** `refs/heads/reserve/dr-1884` on origin.
**Pairs with:** DR-1883 (records copy), DR-1868 (workbook staging), DR-0076 (no claim without evidence)

## Context

The Bills section lists due items and a calendar, and `cash-forecast.js` shows three horizons per account. Nothing showed every day in order with the balance after it, per-day flags against the cushion, weekly and monthly totals, or which payment could move to avoid a shortfall. The engine already walks cash day by day per entity (`buildSafeToSpend` timeline); a second walk would risk two answers.

## What was measured

Synthetic fixtures only; this repository is public.

| what | measured |
| --- | --- |
| Daily balance vs the engine timeline | equal to the cent on days 0, 10, 20 and the last day |
| Per-account balances vs pocket cash | self-check passes on every day |
| Window of 45 days | 46 rows, with empty days present |
| Weekly and monthly out totals vs window total | equal |
| Moves in the mortgage fixture | none names a mortgage; every one carries the "no creditor has agreed" note and the original due date |
| Empty data | status unavailable, no rows |

## Decision

1. `dailyPaymentPlan` reads each entity's engine timeline and adds no balance arithmetic. Items land on the account they name, else the pocket's primary account, else a "not yet on an account" row (the `cash-forecast.js` rule).
2. Every day is listed. A day below the cushion or below zero is flagged per entity; no entity subsidizes another.
3. Status is `unverified` when the engine says reconciliation is required or the projection uses estimates; it is `unavailable` with nothing to walk. Projected is never shown as paid.
4. Moves are proposals: movable bills, scheduled rows, debt minimums and incidents only; never a mortgage, tax or money held for others. The proposed date is the day after the next confirmed income. The original date stays visible and the note says no creditor has agreed.
5. Weekly and monthly views total the same rows.

## Impact

One new chip, "Day by day", in Bills. Nothing is written. No existing view changed. Extra cost is one more engine walk per render of that view, memoized on data, window and settings.

## Verification

`daily-payment-plan.test.js` (5) and `money-daily-plan-render.test.jsx` (2), synthetic. Lint clean. The legibility health record refreshed; only mapped color tokens are used.
