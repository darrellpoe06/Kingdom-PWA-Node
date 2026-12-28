# DR-2486: No open gap sits past its day

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 10:24 AM CT: re-review our workflows for gaps; make sure the gap analysis is tight and perpetual; it was already said to be in our Ways, so if it was not done, say why and take care of it
- **Extends:** DR-2342 (every change ships its gap analysis), DR-0075, DR-0219
- **Word:** Ezekiel 22:30

## Context

He asked whether we do what our Ways say about gaps.

## What was measured

- The rule was in place from 2026-12-24, and every record since has a gap table.
- **The check saw that a table was there, not that it answered anything.** DR-2342 lists what to ask. Nobody was held to it. On the morning of 2026-12-28 he found four gaps himself: one person with two accounts, a team list missing the people who had not opened the app, a person with no box for a cell number, and managers able to clear things out.
- **Nothing brought anyone back.** 166 gaps are open. Eleven were due that day or before, and nothing said so.
- **The daily watcher counted 2,668 dates as overdue.** It reads every date in every record, and most are history. The eleven were in there, unseen.

## Impact

Every session, person or AI, that changes how something works. Darrell, who has been the one finding the gaps.

## Decision

1. **`scripts/open-gaps.mjs` is the one true list:** the rows of the gap tables that say open, the latest first.
2. **It is shown when a session starts**, before any work, and it leads the daily report. The number in that report's title is this count.
3. **A new decision record is refused while an open gap is more than three days late.** A repair is never held, and neither is the change that closes the gap. To move a day, the row says what was found when it was looked at.
4. **From DR-2495 on (the first number after this reached main), the table answers eight questions by name**, one row each, or the build refuses it: every surface; every person; not in the app yet; what was already there; what could be lost; every road in; when it fails; who watches it. The third is new. It is the one we missed.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: session start, daily report, the build | a rule in words | closed: all three read the one list |
| Every person: Darrell | the list is in the repository | open: show it in the app beside the workflow gaps; re-review: 2026-12-30 |
| Not in the app yet: another session or tool that does not read our settings | sees nothing at the start | closed: the build still refuses, and says which |
| What was already there: records before DR-2341 | no gap table | open: read by the older watcher only, DR-2342; re-review: 2027-01-31 |
| What could be lost: the older count | 2,668 dates | closed: still printed, below the true list |
| Every road in: a gap spoken, not written | depends on who hears it | closed: it is written in the record of the change that answers it |
| When it fails: a gap nobody can close yet | n/a | closed: its row says what was found and the next day; urgent repairs are never held |
| Who watches it | nobody | closed: the build, every change |
| Whether an answer is true | a reader | open: read ten tables against the code; re-review: 2027-01-04 |

## Verification

`open-gaps.test.js` and `decision-chain.test.js`: a late gap holds a new record, a repair passes, and a table that skips a question is refused by the question's name.
