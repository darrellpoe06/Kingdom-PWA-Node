# DR-1707: L351 — Even as Thy Soul Prospereth: Yahweh's Wealth Plan for the Family

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, 2026-06-02: the link `https://youtu.be/Cm_FQXuT76Y` (Pastor Lee Jenkins on Earn Your Leisure, published 2026-05-14), with his mission line set above it. Built 2026-11-30 because the research-to-lesson ledger (DR-1708) found the research done and no lesson anywhere.
**Pairs with:** DR-1708 (the ledger that closes on this lesson), DR-1202 / DR-1635 (research is always done, and a link is all it takes), DR-0168 (harvest to lesson), DR-0076, DR-0098, DR-0100, DR-0210, DR-0331, DR-1468 / DR-1477

## Context

The research was complete on 2026-06-02: `docs/99-session-notes/2026-06-02-research-review-youtube-Cm_FQXuT76Y.md` verified the guest, his published frameworks, the Scripture under the mission (ESV in the review), the Black Church economic history, and the bright line between stewardship and the prosperity message. It named four surfaces to change. None of them was a lesson, and in 181 days nothing in `app/src` cited the review. That is the gap Darrell asked about on 2026-11-30.

His word above the link, rendered for meaning (DR-0331): the Black Church is meant to transform the world and to prosper as its soul prospers, and PoeTech is to teach the household to be good with money.

## Decision

`ll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the`, ORDER 351, ADDED 2026-11-30, eight movements, Word first, built only from the review's verified content:

1. **The soul comes first** (3 John 1:2; Joshua 1:8; Matthew 6:33). Pastor Jenkins' building from the inside out is the same order.
2. **Yahweh owns it and gives the power** (Psalms 24:1; Haggai 2:8; Deuteronomy 8:18).
3. **Faithful in the least** (Luke 16:10-11; Matthew 25:21).
4. **What money is for**: his five purposes, each set on a verse (Proverbs 3:9; 1 Timothy 5:8; Ephesians 4:28; Acts 20:35; 1 Timothy 6:17).
5. **Debt is a master** (Proverbs 22:7; Romans 13:8; Proverbs 21:5).
6. **The bright line**: stewardship, not the prosperity message and not poverty as holiness, both of which Pastor Jenkins rejects (1 Timothy 6:10; Luke 12:15; 2 Corinthians 9:8).
7. **An inheritance restored** (Proverbs 13:22; Acts 4:34): the Free African Society, Philadelphia, 1787, Richard Allen and Absalom Jones, and the AME Church that grew from it. Stated plainly as established history (DR-0100), without the figures the review flagged for checking. The teaching is free, never sold back (the review's 6d).
8. **The household at the table** (Proverbs 27:23; Luke 14:28; Proverbs 6:6-8; Proverbs 21:20; Philippians 4:11-12): the monthly sitting, saving for the lean season, contentment.

The review's open tithing question is not taken up: no position is taught beyond Proverbs 3:9. All five places close with TALK ABOUT IT TOGETHER, THIS WEEK and a prayer. Two invented parables: four jars on a kitchen shelf (light), and a susu circle in Kumasi that carries one seller's debt (solemn). Ten questions.

## What was measured

| what | measured |
| --- | --- |
| the source | the 2026-06-02 research review, read in full; no transcript of the episode exists in the house |
| verses | 119 quoted spans, every one filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult lesson 1,697 words with its quotations (DR-1353 band 1,500 to 3,500), 1,195 of prose |
| band shares | child 0.57, youth 0.62, teen 0.64, senior 0.63 (first build: child 0.42, youth 0.49, teen 0.50, senior 0.54; then CI's reader-length gate found the adult lesson at 1,365 words, under its floor, so an eighth movement and a matching section in each band were taught) |
| reading ladder | child 1.1, youth 3.0, teen 4.5, senior 6.2 |
| band overlap | worst pair 0.03 (ceiling 0.5) |
| UNCHECKED | the episode unwatched; Jenkins' frameworks and the history taken from the review, not re-read (`re-review: 2026-12-14`) |

## Impact

The Lee Jenkins research of 2026-06-02 is taught at last, Word first, in five bands, and its row in the research-to-lesson ledger (DR-1708) closes as a lesson. Readers meet the speaker's context and the Word, not our research pipeline.

## Verification

`living-lessons-ll351-even-as-thy-soul-prospereth-yahwehs-wealth-plan-for-the.test.js` (9 cases): the shared gate with six spine spans (3 John 1:2, Matthew 6:33, Deuteronomy 8:18, Luke 16:10, Proverbs 22:7, Proverbs 13:22) in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; the three talk-together directions in every place; band shares, ladder and overlap; two parables and ten questions; UNCHECKED dated. The id resolves in the live Learn catalog, which is what closes the Lee Jenkins row of the research-to-lesson ledger (DR-1708).

`re-review: 2026-12-14`
