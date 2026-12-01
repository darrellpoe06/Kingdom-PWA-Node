# DR-1711: one person, one record

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — the Record area every learner reads, on their own numbers
**Type:** orchestration
**Area:** `app/src/lib/learner-records.js`, `app/src/components/LearnersPanel.jsx`
**Pairs with:** DR-1261 (the record strip), DR-0754 (the real class record), DR-0622 (continuity on live numbers), DR-0239 §3 (surface says truth), DR-0076 §4, DR-0061 (P15: a painted number)
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, with the Record area open on his own account:
"Records?!!!!!!! Fix it...." Two screenshots of ONE screen showed his record
twice, disagreeing with itself:

## What was measured

| fact | YOUR RECORD (strip) | THE RECORD OF (panel) |
| --- | --- | --- |
| lessons read | 204 of 1040 | 222 |
| exams taken / passed | 115 / 115 | 134 / 134 |
| versions read | 5 of 5 | 3 of 5 |

**Two filters for one fact.** `record-headline.js:56` keeps only rows the catalog
still carries, and says so at its line 19-20: *"a lesson the catalog does not
carry is not counted."* `learner-records.js:254` counted **every** row.

So the panel counts lessons the catalog has dropped while the denominator beside
it (1040) does not. **Not measured:** RLS denies me his rows (0 visible — DR-0060
working), so the 18-lesson and 19-exam gaps are deduced from the screenshots plus
the two code paths, not counted in the database. The strip also unions device
places, which can only raise it, so at least 18 rows sit outside the catalog.

## Impact

One person, one record: the same lessons counted the same way wherever they are
shown, so a figure printed "of 1040" is honest about its denominator. A reader
stops being asked which of two numbers about themselves to believe.

## Decision

1. **The catalog decides what counts.** `summarize()` takes its ids and honours
   the rule the strip documents; the panel passes the `courseLessonIds` it
   already had, so no new plumbing.
2. **Set-aside reads are NAMED, never erased.** `offCatalogRead` /
   `offCatalogExams` carry them and the figure says so — the reader did read
   those lessons.
3. **Without a catalog every row still counts**, so a caller lacking it loses nothing.
4. **The versions line is NOT changed here:** the strip unions device places, the
   panel reads rows, so "5 of 5" vs "3 of 5" is a second, different divergence —
   named, not guessed. `re-review: 2026-12-08`.

## Verification

- **5 cases green**, including a **proven-to-catch** reproducing the shipped bug:
  with no catalog the panel reads 5 and the strip 3 over the same rows.
- **The two now agree by construction:** a case compares
  `aggregateLearnerRecords` against `recordHeadline` over identical rows.
- **Not verified:** that his live total becomes 204 — his rows are denied me, so the fix is proven on constructed rows only.
