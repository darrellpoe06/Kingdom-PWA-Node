# DR-1934 — Each older book says what it is

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf
- **Sent in by:** Darrell, 2026-12-15
- **Pairs with:** DR-1925 (the shelf), DR-1234 (the house position), DR-0098, DR-0100, DR-0076

## Context

DR-1925 put the fourteen books of the 1611 Apocrypha on a shelf as a flat list.
Darrell, the same night: not the known fakes; Yahweh's perspective, historical
documents and timelines. Then: or keep all of them and let them explain
themselves in a Word-first environment; a multitude of counselors.

## What was measured

Read from the text on disk, not from recall:

- Judith 1:1 has Nabuchodonosor reigning in Nineve; 2 Kings 24:1 names him king
  of Babylon. 2 Maccabees 2:23 says it shortens five books by Jason of Cyrene.
- 1 Maccabees 16:24 points to its chronicles. The Ecclesiasticus prologue names
  Jesus the son of Sirach. 2 Chronicles 33:18 says Manasseh prayed, no words.
- The 1611's own notes: Susanna is not in the Hebrew; Bel and the Dragon is cut
  off from the end of Daniel.

The dates and who wrote the rest are general knowledge, not fetched here.

## Impact

The reader sees which books are history for the years between Malachi and
Matthew, and which are not what they claim, before reading a word.

## Decision

1. All fourteen stay on the shelf. None is taken away.
2. Each book carries a kind and one plain line: history and a named writer;
   additions the Hebrew does not hold; written under another man's name; tales.
3. The Word judges first: where the 66 or the book's own words show what it is,
   the line cites them. Such a line is marked `text` and a test holds it to the
   words on disk.
4. A line resting on general knowledge is marked `general`, so it is never
   mistaken for a fetched fact.
5. The shelf has its own tab in Scripture, beside the Bible reader, never
   under it (Darrell 2026-12-16: another tab, not at the bottom).
6. No line calls a book of this shelf the Word. Doctrine rests on the 66.
7. First Enoch and Jubilees, if sourced, join as written under another man's
   name, never as history. DR-1925's re-review of 2026-12-18 stands.

## Verification

- `older-books-shelf.test.js`: every book has a kind and a note; each `text`
  line matches the words on disk; no note names the shelf the Word.
- `older-books-shelf-render.test.jsx`: four kinds in order; Judith shows its
  line; the shelf is in its own tab. Observed in the running app before merge.

re-review: 2026-12-30 — confirm the `general` lines against a fetched source.
