# DR-1845: L389 — Not by Might, nor by Power: the Light the Young Are Leaving, the Love That Disciplines, and the Spirit's Plan in Babylon

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll389-not-by-might-nor-by-power-the-light-the-young-are-leaving.js`, its own file per DR-1468), its gate test
**Sent in by:** the app's Research lesson door, inbox row `825019ca-969e-4f55-87a0-21bbcd15da2c` (research item `5d160bb2-8754-41e1-a474-249c92409cd5`); the home builder stopped on it at its retry ceiling, and the intake session sent it to this session on 2026-12-09.
**Reserved:** `refs/heads/reserve/dr-1845` and `refs/heads/reserve/ll-389` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1468 / DR-1477, DR-1380 (L289)

## Context

The row carried a link to Pew Research Center's report Faith Among Black Americans (February 2021), the page text our own machine read, an A.I. assistant's summary of many more figures (religion, earnings, marriage, inheritance, business), and the sender's own question, rendered for meaning: why do Black men still believe in Yahweh after what they have lived through here; why we prefer His Light; whether His Love disciplines; why we lose when He said not by might nor by power; whether the Spirit has a plan under laws that work against us; whether He stopped working or uses His enemies' ways to correct us. One teaching, one lesson: `ll289-why-the-oppressed-still-call-on-him` already teaches why the oppressed still call on Him (whose side Yahweh stands on, the Lamb who was despised, the Slave Bible). The open `claude/lesson-*` branches hold no lesson on this row. So L389 builds only what is new and names L289. Placed in Living Lessons: a devotional posture taught from the Word (INTAKE-AND-FIT).

## Decision

`ll389-not-by-might-nor-by-power-the-light-the-young-are-leaving`, ORDER 389, ADDED 2026-12-09, Word first in every teaching place:

1. **Not by might, yet by the hands** (Zechariah 4:6, 4:7, 4:9, 4:10; Philippians 2:12-13; 1 Corinthians 3:9; Nehemiah 4:9): He has not stopped working, and He never asked our hands to sit still.
2. **Why the Light, why Love** (John 8:12; 1 John 1:5; John 3:19, 3:21; 1 John 4:8, 4:19; Romans 5:5; John 6:68; Psalms 34:8).
3. **The survey, tested** (Isaiah 8:20): Pew's reported figures, then the footnote (among the nothing-in-particular, 41 percent the One the Bible describes, 52 percent another higher power), tested by Jeremiah 17:9, Proverbs 14:12, Romans 1:20, 1:25; the cure from Judges 2:10, Psalms 145:4, Deuteronomy 6:7, 2 Timothy 1:5.
4. **The Love that disciplines** (Hebrews 12:6, 12:11; Proverbs 3:12; Revelation 3:19; Judges 3:1-2), kept apart from a man's injustice (Exodus 21:16).
5. **The Spirit's plan in Babylon** (Jeremiah 29:5, 29:7, 29:11; Daniel 1:8, 6:10, 6:28; Romans 8:28).
6. **Why we lose** (Psalms 20:7; 2 Chronicles 20:15; Hosea 4:6; Psalms 90:12, 92:14; Isaiah 40:31; Matthew 6:33; Galatians 6:9; John 16:33), closing at the Lamb of Yahweh (John 1:29).

Corrected from the material: Pew's nine in ten is belief in God or a higher power, not in the God of the Bible; the footnote is taught. The question's either-or (He stopped, or He uses His enemies) is answered as the Word answers it: He never stopped, their ways remain their sin, and He trains His children in the middle of them. Two invented parables; ten questions.

## What was measured

| what | measured |
| --- | --- |
| verses | 153 tokens filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.54, youth 0.62, teen 0.62, senior 0.62 (first build 0.44, 0.44, 0.41, 0.51; taught sections were added) |
| reading ladder | child 1.7, youth 4.4, teen about 5, senior 6.8 |
| REPORTED (page text our machine read, attributed to Pew) | 8,660 Black adults, Nov 2019 to Jun 2020; 66/6/3/3/21 percent; unaffiliated Gen Z 28, Millennials 33, Boomers 11, Silent 5; nine in ten nones believe in God or a higher power; the 41/52 footnote; youngest about twice as likely to seldom or never attend |
| UNVERIFIED, not taught | the men/women split, the 2025 short read, the 2021 beliefs chapter, all earnings, marriage, military, inheritance and business figures; the 2018 church-attendance finding is named only as circulated. www.pewresearch.org and www.aei.org refused (proxy 403; the fetch tool could not resolve them). `re-review: 2026-12-23` |

## Impact

The congregation gains a Word-first answer to a question many carry: why we stay in the Light, what His discipline is and is not, and the plan for building under a hostile government, with the young named as the assignment of the old.

## Verification

`living-lessons-ll389-not-by-might-nor-by-power-the-light-the-young-are-leaving.test.js` (14 cases): the shared gate with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Particular: Zechariah 4:6 before Pew in every place that names Pew; Zechariah 4:9 or Philippians 2:13 in every place; every Pew figure attributed and the unchecked figures absent; Exodus 21:16 in adult, teen and senior; L289 named. Suites in the commit body.

Found while landing: `lesson-sections.js` cleared its 4000-entry heading cache inside a single text, so once L389 pushed the catalog past the bound, ll140 read 9 of its 13 chapters (`lesson-sections.test.js`, red on this branch, green on main). The cache now clears between texts only; red then green, 149/149 across the section suites.
