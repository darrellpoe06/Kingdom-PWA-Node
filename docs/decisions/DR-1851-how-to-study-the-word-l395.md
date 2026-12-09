# DR-1851: L395 — How to Study the Word: Pray, Look, Understand, Go

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll395-how-to-study-the-word-pray-look-understand-go.js`, its own file per DR-1468), its gate test
**Sent in by:** Darrell, a link to a podcast episode sent through the Research page lesson door. Row `29d2c703-6692-44aa-88d2-c347bea1ae3c`.
**Reserved:** `refs/heads/reserve/dr-1851` and `refs/heads/reserve/ll-395` on origin, before a word was written.
**Pairs with:** DR-0610, DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-0331, DR-1270, DR-1468 / DR-1477, DR-1689

## Context

The material is a podcast episode on how to study the Bible. Its host, named in the captions as Stephanie Okafor, spells her method P-L-U-G: pray, look, understand, go and live it. She reads the five books of Moses as pointing to Jesus. The house read it only as machine captions fetched on the NAS. One teaching, one lesson: `lesson-row-shipped-sweep.mjs` answers SHIPPED? only because DR-1710 names this row, and it names it as a builder crash, not as a lesson. No lesson, record or open `claude/lesson-*` branch carries the row or the episode. The nearest lessons are named in the adult text: L227, L299, L203 and L72. What is new here is the method, step by step, and the five books read the way Jesus read them on the Emmaus road. It is placed in Living Lessons (INTAKE-AND-FIT) because it is devotional.

## Decision

`ll395-how-to-study-the-word-pray-look-understand-go`, ORDER 395, ADDED 2026-12-09, Word first in every teaching place:

1. **The Emmaus road** (Luke 24:27, 24:45, 24:32): the subject is the Son, and He opens the Book. **The warning** (John 5:39-40; 1 Corinthians 2:14), and **the light** (Psalms 119:130).
2. **One Author through Moses:** Genesis 22:8 with John 1:29; Exodus 12:13 with 1 Corinthians 5:7; Hebrews 10:4 with 10:12 for Leviticus; Numbers 21:9 with John 3:14; Deuteronomy 18:15 with Acts 3:22.
3. **The method:** pray (Psalms 119:18; John 14:26), look (Acts 3:1; Nehemiah 8:8), understand in context (Matthew 4:6-7; John 14:12-13 with John 15:7 and 1 John 5:14; 2 Samuel 12:10; 2 Timothy 2:15), go (James 1:22; Romans 12:2), and meditate day and night (Psalms 1:2; Joshua 1:8; Luke 6:45; Deuteronomy 6:7).
4. **Her tips are wisdom, not commandments:** a paper Bible, a second translation, a reading plan, and patience (Proverbs 25:2; Acts 17:11).

Not taught: her asides on women preaching, slavery, polygamy as a cultural matter and the descendants of Ishmael, her personal encounter, and the sponsor read for a Bible-study app. Two invented parables: a clue read alone in Kumasi (light) and a Sunday teacher in Arequipa who came back to the Person (solemn). Ten questions. No private person is named.

## What was measured

| what | measured |
| --- | --- |
| verses | 101 quoted spans, each filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| length | adult lesson 1,282 prose words; bands 663 / 828 / 789 / 805 |
| band shares | child 0.52, youth 0.65, teen 0.62, senior 0.63 |
| reading ladder | child 1.4, youth 3.8, teen 5.7, senior 7.1 |
| band overlap | worst pair 0.02 (ceiling 0.5) |
| what checking changed | she said translators turned elohim in Psalms 8:5 into angels because the true word felt too weighty. Hebrews 2:7 quotes the psalm as angels and applies it to Jesus (2:9), so the Word's own reading stands and that motive is not taught. The Hebrew word itself is stated as fact |
| trust but verify | each type she drew from Moses was checked against its New Testament partner in the KJV corpus, and all five hold. Her tips are attributed to her, never taught as commands |
| NOT VERIFIED | the audio itself (captions only, no timestamps), the spelling of her name and show, and the lexicon line on elohim, which was not read from a lexicon file. The captions end partway through her reading-plan advice. `re-review: 2027-03-09` |

## Impact

The congregation's Living Lessons gain a plain method for studying the Word, aimed at the Person and not only at information. It shows newer readers how all five books of Moses point to the Son. No product is named or endorsed.

## Verification

`living-lessons-ll395-how-to-study-the-word-pray-look-understand-go.test.js` (15 cases) runs the shared gate. Six spine spans appear in the adult lesson and in every band. Every quotation is verbatim, our voice names Yahweh, and each place has all three talk-together directions. Shares, ladder and overlap pass, with two parables, ten questions and a dated UNCHECKED. Particular to this lesson: the Emmaus road comes before the steps in every place, and each of the five books is followed by its partner. It names the earlier lessons and Hebrews 2:7 and 2:9. `processLanguage()` returns nothing, and the lesson has no link or product. The suites are listed in the commit body.
