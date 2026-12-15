# DR-1854: L398 — Mercy Rejoiceth Against Judgment: The All-Season Soldier

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll398-mercy-rejoiceth-against-judgment-the-all-season-soldier.js`, its own file per DR-1468), its gate test, the discover index line
**Sent in by:** Darrell, through the app's Research lesson door; app lesson row `7f38006f-edbf-4956-899d-a46318190940`. The home builder stopped on it at its retry ceiling; this session built it.
**Reserved:** `refs/heads/reserve/dr-1854` and `refs/heads/reserve/ll-398` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0210, DR-0331, DR-1468 / DR-1477, DR-0541 (L188)

## Context

The row held a summary and machine captions of an episode of The Just Life in which Benjamin Watson talks with Dr. Cornel West about justice rooted in love, Greenwood in Tulsa, the church, the blues, joy over pleasure, and speaking against injustice whatever it costs. It asked for the Word first, then what people believe and why with credit, then the Word above it, then the issues answered from the Word. The captions were read, never heard; the row carried them only to the Gaza question. This is not a church recording. One teaching, one lesson: `lesson-already-built.mjs`, a search of `app/src/lib`, `docs/decisions` and every `claude/lesson-*` branch on origin found no lesson on this conversation. L188 (DR-0541) is a different Just Life episode (Dr. Tony Evans). Greenwood 1921 is already taught in Kingdom Economics (econ7) and L381 (DR-1835); this lesson names both and does not retell it. Placed in Living Lessons: a posture of heart and life taught from the Word (INTAKE-AND-FIT).

## Decision

`ll398-mercy-rejoiceth-against-judgment-the-all-season-soldier`, ORDER 398, ADDED 2026-12-09, Word first in every teaching place:

1. **The whole duty** (Micah 6:8; Deuteronomy 10:18), mercy over judgment (James 2:13), love the root (Romans 13:10; 1 Corinthians 13:3; Galatians 5:6).
2. **Who said what, credited and rendered for meaning**: Watson (justice a way of life; love without bitterness; justice for us only is not justice) and West (justice rooted in deep love; summer and all-season soldiers; love sees the least; the church as market; the blues; causes, not brands; joy, not pleasure).
3. **The Word above it**: the shepherd beside an impartial bench (Luke 15:4; Leviticus 19:15; Exodus 23:3); hate the evil, pull the person from the fire (Romans 12:9; Jude 1:23); no root of bitterness (Ephesians 4:31-32; Romans 12:19-21; Hebrews 12:15); the all-season soldier (2 Timothy 2:3; 4:2; Revelation 2:10); envy that stopped the wells (Genesis 26:14-15); Peter restored (Luke 22:32; John 21:17); the song in a strange land (Psalms 137:4; Acts 16:25; Psalms 126:5).
4. **Issues, limits, openings**: respect of persons (James 2:9); money and fear (Exodus 23:8; Proverbs 29:25; Acts 5:29); far-off wars and every child (Matthew 18:14; 1 Timothy 2:1); the faithful few (Judges 7:7; 1 Kings 19:18); example over words (1 Timothy 4:12); pilgrims (Hebrews 11:13).
5. **The Lamb** (John 1:29; Hebrews 1:8). Two invented parables (a coach who stayed in winter; an East African well-digger); ten questions.

West's verdicts on wars, parties, presidents and donors are named as his and not taught as fact. No color marking is used, so true red stays reserved (DR-0099).

## What was measured

| what | measured |
| --- | --- |
| verses | 231 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.51, youth 0.62, teen 0.63, senior 0.64 of a 1,730-word adult lesson (first build 0.34 to 0.52) |
| reading ladder | child 1.7, youth 3.6, teen 5.0, senior 5.8 |
| band overlap | worst pair 0.02 (ceiling 0.5) |
| DOCUMENTED | the 1921 destruction of Greenwood (sourced in Kingdom Economics and L381) |
| REPORTED | West's academic posts and his book Race Matters, from the host's own introduction in the captions |
| UNVERIFIED, not taught as fact | the theologian's line West quoted (name garbled); envy as the motive; how few churches stood; every political verdict; the captions after the Gaza question; the video itself. `re-review: 2027-01-13` |

## Impact

The congregation gains a way to do justice for a lifetime: love as the root, mercy over the scale, the bench kept impartial while the people chase the lost, bitterness handed to the Judge, and a cause proved by deeds in every season.

## Verification

`living-lessons-ll398-mercy-rejoiceth-against-judgment-the-all-season-soldier.test.js`: the shared gate (`helpers/living-lesson-gate.js`) with seven spine spans (James 2:13, Micah 6:8, Luke 15:4, Romans 12:21, 2 Timothy 2:3, 1 John 3:18, Psalms 126:5) in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. The pre-push suites are named in the commit body.
