# DR-1967: The workbook comparison runs only on loaded records, and the review answers are saved on the device

**Date:** 2026-12-16
**Status:** Accepted
**Tier:** B (real money review; nothing is applied, no record is written)
**Type:** feature
**Area:** `app/src/lib/money-review-decisions.js`, `app/src/components/money/MoneyReviewDecisions.jsx`, `app/src/components/money/MoneyWorkbookStaging.jsx`
**Sent in by:** Darrell, 2026-12-16: confirm the account matches, resolve the possible duplicates and blocking items, verify the comparison reads the current saved records, give an accessible way to confirm and save the decisions, complete the backup coverage check before any import is proposed.
**Reserved:** `refs/heads/reserve/dr-1967` on origin.
**Pairs with:** DR-1868 (staging), DR-1883 (records copy), DR-1954 (workbook routing), DR-0076 (no claim without evidence)

## Context

The review screen compared the workbook with `money.data` and printed counts. When the saved records had not loaded, or the device held none, every row would have read "new" and every account "unmapped": a zero that looked like an answer. Account matches were only proposed, never confirmed, so the comparison could not be trusted for any account, and there was no place to answer the workbook's own blocking items. The backup blocker was one fixed sentence.

## What was measured

Synthetic records only; this repository is public.

| what | measured |
| --- | --- |
| Records not loaded, demo, or no accounts/transactions | comparison withheld; the screen says so as an alert; the approval list says nothing can be called new or duplicate |
| Loaded records | comparison runs with the confirmed account map; the saved date range is shown; records ending 45+ days before today warn that "new" is not proof |
| A correction answer with no text | does not count as answered |
| Backup coverage | rows for accounts, transactions and debts: what an import would touch, what the device holds, whether a verified copy made this session matches; the verdict is never ready |
| Controls | every select, radio and textarea has a label; legends group each set; the save result is announced in a live region |

## Decision

1. `assessBooks` decides whether the comparison may run: loaded, not demo, accounts and transactions both present. Otherwise `recon` is null and the screen shows why. The Money bag now carries `booksLoaded` and `booksDemo` from the shell.
2. An account match counts only when chosen and confirmed; the confirmed map feeds `reconcileWithExisting`, which already ranks it above a proposal.
3. Possible duplicates get "same record: skip" or "different record: keep as new", shown beside the saved row. Blocking workbook items get "right as written", "wrong: my correction" (text required) or "keep out of the import". All answers are saved only in their own device database, never in the books or the cloud.
4. `backupCoverage` compares the last verified encrypted copy made this session with what is on screen. It reports `protectsAllRecords: false` because the device cannot list rows that live only in the NAS database, and names that exact blocker. `readyToApply` stays false.

## Impact

No record is written; the books are untouched. One new device database for answers. The shell passes two more fields to the Money bag. The comparison no longer runs on empty or unloaded records.

## Verification

`money-review-decisions.test.js` (6) and `money-review-decisions-render.test.jsx` (2), synthetic; the staging (38), routing (3) and backup-card suites still pass.
