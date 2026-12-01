# DR-1777: a deferral is not a pardon — end on the truth

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — published teaching on a live surface
**Type:** content
**Area:** `app/src/lib/prophetic-voices/darby-3.js`, `app/src/__tests__/prophetic-voices.test.js`
**Pairs with:** DR-0100 (speak established fact), DR-0098 (teach the Word, do not debate it), DR-0076 §1
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md` §21

## Context

Darrell read the Nurtured to Death senior band on the live site and caught it:
*"What did he ultimately do?!!? Why contradicting Darby's point when the
ultimately does undermine... so at least end on the truth!!!!!!!!"*

## What was measured

The lesson answered Darby's "Yahweh hated Ahab" with Ahab's humbling and
**stopped there** — "Even the weakest king could turn, and Yahweh saw it."

Two faults, both verified against `app/public/bible/kjv/1Kings.json`:

1. **Half a verse was quoted** — only the opening question of 1 Kings 21:29,
   dropping Yahweh's own terms: *"I will not bring the evil in his days: but in
   his son's days will I bring the evil upon his house."* The verse itself grants
   a DELAY, not a pardon.
2. **The end of the matter was missing.** Ahab did not stay bowed: *"I hate him;
   for he doth not prophesy good concerning me, but evil"* (22:8); he jailed that
   prophet on *"bread of affliction"* (22:27); went to the war he was warned
   against (22:34); and died — *"the dogs licked up his blood... according unto
   the word of the LORD which he spake"* (22:38).

Four passages carried it: nurtured-to-death (teen, senior) and effeminization
(two bands). Other lessons are clean (`living-lessons-class.js` reads it right).

## Impact

DR-0100 in the other direction: **under-claiming a truth is as much a failure of
truth as over-claiming one.** Stopping at the bow left a false impression AND
undercut a point Darby had right. The correction does not take the grace away;
it tells the whole of it, and ends on the truth.

## Decision

1. **All four passages carry the end of the matter**, with 21:29 quoted whole.
2. **The grace is kept, and so is the warning**: Yahweh honors the lowest bow a
   man makes, and He requires that the man stay bowed.
3. **A guard, so it cannot come back.** Wherever a voice lesson tells of Ahab
   humbling himself, a 1 Kings 22 citation must travel with it, and 21:29 must
   be quoted with its terms.

## Verification

- Every 1 Kings quotation checked against the KJV corpus: **15 of 15 verbatim**,
  0 drift; the file parses and exports unchanged. **94 tests** green across
  prophetic-voices, every-catalog-quotes-the-verse, course-band-coverage,
  every-course-lesson-is-a-lesson.
- Proven-to-catch: with the old ending restored, the new guard fails at
  `darby-3.js @25405` — "the humbling is told without the end of it".
