# DR-1968: The screenshot workflow is proven from upload to the daily plan, and offers existing accounts before a new one

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** B (real money intake; the change reorders one question's choices and adds tests)
**Type:** fix
**Area:** `app/src/lib/books-intake-questions.js`, `app/src/__tests__/money-screenshot-e2e.test.js`
**Sent in by:** Darrell, 2026-12-16: update FOS by uploading bank screenshots, reviewing the extraction and approving; verify it end to end; never create another account because a label differs.
**Reserved:** `refs/heads/reserve/dr-1968` on origin.
**Pairs with:** DR-0709 (the one Upload), DR-0076 (no claim without evidence), DR-1884 (day-by-day plan)

## Context

The Upload panel already reads a banking-app screenshot into an available balance with a date, rows, and a checkpoint, matches the account by last four digits, and writes on approval. What no test showed was the whole chain after approval (saved records, Safe to Spend, the day-by-day plan reading the same balance) and what happens when the screenshot's digits match no account. In that case the question listed "Create a new account" before the existing accounts, so one stray tap would have split an account's history.

## What was measured

Synthetic accounts and rows only; this repository is public.

| what | measured |
| --- | --- |
| Label differs, last four match | the existing account is used with its entity; the account-creation callback is never called |
| Available vs present balance, pending row | checkpoint amount 0 with the balance held separately, basis "available", dated from the screenshot; the pending row is saved as pending and Safe to Spend equals the available balance, not the balance minus the pending row |
| After approval | Safe to Spend and the day-by-day plan day 0 both read the same personal balance |
| Same screenshot again | 0 new rows, the checkpoint recorded once |
| Digits match no account | an open question lists every existing account; the new-account choice is last; nothing is written before an answer |

## Decision

1. The account question offers matching accounts first, then every other existing account, and the new-account choice last, labelled "None of these: create a new account".
2. `money-screenshot-e2e.test.js` holds the chain above so a regression in any link fails a build.

## Impact

One reordered list in one question. No schema change, no record written. Image reading still depends on the NAS reader or the on-device reader fetched from unpkg.com; this change does not alter that.

## Verification

`money-screenshot-e2e.test.js` (5) plus the 15 existing books-intake, upload and screenshot test files (277 tests) pass.
