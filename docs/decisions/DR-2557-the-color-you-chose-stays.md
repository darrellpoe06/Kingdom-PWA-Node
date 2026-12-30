# DR-2557 — The color you chose stays

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2493 (a door's look never travels), DR-2297 (a look per door)

## Context

"My last color or my default, whatever I had there before, did not show up. This is a new color that I did not select. It's supposed to be default to the last state."

## What was measured

His PoeTech was red, black and gold at 3:10 AM and the TLC office's navy at 9:17 AM. DR-2493 stopped new copies of a door's look going into the account profile, and reset nothing. An old copy was still there, and on sync the profile's look replaced the one chosen on the phone and was saved over it.

## Decision

1. A look chosen on a device is changed only by choosing another on that device. The profile's look is used only on a device where none was ever chosen.
2. Once per device: if the main app is in a TLC look and the church app holds a different look carried from it, that look comes back.
3. After that, a TLC look chosen by hand stays.

## Impact

No look, name or picker changed. A new phone still opens in the look of the profile.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Main app; each door already kept its own | done |
| Every person | Anyone in another look is not touched, by test | done |
| Not in the app yet | Nothing | done |
| What was already there | Every look, the picker, the look per door | kept |
| What could be lost | A person in a TLC look with no carried look keeps it and picks again | done |
| Every road in | Phone, desktop, new device | done |
| When it fails | Storage blocked: the default look, nothing written | done |
| Who watches it | `theme-stays-in-its-door.test.js` | done |
| Signed in as them | His fold | open: Darrell; re-review: 2026-12-31 |

## Verification

249 tests on looks and doors, with his case, a hand choice afterwards, and two people who must not be moved.
