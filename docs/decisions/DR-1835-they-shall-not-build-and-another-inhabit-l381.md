# DR-1835: L381 — They Shall Not Build, and Another Inhabit: The Freedom Towns and the Landmark

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll381-they-shall-not-build-and-another-inhabit-the-freedom-towns.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, through the Research page lesson door; app row `63e3d25d-5799-426b-9f72-5109bf7395fd` (research item `ffc57f71-98b6-4d05-a3a6-b1b24d3a4cb3`). The home builder stopped on it at its retry ceiling.
**Reserved:** `refs/heads/reserve/dr-1835` and `refs/heads/reserve/ll-381` on origin, by `scripts/new-lesson.mjs`, before a word was written.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1817 (L377)

## Context

The row sent a documentary episode, The Color Line Files, on the Black towns and freedom colonies built after the Civil War, with a summary and a machine-caption transcript fetched on the NAS (no timestamps, so no speaker is quoted). Its finding: a few towns were burned, most were bypassed, worn down by a railroad, a deed, a vote, a bond and a bank. One teaching, one lesson: a search of `app/src/lib`, `docs/decisions` and every open `claude/lesson-*` branch found no lesson on Nicodemus, Allensworth, Seneca Village, Quakertown, Mound Bayou, Boley, Princeville or Rosewood. The nearest neighbor is the Kingdom Economics unit on Greenwood (`economics-class.js`, Build what outlasts you), one burned town; this lesson names it and teaches the many towns lost quietly. Placed in Living Lessons: a posture of the heart toward land, promise and neighbor, taught from the Word (INTAKE-AND-FIT).

## Decision

`ll381-they-shall-not-build-and-another-inhabit-the-freedom-towns`, ORDER 381, ADDED 2026-12-09, Word first in every teaching place:

1. **The land and the landmark are Yahweh’s** (Leviticus 25:23; Deuteronomy 19:14; Proverbs 22:28); Naboth, a taking dressed as law (1 Kings 21:3, 21:19); the promise (Isaiah 65:21-22; Micah 4:4).
2. **What people believe, credited:** the Oklahoma Historical Society, Andrea Roberts and her Texas A&M team, the National Park Service, California State Parks, the Central Park Conservancy, and the documentary itself.
3. **Each quiet way under its verse:** railroad (Proverbs 13:23), deed (Psalms 15:4; Matthew 5:37), low ground (Proverbs 23:10-11), vote (Isaiah 10:1-2; Isaiah Montgomery under Proverbs 29:25, his heart not judged), bond (Micah 2:2; Isaiah 5:8), fire (Luke 19:8; 18:1), bank (Deuteronomy 15:8; Nehemiah 5:3, 5:11).
4. **The charge:** Yahweh sees (Ecclesiastes 5:8); remember (Joshua 4:6; Psalms 78:4); build (Jeremiah 29:5; Nehemiah 2:20; Isaiah 61:4); plead (Proverbs 31:9).
5. **The city with foundations** (Hebrews 11:10, 11:16, 13:14; John 14:2; Revelation 21:23): Jesus, the Lamb of Yahweh (John 1:29), the Eternal Son (Hebrews 1:8); Psalms 127:1.

Corrected from the material and not taught: the Mississippi voter numbers it gave (130,000 to 1,300) match no Mississippi source; the 1865 to 1920 span for Oklahoma was not confirmed; Allensworth is the only (not the first) such California town. Attributed, not asserted: the water clause in the Allensworth deed and Montgomery’s second thoughts. Two invented parables; ten questions; its own prayer in Jesus’ Name. True red is not used (DR-0099).

## What was measured

| what | measured |
| --- | --- |
| verses | 160 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.61, youth 0.72, teen 0.67, senior 0.66 of a 1,499-word adult lesson (as `full-levels` counts) |
| reading ladder | child 2.0, youth 4.3, teen 6.7, senior 9.7 |
| band overlap | worst pair 0.03 (ceiling 0.5) |
| DOCUMENTED, search-indexed official text | kansashistory.gov and nps.gov (Nicodemus); parks.ca.gov (Allensworth); centralparknyc.org (Seneca Village); mshistory.mdah.ms.gov and mississippiencyclopedia.org (1890); okhistory.org (towns, credit, Boley 1939, grandfather clause); tshaonline.org (Quakertown); the Florida marker (Rosewood 1994); dncr.nc.gov (Princeville); georgiaencyclopedia.org (Forsyth 1912) |
| REPORTED | 557 Texas freedom colonies (Texas A&M story, NPS article); Oscarville under Lake Lanier (news); the deed’s water clause and Montgomery’s regret (the documentary) |
| NOT READ DIRECTLY | the official hosts did not resolve from the sandbox, so pages were read as search-indexed text, not loaded. `re-review: 2027-01-13` |

## Impact

The congregation gains a Word-first account of a history most people know only as fire: Yahweh owns the land, guards the landmark, sees the quiet taking as clearly as the loud one, and charges His people to remember, build, lend and plead, with eyes on the city that no one bypasses.

## Verification

`living-lessons-ll381-they-shall-not-build-and-another-inhabit-the-freedom-towns.test.js` (14 cases): the shared gate with nine spine spans in the adult lesson and every band, every quotation verbatim, our voice names Yahweh, three talk-together directions per place, shares, ladder, overlap, two parables, ten questions, UNCHECKED dated. Particular: Leviticus 25:23 before Nicodemus everywhere; the railroad, vote, park and bank in every place; the corrected claims absent; the Greenwood neighbor named; the prayer closes in Jesus’ Name. Suites in the commit body.
