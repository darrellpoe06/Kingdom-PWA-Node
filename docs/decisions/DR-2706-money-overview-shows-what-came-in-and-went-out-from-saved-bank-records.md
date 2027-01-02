# DR-2706: Money Overview shows what came in and went out, from the saved bank records

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (a read-only view of records already saved; nothing is written)
**Type:** feat
**Area:** `app/src/components/money/MoneyBankReport.jsx`, `app/src/components/money/MoneyOverview.jsx`
**Sent in by:** Darrell and Christina, 2027-01-02: the simplest useful report in the existing Money Overview, from the Chase December file, visible to both of us.
**Reserved:** `refs/heads/reserve/dr-2706` on origin.
**Pairs with:** DR-2692, DR-2703, DR-2510

## Context

The in-Upload report showed what came in and went out but was read-only and tied to the open upload card, so it was gone after closing and the other person never saw it. The bank rows, once added to the books, are saved in the household ledger that both sign in to. Nothing showed them as a plain report.

## What was measured

The real December file was read with the existing upload reader and summarized with the existing summary code: 201 rows, in, out and difference equal the numbers the upload card showed; six online transfers are separate. The saved-rows path uses the same summary function on the same fields (date, description, amount).

## Decision

1. Money Overview opens with one report for one saved bank account and month: account, dates, total money in, total money out, the difference, transfers kept apart, and the transactions as the bank wrote them.
2. It is labelled "Chase only — partial household coverage" (the account's own name for any other bank). Accounts with no saved rows never hide it; it says they are not in the totals.
3. It needs no category, budget, entity or account setup. With no saved bank rows it says how to get one instead of showing zeros.
4. It reads only saved records, so what both of us see is the same. Approval stays the upload card's one summary and one button; the save skips rows already there.

## Impact

Nothing is written, moved or removed. The household budget card and every other Overview section stay below it, unchanged.

## Verification

`money-bank-report.test.jsx` (5) on invented accounts and rows; the real file's totals checked against the upload card; lint, format, layout, contrast and touch-target guards clean.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Money Overview on the phone | first section, existing layout, 36px targets | open: read on the phone; re-review: 2027-01-09 |
| Every person: Darrell and Christina | the same saved records, the same report | open: not walked signed in as each; re-review: 2027-01-09 |
| Not in the app yet: other accounts' downloads | named as not in the totals | open: Darrell uploads them; re-review: 2027-01-31 |
| What was already there: the upload report, the household card | untouched | closed |
| What could be lost: rows | nothing is written | closed |
| Every road in: spreadsheet, screenshot, typed rows | all saved rows are read the same way | closed |
| When it fails: no saved rows, no account name | says so, never zeros | closed |
| Who watches it: every release | one test file runs in CI | closed |
| Signed in as them: the live shared record | not tested here, the build has no route to it | open: two real sign-ins; re-review: 2027-01-09 |
