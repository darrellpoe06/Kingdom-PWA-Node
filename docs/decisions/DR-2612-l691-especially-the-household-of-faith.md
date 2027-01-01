# DR-2612: L691 — Especially Unto Them Who Are of the Household of Faith: The Coats Dorcas Made and a Store With No Prices

**Date:** 2026-12-31
**Status:** Accepted
**Tier:** A (one new lesson, its gate test, a shelf entry and a sources record; content only)
- **Type:** lesson
**Area:** `app/src/lib/living-lessons/ll691-especially-unto-them-who-are-of-the-household-of-faith-the.js`, its gate test, `learn-discover-reviewed.js` (bible shelf), `living-lessons-sources.json`
**Asked for by:** Darrell, in the build channel, 2026-12-31 3:33 PM Central, one minute after the clothing store (DR-2610).
**Reserved:** `refs/heads/reserve/ll-691` and `refs/heads/reserve/dr-2612` on origin.
**Pairs with:** DR-2610, DR-2608, DR-0610, DR-2084, DR-2382, DR-0331; siblings L548, L402, L503

## Context

He asked for a store where people in the church shop from what others in the church brought, and gave its order: give to each other first, and then to the community. Then he asked for a lesson on that.

## Decision

1. **Its own angle (DR-0610):** the order of giving, with both halves held: the household of faith first, and all men (Galatians 6:10). L548 (freely give), L402 (visiting the sick) and L503 (the corner store) are named once and not taught again. A search on the day found no earlier lesson file teaching Acts 2:44-45, Luke 3:11 or 2 Corinthians 8:14.
2. **The Word first (DR-1913):** `verse_retrieval.py` ran on his words and returned, among others, Galatians 6:10, Hebrews 13:16, Proverbs 3:27, 1 Thessalonians 5:15, Acts 2:47, Matthew 25:40 and 3 John 1:5, all taught here. From the Word’s own usage: John 13:34-35; Matthew 5:46-47; Acts 4:32-37; Luke 3:11; Acts 9:36-42; James 2:2-4, 2:15-16; 1 John 3:17-18; 2 Corinthians 8:9, 8:14; Acts 6:1-3; Genesis 3:21; John 19:23.
3. **Read in place:** the sharing in Jerusalem was voluntary (Acts 5:4), Malachi 1:8 is about the altar, and 1 Corinthians 11:22 is about the Lord’s supper. The lesson says each.
4. **Dignity:** nobody proves a need, nobody is pictured receiving, and the keeper of the store holds the record. That is how DR-2610 works. No real giver, receiver or leader is named; the parables say they are made up.

## What was measured

| what | measured |
| --- | --- |
| verses | 131 quotations filled verbatim from the KJV |
| band shares | child 0.52, youth 0.64, teen 0.75, senior 0.78 |
| reading ladder | child 1.2, youth 4.1, teen 6.3, senior 9.2, adult 5.1; no band repeats another (worst overlap 0.02) |

## Impact

A family learns whom to look after first, why that never means only, and how to give and to receive without shame.

## Verification

`living-lessons-ll691-especially-unto-them-who-are-of-the-household-of-faith-the.test.js` (the shared gate and 4 tests of its own) and `scripts/check-lesson.mjs`.
