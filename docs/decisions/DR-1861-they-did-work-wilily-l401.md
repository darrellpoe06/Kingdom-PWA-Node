# DR-1861: L401 — They Did Work Wilily: The Front Company and the Question Nobody Asked

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll401-they-did-work-wilily-the-front-company-and-the-question.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, four newsletters forwarded 2026-12-09 under the word Lessons. Sources, all this lesson's own: Gmail threads `1a25aede8e27563f` (primary), `1a25aee4f4ed7dc0`, `1a25af4578a19cba`, `1a25af105f513d64`.
**Reserved:** `refs/heads/reserve/dr-1861` and `refs/heads/reserve/ll-401` on origin, by `scripts/new-lesson.mjs`.
**Considered, not built:** `1a25aed881b833d1` (the code-breaking ban story, built by its own sibling lesson).
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-1849 (L393)

## Context

Four digests led with one story: Nvidia A.I. chips reaching China around US export controls, through front companies and a reported secret agreement with Beijing. One teaching, one lesson (DR-0610): no record named any of the four threads, and no lesson in `app/src/lib`, `docs/decisions` or the open `claude/lesson-*` branches taught this case. Neighbors: sov48 reads Joshua 9 as stale data accepted without asking the Source; L393 teaches hearing before judging and is named once for Proverbs 18:17; L367 (DR-1784) is a different story and is not met. Placed in Living Lessons, not Sovereign A.I.: the teaching is honest dealing, not a tool (INTAKE-AND-FIT).

## Decision

`ll401`, ORDER 401, ADDED 2026-12-09, Word first in every place:

1. **Gibeon's front** (Joshua 9:4-6, 9:14, 9:16, 9:22): a disguise built to be believed, the question not asked.
2. **A charge is not a verdict** (Deuteronomy 19:15; Proverbs 18:17; Exodus 23:1): charged and alleged, no private person named, no one called guilty.
3. **Covered things come to light** (Luke 12:2-3; Numbers 32:23; Proverbs 26:24-26).
4. **Render to all their dues** (Romans 13:1, 13:5, 13:7; Matthew 22:21; 2 Corinthians 8:21).
5. **The seller's question** (Proverbs 27:23, 14:15, 22:3); **fronts in our own size** (Luke 16:10; Ephesians 4:25); **confess and come to the light** (Proverbs 28:13; John 3:20-21).

Two invented parables (a hardware store, a Sahel salt town); ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 109 quoted spans filled by `fill-verses.mjs` from the KJV corpus; 0 verse faults |
| band shares | child 0.53, youth 0.62, teen 0.63, senior 0.66 (first draft child 0.45, youth 0.53, teen 0.54) |
| reading ladder / overlap | child 1.3, youth 3.3, teen 5.2, senior 11.5; worst pair 0.02 |
| DOCUMENTED | the Justice Department release (SDNY), read through search results: a superseding indictment unsealed 2026-12-08, three charged with conspiring to divert Nvidia-based servers to China, about 2.5 billion dollars, dummy servers staged for inspections |
| REPORTED | Megaspeed, its staff, Nvidia and its CEO not charged; a military-tied end customer; a 2020 agreement with Beijing (one outlet). Private-life reports not taught |

What the checking changed: the digests said smuggling as if settled; the primary source is an indictment, so the lesson says charged and alleged. `re-review: 2027-02-15`, for the indictment text and any ruling.

## Impact

Readers get a plain pattern for the next front they are asked to be: refuse to sign for what is not yours, ask the plain question before selling or signing, say charged until the witnesses speak, and bring covered things to the light.

## Verification

`living-lessons-ll401-they-did-work-wilily-the-front-company-and-the-question.test.js` (9 cases on the shared gate, eight spine spans), plus title-in-narrative, every-anchor-is-named, american-spelling and course-band-coverage. Suites in the commit body.
