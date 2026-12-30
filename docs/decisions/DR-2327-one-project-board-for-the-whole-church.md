# DR-2327 — One project board for the whole church

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-0078 (the store pattern), DR-2326 (gaps are found and fixed)

## Context

Darrell, his phone beside Christina's: "Why does my project tab have something different than Christina's? It should say the same, and it should have the same information. And all the church membership ... is going to be looking at this. So we want to make sure this actually syncs up and is right."

## What was measured

- The board was kept in each phone's own storage since 2026-07-13. The file said a shared copy was "the wired follow-up"; it was never built, had no date, and the screen said nothing.
- His phone: 7 projects, 2 done. Hers: the 6 starting projects from July, none done.
- Due days were read as midnight in London and shown here a day early.
- A project could be added, moved and removed, and never corrected.

## Impact

Two leaders planned from two boards, and the whole church would have read a third.

## Decision

1. **One record for the church** (`church_projects`). Every phone reads it, hears a change as it is made, and reads again when the app comes to the front.
2. **Every member reads the same board.** A visitor reads the projects without the people or the notes.
3. **The church office adds, moves, corrects and removes.** Nothing is shown as changed until the record has it.
4. **What a phone held comes in once,** when a steward opens the board. It replaces a starting project nobody has touched, and never somebody's change.
5. **The list in the code is never shown as the board.** With no signal, the last reading is shown with its time.
6. **A shared page keeps its data in the shared record.** A store on one phone behind a page others read is a gap, to be closed or dated when it is made.

## Verification

`0385-one-church-board-smoke.sql` as two stewards, a member, another owner and a stranger; `one-church-board.test.jsx`, two phones on one record. The Academy cohort board is still kept on one phone, and says so in its own file: re-review 2026-12-31.
