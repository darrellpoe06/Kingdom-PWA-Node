# DR-1852: L396 — The Ear Trieth Words: The Speaker Who Was Uninvited

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `c5fc2e13-4f64-4683-a285-2953b8cf7928`. The home builder stopped on it at its retry ceiling; this session built it.
**Reserved:** `refs/heads/reserve/dr-1852` and `refs/heads/reserve/ll-396` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1817 (L377)

## Context

The row held machine captions of a long commentary video, and a summary of it: a university named an alumnus pastor as its fall 2026 commencement speaker and withdrew the invitation within a day after graduating students raised concerns; critics and defenders answered online. The row asked for the Word first, then what people believe and why with credit, then the Word above it, then the issues answered from the Word. The captions were read, never heard. This is not a church recording. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` named no record for the row, and a search of `app/src/lib`, `docs/decisions` and every `claude/lesson-*` branch on origin found no lesson on this story. The nearest neighbor is L377 (DR-1817, One Blood, Every Nation), which teaches every nation before the throne; this lesson names it and does not repeat it. Placed in Living Lessons: a posture of the ear and the heart taught from the Word (INTAKE-AND-FIT).

## Decision

`ll396-the-ear-trieth-words-the-speaker-who-was-uninvited`, ORDER 396, ADDED 2026-12-09, Word first in every teaching place:

1. **The ear tries words** (Job 34:3; Job 12:11), by the Berean measure (Acts 17:11; 1 Thessalonians 5:21; 1 John 4:1).
2. **Hear before you answer** (Proverbs 18:13; James 1:19); a clip is the first in his own cause (Proverbs 18:17).
3. **The itching ear belongs to no one camp** (2 Timothy 4:3-4; Isaiah 30:10); the speaker owes truth in love (Ephesians 4:15; Colossians 4:6; Proverbs 15:1).
4. **The story as reported, then each side's beliefs credited**: the critics, the host, a believer who explained the every-nation church, a creator who warned of wolves. Only the withdrawal, the 2025 sermon remark and its apology are stated as reported fact.
5. **The Word above it**: fruit (Matthew 7:16); grief first (Romans 12:15); the officer's charge with the young man's wisdom (Romans 13:3-4; Matthew 10:16), with the 2021 murder conviction in the George Floyd case stated plainly (DR-0100); forgiveness of a confessed fault (Luke 17:3; Proverbs 19:11); every nation (Revelation 7:9; Galatians 3:28); no flesh the enemy (Ephesians 6:12; 1 Timothy 2:1-2).
6. **Issues, limits, openings**: a school's peace (Romans 12:18) and its limit (Matthew 10:34; John 6:68); disagreement as sharpening (Proverbs 27:17; 1 Peter 3:15); the fear of man on every side (Proverbs 29:25; Galatians 1:10).
7. **The Lamb** (John 1:29; Hebrews 1:8). Two invented parables (a half recipe; an elder at the gate of an Andean town); ten questions.

No judgment is passed on the pastor, the students or the university beyond what the Word says to every hearer and speaker. No color marking is used, so true red stays reserved (DR-0099).

## What was measured

| what | measured |
| --- | --- |
| verses | 129 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.51, youth 0.61, teen 0.61, senior 0.67 of a 1,325-word adult lesson (first build child 0.48, youth 0.59) |
| reading ladder | child 1.5, youth 4.1, teen 6.1, senior 7.8 |
| band overlap | worst pair 0.05 (ceiling 0.5) |
| REPORTED (news reports by web search) | the 1 December 2026 announcement, the joint withdrawal, the prayer in reply, two later speakers (WUNC, ABC11, Crosswalk, churchleaders.com; the university's own post was not opened, and the statement read aloud in the video agrees); the April 2025 sermon remark and its apology (Christianity Today, Atlanta Black Star) |
| DOCUMENTED | the 2021 murder conviction of the officer who killed George Floyd (court record) |
| UNVERIFIED, not taught as fact | every further charge by the critics and every claim about his heart by the defenders; the host's name (the row gives Nick Jones, the captions never say it); the video itself was not heard. `re-review: 2027-01-13` |

## Impact

The congregation gains a way to meet a fast public quarrel: taste every word by the Word, hear the whole before answering, weep with the grieving first, forgive a confessed fault, and find the itching ear in our own camp before naming it in anyone else's.

## Verification

`living-lessons-ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.test.js`: the shared gate (`helpers/living-lesson-gate.js`) with eight spine spans (Job 34:3, Proverbs 18:13, Acts 17:11, 2 Timothy 4:3, Ephesians 4:15, Romans 12:15, Luke 17:3, Revelation 7:9) in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. The pre-push suites are named in the commit body.
