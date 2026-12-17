# DR-1996: The workbook's future side (pay dates, bills, debts) joins the one batch approval

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** B (real money records; additive, gated, reversible)
**Type:** feat
**Area:** `app/src/lib/money-workbook-plan.js`, `app/src/components/money/MoneyImportApply.jsx`, `app/src/components/Debts.jsx`, `app/src/lib/financial-engineering.js`, `app/src/poe-financial-mvp-v28.jsx` (one bag line)
**Sent in by:** Darrell, 2026-12-16: build 4A6D464 still shows November records, $0 expected income, 121 inferred bills and no mortgage details; prepare the future-side updates from the workbook for one batch approval, leave conflicts pending, and do not present debt capacity as reliable while balances are unverified.
**Reserved:** `refs/heads/reserve/dr-1996` on origin.
**Pairs with:** DR-1980 (bank rows), DR-0076 (no claim without evidence)

## Context

DR-1980 saves bank history. Safe to Spend reads the future from three other places, none of which bank rows fill: a pay schedule per income (`moneyPlan.settings.incomeSchedule`), recurring obligations, and debt accounts.

## What was measured

Synthetic data only; this repository is public. Traced in `safe-to-spend.js` `incomeEvents`:

| figure on the phone | where it comes from |
| --- | --- |
| $0 expected income | A saved income with no pay schedule needs a pay rhythm inferred from payroll deposits in the ledger; a rhythm whose last deposit is over two pay periods old (the ledger ends in November) is dropped, and the income's monthly amount is "left out" with that stated in the assumptions. The $15,500 is the sum of the saved incomes' monthly amounts, which the engine does not count until it has dates. |
| 121 inferred bills | Rhythms guessed from past payments in the same ledger. A saved recurring obligation with the same name replaces the guess; none exist for these payees. |
| Mortgage details missing | There is no debt record for them: debts are accounts flagged as debts, and the workbook's register was never turned into accounts. |

## Decision

1. The approval step also prepares, from the workbook, add-only: pay dates for each saved income that one payroll line matches (frequency and next date only; the saved amount stays and a difference is shown), recurring bills (marked provisional: the workbook calls them tentative), and debts as accounts marked unverified.
2. Held with a reason: a bill with two amounts, a one-time carryover, a bill or debt already saved (left as set), a debt with no balance, a payroll line matching no or several incomes, a saved pay schedule, and anything named by a blocking review item the owner has not answered "as written". Mortgage and debt payments ride on the debt's minimum, not on a second bill.
3. One summary, one checkbox, one button. If any part fails after the bank rows saved, every row of the batch is removed. Each batch has one undo covering rows, bills, pay dates and debts, found again from the saved data after a reload.
4. The Debts tab says, whenever a debt's balance came from the workbook, that totals, payoff dates and extra-payment amounts are estimates until each balance is confirmed from a statement.

## Impact

Nothing existing is edited or deleted. Mortgage terms beyond balance, rate, minimum and due day are not in the workbook and stay unfilled. No schema change, no paid service.

## Verification

`money-workbook-plan.test.js` (eligibility, holds, idempotent repeat, Safe to Spend reading the new pay date, undo from saved data, rollback on failure), the DR-1980 tests, and the 50 existing money test files.
