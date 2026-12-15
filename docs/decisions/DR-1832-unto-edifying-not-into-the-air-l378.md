# DR-1832: L378 — Unto Edifying, Not Into the Air: Tongues, the Amen, and the Sign

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll378-unto-edifying-not-into-the-air.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the Research page lesson door; the home builder stopped on it at its retry ceiling. Row `af39569d-e9d4-4252-b701-d9e046c876fb` (research item `dd4313fc-b444-4f20-9d68-288a8de0767c`).
**Reserved:** `refs/heads/reserve/dr-1832` and `refs/heads/reserve/ll-378` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1689

## Context

The row is a written summary of a video study of 1 Corinthians 14 by two hosts it does not name: gifts are for building up the body, the Spirit gives as He wills, biblical tongues were real languages (Isaiah 28 with Acts 2), tongues were a sign to unbelievers (read as first to Israel), Corinth was rebuked for selfish use, and a word no one understands is spoken into the air. The link sent opens the app's own church page, not the video. It names no bishop and is not a church recording. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` found no record for the row, and no open `claude/lesson-*` branch carries 1 Corinthians 14. ll81 (Tongues, Weighed Word-First) already teaches Acts 2, the order rules of 14:27-28 and 12:30, so this lesson builds only what is new: the edification measure (14:3-5, 14:12, 14:26), the trumpet and the Amen (14:8-9, 14:15-17), and the sign of Isaiah 28:11-12 as Paul quotes it (14:21-22). ll81 is named in the adult lesson and the three older bands. Placed in Living Lessons (INTAKE-AND-FIT: devotional).

## Decision

`ll378-unto-edifying-not-into-the-air`, ORDER 378, ADDED 2026-12-09, Word first in every place (1 Corinthians 12:7 and 12:11 before the study is named), then the hosts' six points with their credit, then the Word judging each:

1. **The measure is the other person** (14:3-5; 13:5; 10:24): documented in the text, the hosts' first and fifth points stand.
2. **A sound with no meaning** (14:8-9; 14:15-17; Nehemiah 8:8; Psalms 106:48; Matthew 6:7): the Amen belongs to those who understood.
3. **The sign** (14:20-22; Isaiah 28:11-12, 28:14; Deuteronomy 28:49; Acts 2:5, 2:11): Israel first in view, as the hosts say; Paul's own wording, "them that believe not", is kept.
4. **Where the summary reaches past the text**: it calls any self-edifying use misuse. The Word states 14:4 without scorn, rules 14:28 (silence toward the room, speech to himself and to Yahweh), and closes with 14:39-40. We teach what is written.
5. **Order as theology** (14:33), the issues answered (12:11; Nehemiah 8:8; 14:26; Ephesians 4:29; Romans 14:19), the Lamb and the Eternal Son (John 1:29; Hebrews 1:8; Colossians 1:17), Love senior (13:1).

Two invented parables: a boy's bugle that played every note (light, 14:8) and an interpreter at the back of a Ghanaian church (solemn, 14:16). Ten questions. No private person is named.

## What was measured

| what | measured |
| --- | --- |
| verses | 181 quoted spans, filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult 1,506 words; bands 798 / 969 / 1,111 / 1,392 |
| band shares | child 0.64, youth 0.73, teen 0.76, senior 0.94 |
| reading ladder | child 2.5, youth 3.6, teen 5.1, senior 8.4 |
| band overlap | worst pair 0.04 (ceiling 0.5) |
| caught while building | the lesson's own pin found the teen band naming Isaiah 28:11 without quoting it; the band now quotes it |
| caught while landing | two shared-code faults this lesson exposed, each proven to catch: the section-lead cache cleared itself mid-lesson, so ll140 read 10 chapters, not 13; and the shared `living-lessons` chunk built to 24.02 MiB, over the 24.00 MiB guard (DR-0595). Both fixes landed on main from sibling lessons and this PR takes main's code: the cache now clears only between texts (DR-1845), and the per-file lessons ride their own `living-lessons-files` chunk (DR-1837). The two pinning tests stay here |
| what checking changed | the summary's claim that self-edification is misuse is not taught; 14:4 and 14:28 are |
| NOT VERIFIED | the video itself (no link to it was sent), the hosts' names, every timestamp and wording attributed to them. `re-review: 2027-01-15` |

## Impact

The congregation gains a Word-first lesson on why words in a gathering must build someone, with a sent study credited, tested and corrected in plain sight. No doctrine of the church changes; the debate is not staged.

## Verification

`living-lessons-ll378-unto-edifying-not-into-the-air.test.js` (14 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular: 12:11 before the study in every place; Isaiah 28:11, 14:28 and 14:39 in every place; ll81 named; `processLanguage()` empty; one proven-to-catch case. Suites in the commit body.
