# DR-1894: History in a lesson: the earliest record taught plainly, the contentions named, the close on the heart of Yahweh

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (a writing rule and two prompt lines in the lesson scaffold; no schema, no shipped surface changed)
**Type:** rule
**Area:** lessons that carry history (`scripts/new-lesson.mjs`, the scaffold every new Living Lesson starts from)
**Declared by:** Darrell, 2026-12-15, by chat, correcting how L377 was reported and written.
**Reserved:** `refs/heads/reserve/dr-1894` on origin, before a word was written.
**Pairs with:** DR-0076, DR-0098, DR-0100, DR-1689, DR-1817 (L377, the lesson the correction was made on)

## Context

L377 was researched first, and its first report listed points the research could not establish (whether 1691 was the first statutory use of the word white, the origin of the name Mauri, and others) and left several contested points out of the lesson. Darrell's corrections, rendered for meaning: a thing need not be proven first to explain the conditions around it, and the earliest documented case is the best and closest we have, so say so; do not leave the points of contention out, because the conflict has to be understood and it usually does not undermine Scripture; men will keep discussing, and our part is the heart of Yahweh and being family to one another, though we are enemies, even to ourselves when we do not deny ourselves; and do not extend a lesson beyond need, while keeping both the numbers and the meaning. He then asked how this should be handled against the standing requirements.

## What was measured

| what | measured |
| --- | --- |
| L377 before the correction | 5 points parked as not established in the closing report; 6 contested points absent from the lesson; reader sentences in every band that argued about what could not be shown |
| L377 after | 0 parked; 6 contested points named in every band under Proverbs 18:17; those sentences replaced; adult text 2,430 words against 2,144 (13 percent longer for three added teachings, trimmed from 21) |
| the standing rules | none is relaxed: every source claim is still read, every verse still filled from the corpus, and the reader still meets no research errand |

## Decision

A lesson that carries history is written this way, and the scaffold now asks for it:

1. **The earliest record is taught as the earliest record.** Where the record gives an earliest documented case, the lesson says "the earliest on record" plainly (DR-0100). It is not parked as unestablished and not argued. Nothing is invented to fill a gap (DR-0076).
2. **The contested points are named, once.** One short section lists each, with what is said and what the record gives, under the Word, and ends by saying that none of them moves the Word. That is naming a debate to teach past it (DR-0098), never three views and you decide.
3. **A doubt is flagged only where it changes the teaching**, and narrowly.
4. **The research errand stays out of the reader's text** (DR-1689): what was read, and what would not open, lives in the lesson's sourcing note and its record.
5. **The close is the heart of Yahweh** and how His people live as family.
6. **No longer than the teaching needs**, with the numbers and the meaning both kept.

## Impact

The next history lesson starts with these in its scaffold, so Darrell does not have to give the correction again. Reports to him lead with what the record gives.

## Verification

`history-in-a-lesson-scaffold.test.js`: the scaffold's adult prompt names the earliest record, the contested points and the close and cites this record; removing the line fails the test (proven to catch on a planted copy). L377 is the worked example, on PR #3134. `re-review: 2027-01-15`, when the next two history lessons have used the scaffold.
