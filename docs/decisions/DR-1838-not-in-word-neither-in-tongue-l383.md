# DR-1838: L383 — Not in Word, Neither in Tongue: Thirty Years of Talk on Race, and the Love the Word Puts Into Deed

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one Living Lesson in its own file; content only, no schema, no shared line touched)
**Type:** lesson
**Area:** Living Lessons (`app/src/lib/living-lessons/ll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race.js`, its own file per DR-1468), its gate test
**Sent in by:** the app's research lesson door, row `ed450231-2b78-49b1-8e6e-2daaeb677b84`
**Reserved:** `refs/heads/reserve/dr-1838` and `refs/heads/reserve/ll-383` on origin, before a word was written.
**Pairs with:** DR-0610 (one teaching, one lesson), DR-0076, DR-0098, DR-0100, DR-0190, DR-0210, DR-1468 / DR-1477, DR-1493 (L315), DR-1817 (L377)

## Context

The row carried an Instagram post by Our Daily Africa: a clip its caption names as The Issue Is Race: A Crisis in Black and White, a two-hour 1992 PBS special hosted by Phil Donahue, with the caption's question of what has changed and what is still debated. No speech was heard; only the caption was read, so the clip is unverified and no words are put in a speaker's mouth. The research item behind the row is d8794e4c-0908-4ba6-9528-a29cba6d8356; its reading had not been made. One teaching, one lesson: one blood is already taught (L315, L363, L377 on `origin/main`), and no `claude/lesson-*` branch, file in `app/src/lib` or record names this program, Donahue or the page. What is genuinely new is the caption's own subject, three decades of talk on race, so this lesson does not repeat the one-blood history and names L377 and L315 as its neighbors. Placed in Living Lessons: a posture of the heart taught from the Word (INTAKE-AND-FIT).

## Decision

`ll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race`, ORDER 383, ADDED 2026-12-09, in the order the row asked:

1. **The Word first:** one blood (Acts 17:26), no partiality (Leviticus 19:15; James 2:9), love in deed (1 John 3:18, the anchor).
2. **What people believe, credited:** Our Daily Africa for keeping the record; the program and its host; the two beliefs under the caption, that the cure is more conversation or a better law, each given its real reason.
3. **The Word above both:** Leviticus 19:34; James 2:1; Ephesians 2:14-15; 2 Corinthians 5:18; the Lamb of Yahweh (John 1:29), the Eternal Son (Hebrews 1:8; Colossians 1:17).
4. **Issues, constraints, opportunities, each answered:** talk without deed (Proverbs 14:23; James 2:15-16; 1 John 3:17; James 1:22); a shallow peace (Jeremiah 6:14); what a law can and cannot do (Amos 5:24; Deuteronomy 24:14; Malachi 3:5; Romans 13:10); answering before hearing (Proverbs 18:13; James 1:19); the table (Acts 6:1-3; Acts 13:1; Galatians 2:12-14); going first (Matthew 5:24; Luke 19:8; Proverbs 3:27); the neighbor (Luke 10:29-37; John 4:9, 27); the end written (Revelation 7:9; Galatians 3:28).

Two invented parables (The Fence Committee; The Ferry Ledger); ten questions; four bands, each with its own three talk-together directions.

## What was measured

| what | measured |
| --- | --- |
| verses | 131 quoted spans filled by `fill-verses.mjs` from `app/public/bible/kjv`; 0 verse faults |
| band shares | child 0.52, youth 0.64, teen 0.63, senior 0.65 of a 1,552-word adult lesson (first build youth 0.54, teen 0.55, senior 0.56; a taught section was added to each) |
| reading ladder | child 1.0, youth 4.3, teen 5.7, senior 6.2; band overlap worst pair 0.04 |
| CORRECTED | the caption's 25 years after the Civil Rights Act: the Act was signed July 2, 1964, so 1992 is 28 years; the same wording sits in the NCJRS catalog abstract, so the slip predates the post |
| DOCUMENTED (official pages, read as search summaries) | the Act's signing by President Johnson on July 2, 1964 (archives.gov, senate.gov); Title VII's bases of race, color, religion, sex, national origin (eeoc.gov) |
| REPORTED | title, two hours, PBS, fall 1992, WGBH with Time magazine, guests including Cornel West, Alan Keyes, Jonathan Kozol, Anna Deavere Smith (NCJRS, MnLINK, TCM search summaries; those hosts did not open from the sandbox) |
| UNVERIFIED | the clip itself (not heard); the exact air date; `re-review: 2027-01-09` |

## Impact

The congregation gains a Word-first answer to a question a public post asks them to debate: the Word does not stage race as a contest of sides; it settled human worth at creation, names partiality as sin, breaks the wall at the cross and hands the mending to our hands. The lesson credits the source and the program, says plainly that the 1964 law was just, and turns the reader from one more opinion to one deed.

## Verification

`living-lessons-ll383-not-in-word-neither-in-tongue-thirty-years-of-talk-on-race.test.js`: the shared gate (`helpers/living-lesson-gate.js`) with seven spine spans in the adult lesson and every band; every quotation verbatim; our voice names Yahweh; no bare quote; three talk-together directions per place; shares, ladder, overlap; two parables, ten questions; UNCHECKED dated. Also green: title-in-narrative, every-anchor-is-named, american-spelling, course-band-coverage, research-integrity, word-first-coverage, quoted-verse-is-the-verse, and every test pinning a verse this lesson cites. Suites in the commit body.
