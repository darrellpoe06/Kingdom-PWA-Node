# DR-2671: A project starts on one day and ends on another

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (one new date on the church's public board)
- **Type:** fix
**Area:** `infra/supabase/migrations-auto/0508-a-church-project-starts-and-ends.sql`, `app/src/components/ChurchProjects.jsx`, `app/src/lib/church-projects.js`, `app/src/lib/use-church-projects.js`
**Asked for by:** Darrell, 2027-01-02, 12:56 AM
**Pairs with:** DR-2327 (one church board), DR-2520 (the day it was finished), DR-2618 (one calendar)

## Context

"When asking for a project in the app, it actually only lets me give one date. It doesn't let me give you a date range, which is very interesting for a project. Usually it's a start here, end there sort of process. Look at the workflows and make sure that fits right."

## What was measured

Every place a project is made was read. The family and business Projects, the builds and Dev/Ops already keep a start and an end, and run across the calendar. The church's board had one date box, with no word beside it on the screen, and stood on the calendar on that one day.

## Decision

1. The church's form has two boxes that say what they are: Starts and Ends. One day, or none, is still enough.
2. The end cannot come before the start: the form says so in words, and the database holds the same rule.
3. The board and By area say "Feb 1 to Apr 15". The year is said when it is not this one.
4. On the church calendar a project runs from its start to its end, as the other projects do. Finished late, it runs to the day it was finished.
5. No start is guessed for the projects already there. The office puts them in with "edit".

## Impact

Everybody who reads the board sees both days. Overdue still goes by the end. Who may change the board does not change.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The form, the board, by area, the calendar; the family's and the builds already had it | done |
| Every person | The office writes; members and visitors read | done |
| Not in the app yet | Members cannot ask for a church project themselves; the office adds them | open: Darrell's word; re-review: 2027-01-09 |
| What was already there | End days, stages, notes, the day finished | kept |
| What could be lost | Nothing: a start is sent only when it was changed, so an older phone cannot clear one | done |
| Every road in | Add a project, edit | done |
| When it fails | What was typed stays, and it says why | done |
| Who watches it | The 0508 smoke, `a-project-starts-and-ends.test.jsx` | done |
| Signed in as them | The office adds one with both days | open: Darrell; re-review: 2027-01-04 |

## Verification

The smoke writes projects with both days, one, none and backwards, then reads the board and three months of the calendar as a member.
