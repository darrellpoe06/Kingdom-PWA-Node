# DR-1944 — Every older book sits on the timeline, and Jubilees shows its years

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf / the timeline
- **Sent in by:** Darrell, 2026-12-16
- **Pairs with:** DR-1942, DR-1939, DR-1937, DR-1934, DR-1234, DR-0076, DR-0098, DR-0100

## Context

Darrell asked for the dates from creation to be added to Jubilees. Then he
asked that everything that comes in be on the timeline also, so the reader
knows when and where it was documented to have taken place, with cross
references. The app already holds one timeline and the Word's own year count,
computed from the ages the Word states (`scripture-chronology.js`).

## What was measured

- The 1917 printing on the shelf carries no years. The 1913 copy carries 128
  bracketed years in 38 chapters. Both copies hold the same verse count in all
  50 chapters, so a year can be tied to a verse.
- One bracket (4:14) reads 386-3992. The book ends at year 2450, so that is a
  misreading in that copy. 127 years on 105 verses remain.
- Seven events can be read in both counts. Seth and Mahalaleel agree (130,
  395). Jared is 1 more in Jubilees. Enoch and Methuselah are 100 fewer, Peleg
  190 fewer, and the flood is 1308 against the Word's 1656.
- Of the 17 older books, 16 place themselves by their own words on disk. The
  Prayer of Manasseh names no king; its place comes from 2 Chronicles 33.
- Judith seats Nebuchadnezzar in Nineveh. The Word seats him in Babylon.

## Impact

A reader sees when and where each older book sets its events, and which
places in the Word tell of that time, before reading a line of it. The years
in Jubilees are shown as that book's own count and never as the Word's.

## Decision

1. The years stay out of the text. They sit under the verse, labeled as the
   book's own count by its translator's reckoning.
2. A year greater than 2450 is left out and named in the built file.
3. Every book on the older shelves carries a timeline place: when, where, the
   epochs of the house timeline, and places in the Word to read first. A test
   refuses a book that joins without one.
4. The timeline lists the older books under the time they tell of, marked as
   not the 66, and sets Jubilees' count beside the Word's. Where they part,
   the Word's stated ages stand.

## Verification

- `older-books-shelf.test.js`: a book with no place is refused; each place is
  read from the book's words on disk; each cross reference resolves in the
  KJV on disk; the builder refuses copies that do not line up.
- `biblical-timeline-render.test.jsx`: the flood line reads 1656 beside 1308.
- Seen in the running app at 420px: Jubilees chapter 1 shows year 2450 and its
  timeline line, with no sideways overflow. The timeline screen itself was
  proven by its render test, not opened in the running app.
- re-review: 2026-12-30 — the 127 years against the 1913 page scans.
