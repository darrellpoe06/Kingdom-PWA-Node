# DR-1736: a link hands over where it goes

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** B — every link out of the Learning Zone discovery page
**Type:** orchestration
**Area:** `app/src/lib/learn-destination.js` (new), `app/src/lib/learn-discover-nav.js`, `app/src/components/learn-studio/LearnStudio.jsx`
**Pairs with:** DR-1699 (the discovery page), DR-1664 (the studio), DR-0642 (lib/learn-open.js, the pattern), DR-0076 §3, DR-0061
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, Learning Zone open in the Family Operating Systems door:
"Clicking on one of these takes you to nowhere specific?!!!!!!!!!!!! Fix it!!!!!",
then "All links should go to it's preidentified space!!!!!!".

## What was measured

`learn-discover-nav.js` did not navigate. It opened the Learn tab, then **polled
the DOM** for Learn Studio's own card, `[data-testid="ls-course-<key>"]`, 60
tries at 100ms, and synthetically **clicked** it. If that element had not
appeared within six seconds the poll expired in silence — "nowhere specific".

**Its test could not catch it.** `learn-discover-nav.test.jsx` plants the card in
a fake document, so the hunt always passed under test and could only fail live
— the DR-0076 §3 shape.

Learn Studio already lands on a course with **no DOM read at all** — it honours
a `courseRequest` prop, wired only from the preview wrapper, never from here.

## Impact

A link goes where it says: the landing no longer waits on a selector appearing
inside a timeout, so the road out of the Learning Zone stops failing silently.

## Decision

1. **The destination is handed over, not hunted.** `lib/learn-destination.js`,
   patterned on `lib/learn-open.js`, which already does this correctly for
   lessons: `requestLearnDestination({ courseKey | shelf })`.
2. **A dead link says so.** A request naming no place returns **false** and
   posts nothing, so the caller sees it instead of a reader arriving nowhere.
3. **Consumed once, stale after 15s**, so a tap two screens ago cannot hijack a
   later visit (the DR-1499 lesson).
4. **The DOM hunt stays only as a fail-safe**, not what the landing depends on.
5. **Not yet done, named rather than implied:** `onOpenArea` (Browse / Record /
   Downloads) still clicks a polled chip -- those chips belong to the
   dashboard's caller and have no prop to receive a destination. Same class,
   same fix. `re-review: 2026-12-08`.

## Verification

- **Proven to catch on the old road's blind spot:** the link must land with
  `doc: null` — nothing to query, nothing to click. Removing the hand-over
  fails **2 of 7** cases; restoring it passes all 7.
- **242 cases green** across the 20 files touching the nav and Studio; lint clean.
- **The number was RESERVED, not picked.** `claim-decision-number.mjs --reserve`
  took DR-1736 as a ref on origin, after reporting this tree cannot see 16
  landed records and five numbers are held elsewhere. Hand-picking is what
  collided five records earlier tonight.
