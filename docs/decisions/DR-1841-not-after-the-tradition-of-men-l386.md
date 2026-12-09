# DR-1841: L386 — Not After the Tradition of Men: The Seven Noahide Laws and the One Mediator

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll386-not-after-the-tradition-of-men-the-seven-noahide-laws-and.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the app's Research page lesson door: row `7a79db92-f370-4a7a-830b-24e77caa4ace` (research item `58a55f6e-fd60-4516-9ec2-40dca80d7aa1`). The home builder stopped on it at its retry ceiling; built here in a sibling session.
**Reserved:** `refs/heads/reserve/dr-1841` and `refs/heads/reserve/ll-386` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0210, DR-0331, DR-1468 / DR-1477

## Context

The row carried a YouTube video on the seven Noahide laws, a summary, and an auto-caption transcript fetched on the NAS (a machine's hearing, no timestamps). The video asks whether a Christian is a Noahide, cites the Talmud and Maimonides, names Public Law 102-14 of 1991, and announces a Jerusalem congress for November 2026. It was treated as material to test against the Word, never the authority; trust but verify. One teaching, one lesson: `lesson-already-built.mjs`, a grep of `app/src/lib` and `docs/decisions`, and the fetched `claude/lesson-*` branches found no lesson on the Noahide laws. Placed in Living Lessons: a doctrinal posture taught from the Word (INTAKE-AND-FIT). Not a church recording.

## Decision

`ll386-not-after-the-tradition-of-men-the-seven-noahide-laws-and`, ORDER 386, ADDED 2026-12-09, Word first in every band:

1. **What Yahweh said to Noah** (Genesis 9:3, 9:4, 9:6, 9:13): food, blood, the life of man, the rainbow; no list of seven, no pledge, no court.
2. **The tradition of men tested** (Mark 7:7-8; Colossians 2:8), applied to every tradition, ours included.
3. **The apostles' own letter to the nations** (Acts 15:19, 15:28-29, 15:31; Galatians 2:16): obedience as fruit, never price.
4. **The one Mediator and the Son** (1 Timothy 2:5; Acts 4:12; John 14:6; Deuteronomy 6:4; John 10:30; Matthew 28:19; 1 John 2:23).
5. **Not afraid, not bitter** (Acts 5:29; Daniel 3:18; Revelation 20:4; Matthew 10:28; 2 Timothy 1:7; Romans 10:1; Romans 1:16; Acts 17:11; Galatians 5:1). We test a teaching; we love the people.

Left out on purpose: the video's reading of riots abroad and a leader's words as a plan (speculation, not taught); its sponsor segment; its claims about Islam; its naming of an end-times figure; the personalities in its debate (DR-0098). The transcript's Revelation 24 is the caption's hearing; the verse is Revelation 20:4. Two invented parables; ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 101 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.54, youth 0.62, teen 0.63, senior 0.61 of a 1,068-word adult lesson (first build 0.45 to 0.56; taught sections added) |
| reading ladder | child 1.7, youth 3.8, teen 5.0, senior 8.6 |
| band overlap | worst pair 0.03 (ceiling 0.5) |
| DOCUMENTED | the Word; Public Law 102-14 (1991) as a commemorative resolution naming Education Day, U.S.A., with no court or penalty, a matter of public record not read back here |
| REPORTED | the Talmud (Sanhedrin 56a-b) and Mishneh Torah (Laws of Kings 8-9) passages as the video reads them; the Noahide pledge wording; Maimonides on Christian worship |
| UNVERIFIED | the November 2026 Jerusalem congress and what it did; the video itself beyond its captions. www.sefaria.org, www.congress.gov, www.govinfo.gov refused (proxy 403). `re-review: 2027-01-15` |

## Impact

The congregation gains a plain, unafraid answer to a question now circulating online: a code of men, however many of its rules match the Word, cannot define a believer's standing, because there is one Mediator; and testing a teaching never licenses contempt for the Jewish people (Romans 10:1).

## Verification

`living-lessons-ll386-not-after-the-tradition-of-men-the-seven-noahide-laws-and.test.js` (9 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Suites in the commit body.
