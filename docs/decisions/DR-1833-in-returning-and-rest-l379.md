# DR-1833: L379 — In Returning and Rest: A People Who Stayed Home, the Burden Shared, and the Peace of the City

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll379-in-returning-and-rest-a-people-who-stayed-home-the-burden.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a YouTube link through the Research page lesson door. Row `7a3fe289-383b-4347-aded-81fe43e35335`; research item `618dbc1e-d692-4235-af86-49f1256abf19`.
**Reserved:** `refs/heads/reserve/dr-1833` and `refs/heads/reserve/ll-379` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1689

## Context

The video is a compilation by the channel Neo Speaks (named from YouTube's own oEmbed record): short clips by creators the captions do not name, joined by narration. Its thesis: after the 2024 election many Black Americans declined to lead the protests again and chose rest, home, family, savings and local spending, calling it resistance; they ask for acknowledgement of harm and ordinary peace. Some clips go further (us only, counsel from ancestors, gladness at others' coming ruin). The research is a machine caption transcript with no timestamps, so no speaker is quoted. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` found no record naming the row; no `claude/lesson-*` branch carries the story. Nearest neighbor, named in the adult text: ll315 Of One Blood (Acts 17:26; James 2). New here: rest as Yahweh defines it, the load carried alone, gladness at another's fall, and the peace of the city. Placed in Living Lessons (INTAKE-AND-FIT: devotional).

## Decision

`ll379-in-returning-and-rest-a-people-who-stayed-home-the-burden`, ORDER 379, ADDED 2026-12-09, Word first in every place:

1. **Rest is a return** (Isaiah 30:15-16; 31:1; Psalms 20:7; 4:8; 127:2; Matthew 11:28-29; Mark 6:31): trust in Yahweh, not in horses; rest is never first a weapon.
2. **What the voices believe, and why**, said fairly and credited to the channel and its clips.
3. **The harm named plainly** (Exodus 2:23; 3:7; 5:9; 21:16; James 5:4); slavery's wealth sent to econ9.
4. **The load shared** (Exodus 18:17-22; Acts 6:1-3; Galatians 6:2, 6:5).
5. **Where the Word corrects** (Isaiah 8:19; Proverbs 24:17; 17:5; Romans 12:17-21; Philippians 2:4; Luke 10:33).
6. **Listen and repair** (James 1:19; Proverbs 18:13; Romans 12:15; Matthew 5:23-24; Luke 19:8; Proverbs 3:27).
7. **Seek the peace of the city** (Jeremiah 29:7; 1 Thessalonians 4:11; 1 Peter 3:11; Ecclesiastes 3:7; Esther 4:14; Galatians 6:9-10), and **Christ our peace** (Ephesians 2:14; Matthew 5:9; John 1:29; Hebrews 1:8; Colossians 1:17).

Two invented parables: the woman who always brought the rolls (light) and a village well carried by one hill (solemn). Ten questions. No politician, private person or link is named.

## What was measured

| what | measured |
| --- | --- |
| verses | 182 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length and shares | adult 1,120 prose words; bands 587 / 694 / 693 / 699; shares 0.52 / 0.62 / 0.62 / 0.62 |
| reading ladder | child 1.0, youth 3.3, teen 5.5, senior 8.2 |
| documented | Mexico's 1829 abolition decree and refuge (TSHA); Census 2023 Black median household income $56,490 (P60-282) |
| reported, attributed | about 92 percent of Black women for one candidate (exit polls via Reuters, CNN); Target traffic down through 2025 (Placer.ai via Fortune), cause disputed; a 2018 locked-hair-products complaint |
| what checking changed | the clip's $35,000 income figure did not match the Census median; one community alone toppling Target is not what analysts found; both left out or attributed |
| NOT VERIFIED | the Disney claim, a planned summer of violence, the locked-products clip; sources read through search results, not primary pages. `re-review: 2027-03-09` |

## Impact

Living Lessons gain a lesson that hears a hard, current conversation fairly, names real harm by the Word, and corrects what goes past it, without taking a party's side.

## Verification

`living-lessons-ll379-in-returning-and-rest-a-people-who-stayed-home-the-burden.test.js`: the shared gate with seven spine spans in every place; verbatim quotations; Yahweh in our voice; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular: Isaiah 30:15 before the video in every place; Exodus 3:7 in every place; the unsupported claims absent; no politician or link; Of One Blood named; `processLanguage()` empty.
