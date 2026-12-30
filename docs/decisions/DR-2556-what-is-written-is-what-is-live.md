# DR-2556 — What is written is what is live

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-0622 (continuity on live numbers), DR-0625 (every intake reaches an outcome), DR-2326 (Ari looks for what waits), DR-2497 (the locked read)

## Context

"I really don't know if I trust you... So a gap analysis and testing and making sure that everything is right and solidifying it before we move forward." And: "make sure we look at the DRs thoroughly, consistently every time."

## What was measured

- The live database was held rule by rule beside one built only from the files: 4,155 rules the same, 7 different, 13 not there yet. Of the 7, one was a stale practice copy here; five are who may delete a money row or a project; one was wrong: the live invitation was a version behind, so nobody could invite an assistant by link.
- The walls check put old copies of two functions back on the backup database on every run, and one migration had failed there every hour since.
- 82 notes from people were open. Ari's list showed 11 requests and 16 notes. More than 40 approved notes stood on no list.
- A long locked answer came back empty, so nobody could have read them all.

## Decision

1. The live invitation is the newest again. The five deletion rules stay as they are live, an owner or an admin: `0108` (July) let every writer delete, and Darrell's later word is that only he, Christina or an admin deletes information for good (DR-2396). Nobody's access changes today.
2. `sovereign-read prints` and `scripts/database-as-written.mjs` answer "is it all there, and is it the newest?" on the live database.
3. A check that would leave an older copy behind it fails before it merges (`staleLegs`).
4. Approved notes have their own line until each is done.
5. The locked read carries an answer of any length, and `open` reads every note with no outcome.
6. Three watchers told the truth wrongly and are corrected: the voice road, the device list, the video counts.

## Impact

What is kept and what changes, by record: `waiting_lines` and `waiting_items` (DR-2339, DR-2548) keep every line and gain one; `invite_to_instance` is the text `0130` already gave it, unchanged (DR-0061: a page reads real state); `0108` ran under DR-0011's rule of new files and is replaced by one, not rewritten. Nothing a person could do before is taken away. An assistant can be invited again.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every rule, policy and trigger on the live database | done |
| Not in the app yet | Columns and saved data are not compared | open; re-review: 2027-01-06 |
| What could be lost | 59 live rules written nowhere, from an older lesson store | open: kept, named; re-review: 2027-01-13 |
| Every road in | By hand now; not on a clock | open; re-review: 2027-01-06 |
| When it fails | It names the rule that differs and changes nothing | done |
| Every person | Owner, admin, member, another house | done |
| What was already there | Every line, button and rule | kept |
| Who watches it | `0458-what-is-written-is-live-smoke.sql`, `the-database-is-as-written.test.js`, the matrix guard | done |
| Signed in as them | An assistant invited by link on the live app | open: Darrell; re-review: 2027-01-02 |

## Verification

The live comparison run on 2026-12-30, the smoke on a full database, and both guards shown to catch the break.
