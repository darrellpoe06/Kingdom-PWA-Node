# DR-2405 — A lesson tapped stays in the app it was tapped in

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (07:53 CT, from the Love Corner on his phone)
- **Extends:** DR-1428, DR-1430 (each lesson has a home app; both apps hold every lesson)

## Context

He tapped Historical Truth inside the Love Corner and PoeTech opened. "It should never switch to the other one... some will not have PoeTech."

## What was measured

- One address was used for two things: a link to send, and a tap.
- That address is the lesson's home app (DR-1428), so a course at home in PoeTech left the church app when tapped.
- Ten screens used the sending address for a tap.

## Impact

Everyone who learns in the Love Corner, above all those who do not have PoeTech.

## Decision

1. `lib/lesson-here.js` gives the address for a tap: the app the person is in. `lessonUrl` stays the address to send.
2. The ten screens use it: Institute cards, record and studio, the Love Corner menus, the church Institute, Learning shelves, the store, the kids' Grown-ups and Adventure pages, and the Eternal Algorithms study.
3. A link that names the other app ("See it in PoeTech") still goes there. It says so before it is pressed.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| A shared link still opens the lesson's home app | agent | closed: that is DR-1428, kept on purpose |

## Verification

`a-tapped-lesson-stays-in-its-app.test.jsx`, `a-lesson-link-opens-in-its-own-app.test.js`.
