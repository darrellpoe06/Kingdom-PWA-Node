# DR-1883: The money records copy is encrypted, restores only after a check, and says it is not a database backup

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B (real money records: a restore replaces money collections on this device after a typed confirmation; nothing is applied from a workbook; no table, migration or server write)
**Type:** feature
**Area:** `app/src/lib/money-records-export.js`, `app/src/lib/money-undo-store.js`, `app/src/lib/money-review-report.js`, `app/src/components/money/MoneyRecordsBackup.jsx` (mounted in `MoneySetup.jsx`), `app/src/components/money/MoneyWorkbookStaging.jsx`, their tests
**Sent in by:** Darrell, 2026-12-15: a "Download my financial records" button in Money > Settings with password encryption and a validated restore; say plainly what it includes and excludes; never call a device-only export a complete database backup; one concise summary of additions, updates, duplicates and conflicts for approval before anything is applied.
**Reserved:** `refs/heads/reserve/dr-1883` on origin.
**Pairs with:** DR-1868 (the workbook is staged before it is applied), DR-0076 (no claim without evidence), DR-1159 (the roads to a NAS value), DR-0103 (`hold` is the governor's hand)

## Context

The app has no export or backup of the money records. The only complete backup is the NAS database dump, `scripts/money-backup.sh`, which needs a terminal on the NAS. Darrell chose not to use a terminal. The app does hold a copy of the money collections on the device (`data`), so a copy of that is possible with no server access. It is not a database backup: rows that exist only in the NAS database or on another device are not in it.

## Decision

1. **A device copy, named as one.** `buildRecordsPayload` takes the money collections of `data` (a named list plus a narrow pattern) and records every key it left out. The manifest says `scope: device-only` and `notADatabaseBackup: true`, and the screen says so before the button.
2. **Password-encrypted with Web Crypto only.** PBKDF2-SHA-256 (600,000 rounds) derives an AES-256-GCM key; salt and nonce are fresh each time. The manifest and counts are inside the ciphertext, so a lost file shows nothing. The password is never stored, logged or sent, and there is no recovery. No dependency is added.
3. **Verified before it is offered.** The file is opened again with the same password and its counts compared with what was made. A file that does not reopen is refused, not downloaded.
4. **A restore is a check, then a confirmed replacement.** Step 1 decrypts, checks the checksum, the version and every count, and shows the file against the device, flagging a restore that would leave fewer rows. Step 2 needs a ticked confirmation. Only money keys are replaced; every other part of `data` is untouched. The records as they stood are kept on this device (`poe-money-undo`) so the restore can be undone.
5. **One summary for approval.** The staging screen now shows additions, duplicates, possible duplicates, not-yet-compared rows, debts, balance snapshots and unresolved items in one block, says it is not ready to apply, and lists what blocks it. The full review, with the workbook's descriptions, notes and source rows, downloads from the device as a private file.

## What was measured

Measured on this branch; no real balance, payee or workbook row is quoted (this repository is public).

| what | measured |
| --- | --- |
| New tests, synthetic data | records export 18, records card 6, review report 7, staging card +1 |
| Proven-to-catch | a changed ciphertext byte, a changed checksum, a wrong password, a manifest count that disagrees, a non-money key smuggled in, a loan with a different number all refused |
| Money and legibility suites together | 44 files, 502 tests pass |
| Lint, `--max-warnings 0` | clean |
| Network calls made by the export or restore | 0 |
| Writes to a table, migration or the sync snapshot | 0 |

## Impact

Money > Settings gains a card above the staging screen. A restore writes `data` through the shell's own `setData`, so the device snapshot and, if signed in, the normal sync carry it; the card says so. No existing record, calculation or route changes. The file is only as good as what the device holds; the NAS dump remains the complete backup.

## Verification

`money-records-export.test.js`, `money-records-backup-render.test.jsx`, `money-review-report.test.js` and the staging render test. The legibility guard passes with no new debt; the per-page health record gained the new page. Before an import is ever applied, a person still has to confirm a backup covers the records it would change.
