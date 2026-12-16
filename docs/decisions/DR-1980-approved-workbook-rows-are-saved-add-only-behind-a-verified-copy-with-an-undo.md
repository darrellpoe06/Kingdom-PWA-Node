# DR-1980: Approved workbook rows are saved add-only, behind a verified copy, with an undo

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** B (real money records; additive, gated, reversible)
**Type:** feat
**Area:** `app/src/lib/money-workbook-apply.js`, `app/src/components/money/MoneyImportApply.jsx`, `app/src/components/money/MoneyWorkbookStaging.jsx`, `app/src/lib/money-review-decisions.js`, `app/src/poe-financial-mvp-v28.jsx` (one bag line)
**Sent in by:** Darrell, 2026-12-16: finish the spreadsheet-to-working-records workflow; approve a batch of clear records, leave uncertain ones pending, back up what the batch can change, never claim coverage that cannot be verified.
**Reserved:** `refs/heads/reserve/dr-1980` on origin.
**Pairs with:** DR-1868 (staging), DR-1883 (encrypted copy), DR-1967 (answers, books assessment), DR-0076 (no claim without evidence)

## Context

The review screen could compare and record answers but had no way to save anything, and its backup check could never read "ready" because rows held only in the NAS database cannot be listed from the device.

## What was measured

Synthetic data only; this repository is public.

| what | measured |
| --- | --- |
| Transactions reach the device through the synced-table pull | the shell's local records mirror the database rows once signed in and verified, so the device copy holds them |
| The import only adds | it never edits or deletes a record; the one thing to undo is the rows it added, by id |
| Balance engine | with a verified checkpoint, rows dated on or before it change nothing and later rows change the balance; with no checkpoint every row counts, so the rows would be counted twice |

## Decision

1. Only actual bank rows are imported, with stable ids `wb-<stageId>`, so a repeat adds nothing. Description, source file, sheet and row, funding and economic entity and the workbook's own category text are kept. Review-marker categories save as "other" and the row is flagged.
2. A row is imported only if its account is confirmed in the saved answers, it is not a duplicate (a possible duplicate needs the owner's "different"), and its account has a verified balance checkpoint. Other rows stay held, each with its reason. Unrelated unresolved items do not block valid rows.
3. Projected, deferred, rent, goals, pending, debts and balance snapshots stay staged; none becomes a transaction.
4. The Apply button opens only when records are loaded and real, a verified encrypted copy matches the records on screen, and the device is signed in to the synced records. The summary shows additions, updates (always none), skipped duplicates, held rows and each account's balance before and after. An explicit checkbox is required.
5. One save call; if it throws, reports a failure, or the saved device copy read back lacks a row, every row the import added is removed. Each batch has an undo that removes exactly its rows.
6. The copy plus the undo cover every record the import can change. A NAS database dump covers more than that and is not claimed.

## Impact

One new write path, add-only. Balances, bills, Safe to Spend and the day-by-day plan read the saved transactions, so they refresh. No schema change, no paid service, no private data in the repository.

## Verification

`money-workbook-apply.test.js`, `money-import-apply-render.test.jsx` (approve, save, reload, repeat), updated review and staging tests; 50 existing money test files pass.
