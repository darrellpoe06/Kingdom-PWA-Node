# DR-1744: L366 — An Altar of Witness: Why Institutions Lose Trust and How It Is Won Back

**Date:** 2026-12-01 · **Status:** Accepted · **Tier:** A (one Living Lesson in its own file; content only) · **Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll366-an-altar-of-witness-why-institutions-lose-trust-and-how-it.js`, per DR-1468), its gate test
**Sent in by:** Darrell, the SmartBrief for the Higher Ed Leader of 2026-10-28, forwarded with one word, *Lessons*. Gmail thread `1a183832653b1117`.
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS

## Context

The forward is a digest of eleven short news items. One teaching, one lesson (DR-0610): the one item that is a teaching with a method is its leadership item, a business-school professor's account, as summarized, that institutions lose trust through contradictions in what people expect of them (five tensions; the summary names two, stability against adaptability and expertise against participation) and win it back by four moves: explore concerns, explain contradictions, experiment, execute. The digest's reflection on joining teams (one team is not the same team) is folded in as one supporting line. Not taught here: the streaming-ad recruitment lead, maintenance backlogs, the tuition lawsuit, rural closures, football revivals, bot traffic, the TV reboot (news, not teaching), and the AI-in-education audit, which belongs with the sibling forward on trusting AI and is left to it.

**Placement.** INTAKE-AND-FIT reads organization questions to Project Management, but its next week is held by an open PR (pm20, #2988) and pm16 already teaches the one-message angle from Acts 6 and 2 Corinthians 1:17. This lesson is addressed to anyone who belongs to or leads a house (church, school, family, workplace), so it ships as a per-file Living Lesson, the parallel-safe lane (DR-1468). `lesson-already-built.mjs --thread` found nothing; Joshua 22 is cited nowhere else in `app/src`.

## What was measured

- **Reported (the digest's summary):** the professor's claim, the two named tensions, the four moves; the joining-teams reflection. Told as reported, never in double quotes. The article behind the trust item was not opened (no link survived the forward); the other three tensions are not guessed at.
- **Documented:** every verse, filled by `scripts/fill-verses.mjs` from `app/public/bible/kjv` (125 tokens); none typed.

## Decision

ORDER 366, ADDED 2026-12-01. Word first, five movements on Joshua 22: two goods pulling apart, an altar built and not explained (22:9-12; Deuteronomy 12:13-14; Proverbs 18:17; 25:8); explore, sending the priest who knew the law and a prince from every house, expertise and participation together (22:13-20; Deuteronomy 13:14; Proverbs 18:13); explain, the fear behind the altar (22:21-29; Proverbs 20:5; 15:1); experiment and execute, the word carried home and the altar named Ed (22:30-34), beside Acts 15 (6, 12, 22, 27-28, 31; 1 Thessalonians 5:21); one people, not the same people (Malachi 3:6; Ephesians 4:3; Psalms 133:1). Four bands, two invented parables (a church fence with no gate, light; a water tank above two Kenyan villages, solemn), ten questions.

`re-review: 2026-12-15`: open the business-school article if a link can be found, and check each reported line against it.

## Impact

The Living Lessons catalog gains L366. `UNCHECKED` names the unread article and the re-review date.

**One shared fix, found by this PR's own row.** `two-decisions-merge-without-a-conflict.test.js` went red at 745 INDEX rows (main at 744 passes): raw FNV-1a put 29 of 200 consecutive DR ids in adjacent slots there, and 128 at other sizes (25 bad sizes in 600-2000), the very collision DR-1602 placement exists to prevent. `placementIndex` (`scripts/ai-usage-ledger.mjs`) now places a DR id by its number on the golden-ratio sequence: consecutive numbers are never adjacent at any table of 45 rows or more (measured 41-6000). Other ids keep FNV-1a, now with a murmur3 finalizer. Gate unchanged.

## Verification

Gate `living-lessons-ll366-...test.js` (shared `living-lesson-gate.js`, six-verse spine, plus a pin that no other lesson file teaches Joshua 22): 11 green. Band shares child 0.55, youth 0.64, teen 0.64, senior 0.77; ladder 3.0 < 5.6 < 6.4 < 9.8; worst overlap 0.02. Title-in-narrative, every-anchor, American spelling, course-band coverage, quoted-verse, reader-length, and the 95 suites that pin any verse cited here: green.
