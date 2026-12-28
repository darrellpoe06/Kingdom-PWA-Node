# DR-2483: The workbook batch also adds rentals the app lacks, and never edits a saved one

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B (adds provisional income records; add-only, undoable)
**Type:** feat
**Area:** `app/src/lib/money-workbook-plan.js`, `app/src/components/money/MoneyImportApply.jsx`
**Sent in by:** Darrell, 2026-12-28: use the consolidated workbook to populate bills, income schedules, debts and rental records in one batch approval; do not overwrite newer confirmed records with an older workbook.
**Reserved:** `refs/heads/reserve/dr-2483` on origin.
**Pairs with:** DR-1996, DR-2069, DR-1980

## Context

The one-batch approval added bank rows, pay dates, recurring bills and debts. The workbook's rent ledger was staged but never applied, so rentals stayed out of the plan.

## What was measured

Synthetic data only; this repository is public. Four ledger rows against one saved rental: two properties the app lacks, one vacant, one saved at a different rent.

## Decision

1. A ledger property with a rent charge and no saved rental of the same name or address is proposed as a rental: charge only, provisional, entity Poe Properties when that entity is unique. Tenant stays blank when the workbook says unknown; the Section 8 split and the workbook note travel as a note.
2. A saved rental is never edited. A different saved rent is held with both figures, because the workbook may be older.
3. Vacant or chargeless rows are held with the reason. A blocking review item naming a property keeps it out until answered.
4. Receipts are not imported: rent received is evidence, not income or a transaction.
5. Same approval, same batch tag, same undo as the rest of the batch.

## Impact

Added rentals count toward expected income through the existing rent rule (the rent due day stays a Settings value, with its stated assumption). Nothing existing changes.

## Verification

`money-workbook-plan.test.js`: adds only missing properties, holds a different saved rent and a vacant row, repeats add nothing, a saved rental is untouched, undo by batch restores the saved list.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Rentals in the one-batch approval | staged by the importer, never applied | closed: missing properties are proposed with the rest, undoable by batch |
| A saved rental against an older workbook | not compared | closed: a different saved rent is held with both figures and the saved one is kept |
| Rent due day and the tenant behind each charge | the workbook does not state them | open: due day stays a Money Settings value, tenants stay blank until confirmed in Real Estate. `re-review: 2027-01-31` |
| Section 8 split | provisional in the workbook | open: carried as a note, not as income, until confirmed. `re-review: 2027-01-31` |
