# DR-2520: A finished project has its day, and the start pages fill the wall

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (one new date on the church's public board; page widths)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0448-a-finished-project-has-its-day.sql`, `app/src/components/ChurchProjects.jsx`, `app/src/lib/use-church-projects.js`, `app/src/lib/church-projects.js`, `app/src/components/PoePropertiesWelcome.jsx`, `app/src/components/MooreDoor.jsx`, `app/src/components/TlcWelcome.jsx`, `app/src/components/TlcPublicDoor.jsx`
**Sent in by:** Darrell, 2026-12-29, 3:30 PM CT, on the church board: "Yes... also make sure the first done project date is on there!!!!!" The yes is to the three start pages filling a big screen.
**Pairs with:** DR-2327, DR-2519, DR-1197, DR-2471

## Context

The Sanctuary LED video wall stood under Done with no date. The board (DR-2327, 0385) kept only a due date, so a finished project had nowhere to say when it was finished.

## What was measured

The wall was first lit on 2026-07-03 and played a full sermon that night (`docs/99-session-notes/2026-07-03-led-wall-commissioning.md`). At 1920 wide, the start pages of Poe Properties, Moore Divahs and TLC used 1216, 672 and 1152 pixels. They now run from side to side, and nothing slides sideways at 390, 1440 or 1920.

## Decision

1. A project keeps the day it was finished. Marking it done writes today. The office may set another day.
2. The sanctuary wall says July 3, 2026.
3. A done project whose due day is the day it was last changed was finished that day. No other day is guessed.
4. The three start pages take the whole width. On a wall-size screen TLC's words and corner pictures grow. This amends the fixed column of DR-1197 for that size only.

## Impact

Everybody who reads the board sees the date. `church_board()` keeps everything 0385 and 0416 gave it. Who may change the board does not change. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the board, by area, the project form | all three | closed |
| Every person: office, member, visitor | the smoke reads it as each | closed |
| Not in the app yet: the day the 77th National Assembly was finished | only its due day is on record | open: the office types it; re-review: 2027-01-05 |
| What was already there: due dates and stages | untouched | closed |
| What could be lost: a date somebody typed | only a changed date is sent | closed |
| Every road in: the Done button, the stage list, the form | the table writes the day | closed |
| When it fails: a phone still on the older app | it saves as before, and the day is still written | closed |
| Who watches it: every release | the smoke and the test run on every change | closed |
| Signed in as them: the office | in the smoke | closed |

## Verification

`0385-one-church-board-smoke.sql`, `a-finished-project-has-its-day.test.jsx`, and the pages opened and measured at three sizes.
