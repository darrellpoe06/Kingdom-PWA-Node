# DR-2493: A door's own look never travels through the shared profile

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A (presentation only; no record is changed)
**Type:** fix
**Area:** `app/src/lib/theme-css.js`, `app/src/poe-financial-mvp-v28.jsx`
**Sent in by:** Darrell, 2026-12-28: the main PoeTech app took TLC's colors; keep TLC's theme scoped to TLC and keep selected themes within each app.
**Reserved:** `refs/heads/reserve/dr-2493` on origin.
**Pairs with:** DR-2297, DR-2322, DR-2475

## Context

Each door (TLC, church, Properties) keeps its own look under its own key on the device. The profile snapshot, which syncs between devices, also carried one `theme` value: whatever look the running door had, written on every save and applied on every restore.

## What was measured

The code path, not the phone: a door running in its own look wrote that look into the snapshot, and the main app, on its next restore, applied it as its own (`poe-financial-mvp-v28.jsx` snapshot push and the two restore sites). That path reproduces the report; the account's actual saved value on the phone was not observed.

## Decision

1. Inside a door, the snapshot carries the main app's saved look (or none), never the door's.
2. Only the main app applies the look a snapshot carries; a door keeps the look it was left in.
3. Explicit choices stay where they were made: the main app's choice syncs as before; each door keeps its own on the device.
4. Nothing is reset. A look the main app already saved stays until the person picks another.

## Impact

Changing TLC's look can no longer reach FOS Money or the main app through sync. No record, storage key, or financial data changes.

## Verification

`theme-stays-in-its-door.test.js`: the main app carries and applies its own; a door writes the main app's saved look and never its own, and does not apply a snapshot look; with no shared choice a door carries nothing; the shell routes all four snapshot sites through the guards (fails if one is removed). The 56 theme, TLC, snapshot, church and Properties test files (667 tests) pass.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| TLC look into the shared snapshot | written on every save | closed: carries the main app's look instead |
| A door applying the main app's look | overwrote its own | closed: skipped inside a door |
| A look already contaminated on an account | stays | open: not distinguishable from a deliberate choice, so left alone; pick a look once in the main app. `re-review: 2027-01-31` |
| Other devices that already pulled the old snapshot | keep the look they pulled | open: same one-time pick on each. `re-review: 2027-01-31` |
| Every surface: all four places the snapshot carries a look | the test fails if one is removed | closed |
| Every person: one with several devices | each device keeps what it pulled until a look is picked | open: as below. `re-review: 2026-12-31` |
| Not in the app yet: a new account | carries no look, so nothing is applied | closed |
| What was already there: each door's own look and the main app's choice | kept, nothing is reset | closed |
| What could be lost: a look the person chose | nothing is erased | closed |
| Every road in: Moore Divahs, which this record does not name | not looked at in this record | open: check it. `re-review: 2026-12-31` |
| When it fails: the wrong look shows | picking a look once in the main app sets it | closed |
| Who watches it | the test, on every release | closed |
