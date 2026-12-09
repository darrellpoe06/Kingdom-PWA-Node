# DR-1844: L388 — If It First Begin at Us: Two Prayers in the Temple and the Reproach That Comes From Within

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a YouTube link sent through the Research page lesson door; the NAS fetched its machine captions. Row `0a154fb3-d837-4421-b888-7449188a912c`.
**Reserved:** `refs/heads/reserve/dr-1844` and `refs/heads/reserve/ll-388` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1689

## Context

The material is a commentary video from the channel Scripture Over Everything. It plays a sermon clip in which a preacher the channel names as Pastor Philip Anthony Mitchell warns that demonic forces are trying to take over Texas, where nobody would expect it, and that taking Texas would embarrass the church; a voice the host names as Marcus Rogers praises it. The host and a second, unnamed commentator answer that the church in that state was shamed long ago from within, and read Luke 18:9-14 over it. The video also mocks the preacher and makes charges against several named people. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` finds no record naming the row; no lesson in `app/src/lib`, no record in `docs/decisions`, and no `claude/lesson-*` branch or `reserve/ll-*` title carries this story. Nearest neighbor: DR-1464 (what righteousness is) also reads Luke 18; this lesson is new in setting judgment's order (1 Peter 4:17) against a map of godly and ungodly places. Placed in Living Lessons (INTAKE-AND-FIT): devotional.

## Decision

`ll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the`, ORDER 388, ADDED 2026-12-09, Word first in every place:

1. **The order** (1 Peter 4:17; Ezekiel 9:6), **the two prayers** (Luke 18:9-14), **no ranking of sinners** (Luke 13:2-3).
2. **What people believe, and why**, credited as the video credits it, reported in our words, never quoted.
3. **The Word, higher**: no place holy by its name (Jeremiah 7:4; John 4:21, 4:23; Romans 2:11); the shame comes from within, and sin is not weighed by party (Romans 2:21, 2:24; 2 Samuel 12:14; 1 Corinthians 5:12-13; James 2:10); the church is not kept by a state (Matthew 16:18; Acts 8:4; John 18:36); the warfare and its weapons (Ephesians 6:11-13, 6:18; James 4:7-8; 1 Timothy 6:12; 2 Corinthians 10:4); the critic weighed too (2 Timothy 2:24-25; James 3:10; Galatians 6:1; 1 Timothy 5:19; Proverbs 18:17); citizens of heaven in a real city (Jeremiah 29:7; 1 Timothy 2:1-2; Psalms 146:3; Revelation 18:4).
4. **Documented damage stated plainly** (DR-0100): abuse of children by church leaders and its hiding are on the record in courts and church reports. **The charges against named people are not repeated** (1 Timothy 5:19); the test pins their absence.
5. **The Lamb** (John 1:29; Hebrews 1:8; Colossians 1:17).

Two invented parables: jam on a sister's own chin (light); a Korean elder who stood up first (solemn). Ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 170 spans filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.54, youth 0.63, teen 0.62, senior 0.73 (adult 1,296 prose words) |
| reading ladder | child 1.1, youth 4.7, teen 6.2, senior 10.4 |
| band overlap | worst pair 0.04 (ceiling 0.5) |
| read this session | YouTube's public oEmbed record: the video's title and the channel name |
| what checking changed | the captions cite the armor passage as Ephesians 7:11; Ephesians has six chapters, so the lesson teaches Ephesians 6:11-13 and says why |
| NOT VERIFIED | the video itself (machine captions only, no timestamps); speaker identities as the video gives them; the charges against named people, a trafficking rank, and the ministry figures in a television clip, none of them taught. `re-review: 2027-01-15` |

## Impact

The congregation's Living Lessons gain a lesson that teaches where judgment begins and weighs a preacher and his critic by the same Word, without staging a debate and without repeating charges no witness has proven. No other surface changes.

## Verification

`living-lessons-ll388-if-it-first-begin-at-us-two-prayers-in-the-temple-and-the.test.js` (17 cases): the shared gate with nine spine spans in the adult lesson and every band, every quotation verbatim, our voice names Yahweh, three talk-together directions per place, shares, ladder, overlap, two parables, ten questions, UNCHECKED dated. Particular to this lesson: 1 Peter 4:17 before the video in every place; the credit by name; no named charge, and the place says so; the documented harm stated plainly; 2 Timothy 2:24 and 1 Timothy 5:19 in the adult text; Ephesians 6:11-13 corrected; `processLanguage()` empty; no link. Suites in the commit body.
