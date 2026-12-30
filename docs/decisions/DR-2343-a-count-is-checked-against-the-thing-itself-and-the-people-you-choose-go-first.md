# DR-2343: A count is checked against the thing itself, and the people you choose go first

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell ("We should be able to clear this quickly", "use the feedback lanes from specific users for high priority lanes... the others are information for the main administrators", "We don't want to inflate numbers. We want to make sure that they're right.")
- **Extends:** DR-2326 and DR-2339 (what waits), DR-1814 (lessons from his links), DR-0076 (measure), DR-2342 (gap analysis)

## Context

Ari's list told Darrell 107 lessons had waited over three days, 54 notes and 13 requests besides. The Research page said 123 waited and promised a second writer, two an hour.

## What was measured

- 115 lesson notes were waiting. **92 of them were lessons already on main**, named in the lesson's own file. 23 were really waiting.
- The sessions that wrote them never marked the note, so the tower wrote them again: 616 failed builds and 462 drafts across those rows.
- The second writer was turned off on 2026-12-14. The page went on promising it for ten days.
- A link sent twice was counted as two lessons.

## Impact

The line is a fifth of what it said. The tower's time goes to lessons nobody has written. A count he reads is one he can act on.

## Decision

1. **A finished lesson leaves the line** whoever wrote it. The builder looks on every wake for waiting notes that a lesson on main names, and marks them with the day they were built (`mark_shipped`, 0390). The 92 are marked now, with no message to his phone. A build that finishes after its note was marked ships nothing.
2. **One teaching is counted once**, and the reasons add up to the number waiting.
3. **The page says the real pace:** how many came in and went out in seven days, and the day the line clears at that pace, or that it does not.
4. **Before a count is called waiting, it is looked for in what main holds.** The gap report names any request or note that a record already names.
5. **The people he chooses go first** (0391). Their request or fix is approved by the asking. A question still waits for an answer. The family's owners and admins are always on the list; they alone change it. Everyone else's notes are kept whole for the main administrators, with anything reported broken at the top, as information and not as an alarm.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Ari's list, the Research page, the gap report | counted a tag nobody set | closed for lessons |
| Requests and notes already built but never marked | counted as waiting | open: the report now names those a record names; marking them needs a person to look. `re-review: 2026-12-31` |
| Lessons for Sovereign A.I. and Project Management | the tower hands them back; the writer for them is off | open: looked 2026-12-29, no lesson landed since says a tower wrote it; `re-review: 2027-01-05`, one still waits on it |
| A broken thing reported by somebody not on the list | waited a week in one pile | closed: first on the administrators' list |
| The second writer | off since 2026-12-14, promised by the page | open: his to turn on; the page no longer promises it. `re-review: 2026-12-31` |

## Verification

Builder tests for marking, spacing, and a late build; both migrations twice and their smoke on a real PostgreSQL; the counts and the pace in `research-lessons.test.js`.
