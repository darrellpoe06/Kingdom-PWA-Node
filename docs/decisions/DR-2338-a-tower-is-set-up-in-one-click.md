# DR-2338 — A church tower is set up in one click, and the house may sign in to it

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell ("How can we keep the tower on at all times and have control from anywhere", "should I create new admin accounts on all devices", and "Yes ... all leg work")
- **Extends:** DR-1903 (both towers stay up), DR-1931 (a refused key is not a dark machine), DR-0012 (a person may always take the machine)

## Context

The left church tower went dark and nobody was there to press a button. Darrell asked how to keep it on and control it from anywhere, and whether every device needs a new admin account.

## What was measured

- The LEFT tower went off overnight on 2026-12-21, and nobody was at the church.
- `stay-up.ps1` was written 2026-12-15 and never installed: it needs one permitted run at each tower.
- The home NAS is on another network and cannot wake a church machine. The RIGHT tower is beside the LEFT one and can.
- Both towers refuse the house's sign-in, and both are reached through people's accounts.

## Impact

A switched-off machine stayed off until somebody could drive there, and nothing on it could be mended from away.

## Decision

1. **One double-click** (`keep-this-tower-on.cmd`) at each tower does all of it.
2. **One new administrator on the two towers only** (`poetech-svc`). Its password is typed at the tower and never sent. People's accounts are left alone. No new administrator goes on phones, laptops, cameras or the NAS.
3. **The house signs in with a key of its own,** made on the NAS, never in GitHub, and accepted only from the NAS's address.
4. **The RIGHT tower wakes the LEFT one,** three tries a day at most. `leave-off.txt` stops it. Nothing wakes the RIGHT one: it feeds the wall.
5. **It can be undone:** `tower-access.ps1 -Remove` takes the key out and switches the account off.
6. A hand is needed for the BIOS (on after power returns, wake by network) and for RustDesk's own password.

## Verification

Both scripts run in PowerShell 7 with Windows stood in for: first run, run again, short and mismatched passwords, another person's key kept, removal, and the wake limit. Not yet run on a real tower. re-review: 2027-01-03.
