# Money workbook staging: backup and census runbook (2026-12-14, DR-1868)

Public repository: nothing in this note is a secret, and no financial figure from the family workbook belongs here or in any PR, issue or workflow log.

## Where each step runs

| Step | Where | What it touches |
|---|---|---|
| Backup (`scripts/money-backup.sh`) | On the NAS, over SSH (phone: ConnectBot; desktop: PowerShell `ssh -t`) | Reads the database, writes one new dump file on the NAS. No table changes. |
| Read-only census (`scripts/money-census.sh`) | Same SSH session | `BEGIN READ ONLY`; rounded amounts; output stays on the screen. |
| Staged import screen | In the app: Money > Settings, last card | Reads the .xlsx on the device, compares with the books on the device, writes nothing to the books. |

## Backup, from a phone (ConnectBot, already signed in to the NAS)

    curl -fsSL https://raw.githubusercontent.com/darrellpoe06/Kingdom-PWA-Node/money/workbook-staging/scripts/money-backup.sh -o /tmp/money-backup.sh
    bash /tmp/money-backup.sh

`sudo` asks for the NAS login password on that terminal; it is typed there, never into chat. The script reads the database password itself from `/volume1/docker/supabase/.env`.

## Backup, from a desktop (PowerShell 5.x, from any folder)

    cd C:\Users\dpoe\Kingdom-PWA-Node
    ssh -t dpoe@192.168.1.26 "curl -fsSL https://raw.githubusercontent.com/darrellpoe06/Kingdom-PWA-Node/money/workbook-staging/scripts/money-backup.sh -o /tmp/money-backup.sh && bash /tmp/money-backup.sh"

## Census (read only)

    curl -fsSL https://raw.githubusercontent.com/darrellpoe06/Kingdom-PWA-Node/ccr-055dea31-qi5vfm/scripts/money-census.sh -o /tmp/money-census.sh
    bash /tmp/money-census.sh

## What is safe to share

- The backup's RESULT SUMMARY block (path, size, sha256, archive entry count, row counts, column names): counts and names only.
- The census prints account names, institutions, last four digits, creditor and bill names, and amounts rounded to $100 / $10. Paste it only into a private chat, never into GitHub (issues, PRs, comments, workflow logs are public).
- The dump file itself is never shared and never leaves the NAS.

## Rollback

Staging writes nothing to the books, so there is nothing to undo; "Remove staged copy" deletes the device copy. The dump is the restore point for any later apply step; a restore rehearsal into a scratch database is run first and needs approval.
