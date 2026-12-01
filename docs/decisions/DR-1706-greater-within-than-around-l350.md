# DR-1706: L350 — Greater Within Than Around

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll350-greater-within-than-around-the-treasure-in-earthen-vessels.js`, its own file per DR-1468), its gate test
**Forwarded by:** Darrell, his church's Wednesday sermon outline (a Word attachment), with one word above it: Lesson. Gmail thread `1a22c93724c22018`.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-1468 / DR-1477, DR-0076, DR-0098, DR-0210, DR-0331

## Context

A visiting evangelist preached the sermon; the pastor sent the outline, and Darrell forwarded it. Its title, rendered with His name (DR-0210): what Yahweh has placed inside of you is greater than what is happening around you. It stands on 2 Corinthians 4:6-9 in four movements: light in your darkness (Genesis 1:3-4; Psalms 119:105), your value is not set by your vessel (Matthew 5:16), pressure does not eliminate purpose (Romans 8:28), knocked down but not knocked out (Proverbs 24:16; Ephesians 3:20). It closes on Paul's catalog of hardship, 2 Corinthians 11:16-28, cited in the ESV.

One teaching, one lesson: `lesson-already-built.mjs --thread 1a22c93724c22018` found nothing; no file, record or open `claude/lesson-*` branch teaches this sermon. Four lessons already touch its verses and are named, not re-taught: L342 teaches the light of 2 Corinthians 4:6 in full; the mitochondria capstone (body as temple) and the Holy Spirit conversation lesson (broken vessels, power in weakness) in `living-lessons-class.js`, and L331, use 4:7. This lesson's own angle is the sermon's: worth, pressure and rising, with Paul's record as the proof.

## What was measured

| what | measured |
| --- | --- |
| verses | 121 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 121 referenced quotations; 0 verse faults; 0 double-quoted spans without a reference |
| length | adult lesson 2,046 words, 1,231 of them our prose |
| band shares | child 0.52, youth 0.62, teen 0.62, senior 0.62 |
| reading ladder | child 0.7, youth 2.7, teen 3.9, senior 4.7 |
| band overlap | worst pair 0.01 (ceiling 0.5) |
| source, tiered | documented: the thread id, and the outline's verse list and headings as forwarded. Reported: who preached and who sent it, as the forward states. Unverified: the sermon as preached (not heard), and the ESV wording of 2 Corinthians 11 (not fetched; the lesson quotes the KJV) |

## Impact

A learner walks the outline's four points in its order, each taught from its passage read verbatim in the KJV, and then reads Paul's own record (2 Corinthians 11:23-28; Acts 14:19-20; Acts 27:25) as the proof that the inside was greater than the outside. The outline's headings say God; in our voice they are rendered with Yahweh, never inside a quotation. The forwarded outline is trusted for what it is and verified for what it quotes: no verse was copied from it. The preacher is not named, and no recipient, contact or prize detail from the forward appears. Content only.

## Decision

`ll350-greater-within-than-around-the-treasure-in-earthen-vessels`, ORDER 350, ADDED 2026-11-30, titled Greater Within Than Around — The Treasure in Earthen Vessels — Knocked Down, Not Knocked Out. Word first: the four verses and 1 John 4:4 (the title in one line) with Colossians 1:27 (what the treasure is); the light placed within (Genesis 1:3; Micah 7:8); worth set by the Potter (Jeremiah 32:14; Isaiah 64:8; Jeremiah 18:4; 2 Timothy 2:21; 1 Peter 1:7); pressure serving purpose (Romans 8:28 read whole; Romans 5:3-4; Philippians 1:6; 2 Corinthians 4:16); falling and rising (Psalms 37:23-24; Hebrews 13:5); and the proof. Placement: devotional, so Living Lessons (INTAKE-AND-FIT). Two parables with invented people (a light one on a yard-sale jar, a solemn one on a seed jar carried over a mountain road); a ten-question quiz.

## Verification

`living-lessons-ll350-greater-within-than-around-the-treasure-in-earthen-vessels.test.js`: the shared gate (DR-1477) with 7 spine spans (4:6, 4:7, 4:8, 4:9, 1 John 4:4, Proverbs 24:16, 2 Corinthians 11:25) in the adult lesson and every band. It caught a generic God in a quiz option and four short bands in the first draft. Also green before push: title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, and a-record-that-considered-a-thread. `export const UNCHECKED` names what was not read back. `re-review: 2026-12-14`.
