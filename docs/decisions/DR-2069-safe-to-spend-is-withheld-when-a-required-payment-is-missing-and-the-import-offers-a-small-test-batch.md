# DR-2069: Safe to Spend is withheld when a required payment is missing, and the import offers a small test batch

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** B (real money figure; the change only withholds, and adds an opt-in limit)
**Type:** fix
**Area:** `app/src/lib/safe-to-spend.js`, `app/src/lib/money-workbook-apply.js`, `app/src/lib/money-workbook-plan.js`, `app/src/components/money/MoneyImportApply.jsx`
**Sent in by:** Darrell, 2026-12-19: prove the spreadsheet import, the screenshot and the payment plan end to end; withhold a reliable Safe to Spend if required obligations are missing; prove the import on a small batch first.
**Reserved:** `refs/heads/reserve/dr-2069` on origin.
**Pairs with:** DR-1980, DR-1996, DR-0076

## Context

Safe to Spend already shows $0 "unverified" when a spendable account has no recent bank check. The planner skipped any owed debt whose minimum payment is unknown (`min <= 0 → continue`), so a missing required payment lowered the obligations and raised the figure with no warning. The import had no way to start small.

## What was measured

Synthetic data only; this repository is public. A debt of $500 with no minimum on file produced no obligation line and a positive figure marked verified. Starting from a bank-checked balance of $3,000, a $100 and a $70 bill and a $1,000 pay, the plan and the engine both read $3,830 on the last day, the same as the arithmetic by hand; a row dated before the checkpoint changed nothing.

## Decision

1. An owed debt with no minimum on file makes the figure unreliable: Safe to Spend reads $0 with "REQUIRED PAYMENTS MISSING" and the debts named, the projection stays visible as not usable, and the status is never "verified".
2. The approval step has an opt-in small test batch: the newest bank row, one pay schedule, one bill, one debt. The rest are held with that reason. The protections (verified copy, duplicate checks, rollback, undo) are unchanged.

## Impact

The figure can only go down to $0 with an explanation, never up. Entering the minimum in Debts clears it. No schema change.

## Verification

`money-plan-accuracy.test.js`, the small-batch cases in `money-workbook-apply.test.js` and `money-workbook-plan.test.js`, and the existing money test files.
