# DR-1815: L376 — Fitly Joined Together: Many Small Cards, One Body, and the Daily Work Given Back to the People

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll376-fitly-joined-together.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, an A.I. assistant's answer pasted into the Research page for a lesson. Row `dbc12b70-c908-464c-b246-3230632f480e`.
**Reserved:** `refs/heads/reserve/dr-1815` and `refs/heads/reserve/ll-376` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1270, DR-1468 / DR-1477

## Context

The material is an assistant's answer in two parts: joining several small graphics cards (in one machine or across towers) to run a larger model, and a plan for a church's cabling, phones and a Scripture search machine, offered as a way to hand daily work back to the people and to let them be still (it cites Psalm 46). The link pasted with it could not be read, so every figure began as the assistant's claim. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` answers SHIPPED for this row only because DR-1270 names it, and DR-1270 names it as one of two rows NOT built; no record, lesson or open `claude/lesson-*` branch carries the row or the story. Nearest neighbors, named in the adult text: The Infrastructure week 7 (`inf7-gpu-vram-farm`) and Sovereign A.I. week 2 (video memory in ONE machine), Sovereign A.I. week 84 (many members). New here: joining across machines, and the church plan tested by the Word. Placed in Living Lessons (INTAKE-AND-FIT): the weight of the teaching is the body and the daily life of the saints, not a technique.

## Decision

`ll376-fitly-joined-together`, ORDER 376, ADDED 2026-12-08, Word first in every teaching place:

1. **The frame** (Ephesians 4:16; 4:12): a body fitly joined, every joint supplying, saints equipped for the work. The same shape in a body, a cord and a wall (1 Corinthians 12:14, 12:21; Ecclesiastes 4:9, 4:12; Nehemiah 4:6, 3:28).
2. **The joined cards**, as a picture only. DOCUMENTED, read in the llama.cpp project's own pages: layers split across cards in one machine is the default; work handed to other machines is a road its maintainers call a proof of concept, fragile and insecure. UNVERIFIED: every model size, memory figure and network speed.
3. **The plan's reason tested**: the Word keeps the gathering (Hebrews 10:25) and fills the week (Acts 2:46; Acts 17:11; Hebrews 3:13; Luke 9:23; Deuteronomy 6:7); the fault is hearing without doing (James 1:22), which no machine cures.
4. **Psalm 46 in its setting** (46:1, 46:9, 46:10): stillness is knowing Him in trouble; order and rest keep their place (1 Corinthians 14:40; Mark 6:31).
5. **Young hands trained and tested** (2 Timothy 2:2; Proverbs 22:6; Luke 16:10).
6. **Prices held unproven** (Luke 14:28; Proverbs 14:15; 1 Thessalonians 5:21): the payback sum was checked and holds on its own inputs; the inputs were not read.
7. **The Head** (Psalms 127:1; John 1:29; Hebrews 1:8; Colossians 1:17), and Love senior (1 Corinthians 13:2).

Two invented parables: four short cloths pinned for one long supper table (light) and a village carrying a widow's house on many shoulders (solemn). Ten questions. No private person and no child is named.

## What was measured

| what | measured |
| --- | --- |
| verses | 181 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult lesson 1,299 words; bands 778 / 834 / 899 / 1,119 |
| band shares | child 0.60, youth 0.64, teen 0.69, senior 0.86 |
| reading ladder | child 0.2, youth 2.6, teen 4.3, senior 8.8 |
| band overlap | worst pair 0.02 (ceiling 0.5) |
| reader-facing wording | first build said unverified and narrated what was read; `lessons-carry-no-process-language` (DR-1689) refused it. The reader now meets each figure as the assistant's claim with no source behind it; the gaps live in `UNCHECKED` and here |
| what checking changed | the answer presented joining across towers as settled; the maintainers' own page calls it a proof of concept and insecure on an open network, and the lesson says so |
| NOT VERIFIED | every size, speed and price, and the time to move a number: `www.fcc.gov` and `www.nvidia.com` gave no response from the sandbox; no provider price list was read. `re-review: 2027-01-15` |

## Impact

The congregation's Living Lessons gain a lesson on how Yahweh joins a body, with a confident technical answer sorted in plain sight into what was read and what was only said. No purchase, wiring or phone change is decided here; the figures are not a quote.

## Verification

`living-lessons-ll376-fitly-joined-together.test.js` (16 cases): the shared gate with eight spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular to this lesson: Ephesians 4:16 before the material in every place; every place that carries a dollar figure calls it the assistant's claim; `processLanguage()` returns nothing; no link or vendor address; the three earlier lessons named; Psalms 46:1 before 46:10 in every place. Suites in the commit body.
