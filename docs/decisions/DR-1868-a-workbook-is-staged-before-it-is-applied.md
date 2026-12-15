# DR-1868: A consolidated Money workbook is staged, compared and reviewed before anything is applied

**Date:** 2026-12-14
**Status:** Accepted
**Tier:** A (a pure staging module, a device-only store and a review-only screen under Money > Settings; no table, migration, sync key or ledger write; ships on `hold`)
**Type:** feature
**Area:** `app/src/lib/money-workbook-staging.js`, `app/src/lib/money-staging-store.js`, `app/src/components/money/MoneyWorkbookStaging.jsx` (mounted at the end of `MoneySetup.jsx`), `scripts/money-backup.sh`, their tests
**Sent in by:** Darrell, 2026-12-14, with the workbook `Poe_FOS_Money_Consolidated_Staging_1.xlsx`: update the Money section from it without rebuilding anything, preserve every existing record, show the findings first, and apply nothing until he approves. Approved the staging importer as a held PR the same day, with no live database write and no deployment.
**Reserved:** `refs/heads/reserve/dr-1868` on origin.
**Pairs with:** DR-0076 (no claim without evidence), DR-0103 (`hold` is the governor's hand), DR-0709 (the one Books upload), DR-1159 (the roads to a NAS value), DR-1435 (the goal is not the cushion), `MONEY_HANDOFF.md`

## Context

The workbook is a staging package, not a ledger. Its own "Read Me" says so: stage IDs and source references, match existing records before insert, preserve legitimate repeats, never import the evidence archive or projections as actual transactions, dry run, backup, diff, approval, rollback. The Money engine, the screenshot intake and the reimbursement, outstanding-check and tithes work already exist and are tested; what was missing was a way to bring the workbook in without turning evidence into transactions.

## Decision

1. **Stage first, in a package that cannot be mistaken for the ledger.** `stageWorkbook` reads the sheets into account snapshots, actual rows, pending items, projected rows (December, Jan-Mar, deferred), rent, debts, goals, scenario days and evidence. Evidence rows keep every cell under `fields` with no top-level amount or date. Nothing in the package is in the shape the ledger commits.
2. **Every record keeps its description, notes, source file / sheet / row and a stable id.** The workbook's Record ID where it has one; otherwise a content hash with an occurrence number, so a legitimate repeat survives and re-staging gives the same ids. A blank cell is unknown, never zero.
3. **The workbook's rules are checked as invariants** (`validateStaged`, proven to catch in the tests): nothing projected or deferred is paid; a pending item already in the available balance is never deducted again; Christiana's money never counts as household cash; a goal is not cash; evidence has no amount; Cash App, transfers and unclassified credits are not income until matched; the bank's running balance is never the amount.
4. **Uncertainty goes to a review queue, not to a guess.** Duplicates, probable duplicates, unclassified categories, Cash App rows, unpaired transfers, funding-vs-economic entity differences, unknown tenants, outdated or unknown balances, and the workbook's own Needs Review rows are queued `open`. Nothing resolves itself.
5. **Comparison with the books is local and read-only.** `reconcileWithExisting` runs on the device against `data.accounts` and `data.transactions`; an account mapping is a proposal with its basis until confirmed; one existing row answers for one workbook row.
6. **The screen has no Apply.** It shows the summary, the comparison and the queue, and can keep a staged copy in its own IndexedDB database on this device. Applying is a later step that needs approval, a confirmed backup (`scripts/money-backup.sh`) and a rollback.

## Not in this change (still owed)

The daily payment calendar with running balances and empty days, payment-move recommendations, the apply step, financial memory, the Ask conversation, voice in Money and the morning briefing. The last four need a model road; none is activated and no paid service is enabled.

## What was measured

Measured on this branch before the record was written; no real balance, payee or workbook row is quoted (this repository is public).

| what | measured |
| --- | --- |
| New tests, synthetic fixtures only | 37 pass (32 staging, 5 render) |
| Existing Money suites | 43 files, 526 tests pass |
| Wider related run (books, money, intake, bulk-statement, setup, safe-to-spend, financial, cash-forecast) | 69 files, 914 tests pass |
| Lint, `--max-warnings 0` | clean |
| Production build | succeeds |
| Staging invariants on the real workbook, run on the device only | 0 violations; the staged copy was not saved and no record left the device |
| Writes to the live database, tables, migrations or sync keys | 0 |
| Account-to-workbook mapping | proposed, unconfirmed; one low-confidence inference is labelled as such |

## Impact

Money > Settings gains one section. No existing record, calculation, route or permission changes. The live database is never written. A staged copy never leaves the device.

## Verification

`money-workbook-staging.test.js` (32) and `money-workbook-staging-render.test.jsx` (5); the 41 existing Money files stay green (43 files, 526 tests together). Fixtures are synthetic: this repository is public.
