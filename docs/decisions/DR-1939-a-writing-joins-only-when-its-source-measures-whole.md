# DR-1939 — A writing joins the shelf only when its source measures whole

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf
- **Sent in by:** Darrell, 2026-12-16
- **Pairs with:** DR-1937, DR-1934, DR-1925, DR-1234, DR-0076, DR-0621

## Context

Darrell asked for Jubilees and Jasher next, and for the others where the
evidence supports it. He also asked for a next-chapter button at the bottom of
the reading, so he need not go back up to turn the page.

## What was measured

Source: open-canon/open-canon-site, pinned to one commit.

- Jasher (J. H. Parry & Company, 1887): 91 chapters in order, 3,910 verses,
  every chapter numbered 1..n with no gap, no leftover scrape marks.
- Jubilees (R. H. Charles, 1917): 8 of 50 chapters misnumbered. Two verse
  labels are plain misprints (3:23 as 32, 25:10 as 19). Chapter 16 ends with
  four verses that repeat the numbers 15 to 18. 35 "paragraph continues" marks
  are left in the text. A cite into it could name the wrong chapter.
- Of 31 other writings in the source, 24 show no numbering fault by the same
  count. That count is not yet a reading of each text.
- Joshua 10:13 and 2 Samuel 1:18 on disk name a book of Jasher.

## Impact

Jasher can be read in the app tonight. Jubilees is not shown in a form that
would cite wrongly. The reader turns the chapter where the reading ends.

## Decision

1. Jasher joins the shelf "Never in an English Bible". Its line says the 66 name
   a book of Jasher twice and that this writing is not shown to be that book.
2. Jubilees does not join from this source. It is worked, not dropped: the
   builder for it must place every verse under its right chapter first.
3. The bar for any writing: every chapter present and in order, every verse
   numbered without a gap or a named exception, no scrape marks, a public-domain
   printing named, a kind, a line, and the Word's places first.
4. The 1611 shelf carries a key to its Greek name spellings (Nabuchodonosor
   is Nebuchadnezzar); they are the printing's own, not misprints.
5. Both readers, the Bible and the older books, carry Prev and Next chapter at
   the foot of the page; a turn lands at the chapter's head.

## Verification

- `older-books-shelf.test.js`: Jasher's counts and first verse; the two places
  in the 66; the builder proven to refuse a missing verse and a missing chapter.
- `older-books-shelf-render.test.jsx`: the foot of the page turns Jasher 1 to 2;
  the Bible reader carries the same control.

re-review: 2026-12-19 — Jubilees placed right, and the 24 candidates read.
