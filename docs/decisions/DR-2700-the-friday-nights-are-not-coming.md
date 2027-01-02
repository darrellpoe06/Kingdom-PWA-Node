# DR-2700: The Friday nights still on the calendar are not coming, and come off

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (five events off the church calendar; each can be put back by hand)
- **Type:** fix
**Area:** `0513`, `app/src/lib/church-flyers-put-out.js`
**Asked for by:** Darrell, 2027-01-02, 11:47 to 11:49 AM Central
**Changes:** DR-2667, its measure that the Friday flyer “names five nights still coming”

## Context

“It’s not happening.” “The office staff may email each other things just so they can have an example of something. That doesn’t mean it’s about to occur.” “All those events happened in the past.”

## What was measured

Five Friday Family Fun Nights, January 22 to May 14, 2027, were put on the public calendar from one flyer. The days on it are Fridays in this school year, and the flyer was emailed on October 22, 2026. That showed which year the days fit. It did not show that anybody was going to hold them, and it was told to the public as if it did.

## Decision

1. The five come off. They are written down as taken off, and that flyer does not put one back.
2. What is past stays in the history.
3. **A flyer is not a schedule.** The list of flyers the church put out never puts anything on a day still to come. The rule for every other flyer is DR-2698: the office is asked first.

## Impact

Nobody comes to a dark church on a Friday night because of us.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The calendar in every app, signed in or not | done |
| Every person | Everybody | done |
| Every road in | Month, list, flyers, the word to everybody | done |
| What was already there | The past nights, the other flyers, tomorrow’s haircuts | kept |
| What could be lost | Nothing: the office can add a night by hand, and it stays | done |
| When it fails | The smoke stops the release if one is still on | done |
| Who watches it | The 0513 smoke, `one-live-calendar.test.jsx` | done |
| Not in the app yet | The question to the office before any flyer goes on a coming day (DR-2698) | open; re-review: 2027-01-03 |
| Signed in as them | The live calendar after it ships | open; re-review: 2027-01-02 |

## Verification

The smoke fails with the five on a practice copy and passes after. Reading the flyer again puts none back.
