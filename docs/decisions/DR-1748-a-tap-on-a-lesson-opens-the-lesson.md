# DR-1748: a tap on a lesson opens the lesson — WITHDRAWN, and what refused it

**Date:** 2026-12-01
**Status:** Withdrawn — the change is reverted; the ask stands, dated
**Tier:** B — every door into a lesson
**Type:** orchestration
**Area:** `app/src/components/ChurchLearn.jsx`
**Pairs with:** DR-0717 (pick the level first), DR-0264 (the browse arrival), DR-0882 (Continue begins the reading), DR-0076 §1, DR-1733 (the same ask, in the new look)
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §19

## Context

Darrell, 2026-12-01, on a page holding a title, "Who is learning? Pick first,
then start" with **ADULT already chosen**, and a red "Start this lesson":
*"Unacceptable!!!!!!!!!! Why isn't it going directly to the lessons!???!!!!!!!!!!!
Fix it!!!!!!!!!"* The ask is right and is not in doubt.

## What was measured

The attempt flipped `setResumeOpenGuide` to `true` at five classic doors, so a
tap opened the guide and skipped the card. I verified it on two suites I had
written myself, claimed here that "the level row rides the open guide's own Open
stage, so nothing is lost", and shipped. **The claim was false, and CI found it,
not me.** On `e3f0165b83`, shards 1-3 failed six cases in three files:

- `the-level-is-picked-before-the-lesson-starts.test.jsx` — `lesson-level-first`
  **null**. `ChurchLearn.jsx` renders that row in ONE place, the card, so
  DR-0717's row — asked for 2026-10-01, *"In the reader.... at the beginning
  before the lesson starts"* — was gone.
- `lesson-downloads.test.jsx` — no `Start|Continue this ` button to press, and
  `read-is-credited-on-evidence.test.jsx` — no "Continue this lesson", which is
  how a reader reaches the exam at all. Three directed affordances, not one
  button; reproduced locally first, and green after the revert: 31 of 31.

## Impact

Nothing ships. The lesson space is as main has it: a tap opens the card, the
level row and Start/Continue stay, the exam stays reachable. What changes is this
record — it carries what refused the change, so the next attempt starts from
those three tests.

## Decision

1. **Withdraw it whole** — the five flips revert and the test I added with them
   goes, as the verse repair was earlier the same night: a change whose stated
   property is disproven does not ship (DR-0076 §1).
2. **The two remaining `true`s stay** — the deep link and `resumeNow` are genuine
   resume arrivals, which DR-0262/DR-0264 decided land in the lesson.
3. **The ask is not dropped.** Direct entry must arrive WITH the level row and a
   way to the exam, not by deleting the card. `re-review: 2026-12-04` — build it
   against those three tests, and check first whether main's DR-1733
   (`LessonExperience.jsx`, the new look) already serves the screen he was on.

## Verification

- The six failures read from the CI job logs, then reproduced locally; 31 of 31
  green after the revert. `verify:gates` exit 0.
- Honest limit: I did not confirm which view his screenshot came from. If it was
  the new look, DR-1733 may already have answered him and this attempt was
  redundant as well as wrong — the re-review settles it by observing the app.
