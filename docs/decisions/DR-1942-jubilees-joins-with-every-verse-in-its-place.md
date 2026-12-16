# DR-1942 — Jubilees joins with every verse in its place, proven by two copies

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf
- **Sent in by:** Darrell, 2026-12-16
- **Pairs with:** DR-1939 (held Jubilees back), DR-1937, DR-1234, DR-0076, DR-0621

## Context

DR-1939 held Jubilees back: its source misnumbered 8 of 50 chapters. Darrell:
fix Jubilees and add it next. Then: or find a better copy; why piecemeal it when
we can find it; a better source, or the only version of the book?

## What was measured

- Two copies of R. H. Charles's translation were reached: the 1917 printing
  (open-canon/open-canon-site) and the 1913 printing
  (jaedenschafer/dead-sea-scrolls-english, from the Wikisource transcription).
- Neither is clean. The 1913 copy misreads words too (Noab for Noah, Gelar for
  Gerar) and drops the translator's marks; the 1917 copy keeps them.
- Every fault in the 1917 copy yields to a rule its own text proves: a verse
  printed inside the one before it, a lone label that breaks the count, four
  verses of chapter 17 filed under 16, footnote numbers left in the text.
- After mending, the two copies agree on the verse count of all 50 chapters
  (1,307 verses), and every chapter is at least 97% the same letters.
- Cross-checking the copies and the KJV's words found three misread words in
  the 1917 copy: Sherri for Shem (9:2), Ana for And (32), housel for house (34).

## Impact

Jubilees can be read in the app with every cite naming the right chapter and
verse. The copy is the stronger of the two, and its mending is checked by the
other.

## Decision

1. Jubilees joins the shelf "Never in an English Bible" from the 1917 printing.
2. The builder applies the seven rules in `scripts/fetch-jubilees.mjs` and
   refuses the source if any verse is left out of order, any stray number or
   scrape mark remains, or a misread word is not found exactly once.
3. Beyond the three misread words, no word of the translation is changed.
4. Its line says it presents itself as given to Moses on Sinai, and that its
   reckoning of years is its own. The reader is sent first to Exodus 24:12-18
   and Leviticus 25:8-13.
5. The cross-check for misread words is not a full proofreading. That stays open.

## Verification

- `older-books-shelf.test.js`: 50 chapters, no scrape mark or stray number; each
  mended verse in its place; the builder proven to refuse five kinds of fault.
- Lint and the shelf's render tests pass.

re-review: 2026-12-30 — proof the text against page scans of the 1917 printing.
