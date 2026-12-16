# DR-1937 — First Enoch is read by the Word, on its own shelf

- **Date:** 2026-12-16
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Scripture / the older-books shelf
- **Sent in by:** Darrell, 2026-12-16
- **Pairs with:** DR-1925, DR-1934, DR-1234 (the house position), DR-0098, DR-0076

## Context

Darrell asked for the book of Enoch inside the app: there is a lot of talk about
these books; we should have them and be able to sort and source them, to see.
Then the measure: still 66 books; see the other text in the light of Scripture;
authority is authenticated by the Word.

## What was measured

- Source: R. H. Charles's translation, Clarendon Press, 1913, public domain, as
  the OSIS file in open-canon/open-canon-site states. Pinned to one commit.
- An older copy of that source held 680 verses and lacked six chapter numbers.
  It was refused. The pinned copy holds all 108 chapters and 975 verses.
- The edition prints chapter 92 before 91 and sets 91:12-17 after 93. In ten
  places it prints two readings of a verse, marked Ethiopic and Greek.
- In a few places the source folds two verses under one number. The words are
  there; the number is inline.
- Jude 14-15 on disk gives a prophecy of Enoch; words like it stand at 1:9.

## Impact

The house can read First Enoch without leaving the app, and reads the Word
first. The 66 are untouched: no file, index or loader of the Bible changed.

## Decision

1. First Enoch sits on a second shelf, "Never in an English Bible", inside the
   older-books tab. It is not in the Bible index and the Bible loader cannot
   open it.
2. Its line says it speaks in the name of Enoch, and that honoring the prophecy
   Jude gives does not make this book the Word.
3. Every book of the tab may name places in the 66 to open first. A test holds
   each place to a real book of the 66.
4. The edition's order, marks and two readings are kept and labeled. Nothing is
   restored, reworded or guessed. The edition's own key to its marks is shown.
5. The builder refuses a source with a chapter gone.
6. The reader may color any verse of the tab with the same palette as the
   Bible reader; the mark is keyed to this shelf, never to a verse of the 66.
7. Other writings join only this way: a public-domain source measured whole, a
   kind, a line, and the Word's places first.

## Verification

- `older-books-shelf.test.js`: 108 chapters in the edition's order; 1:9 beside
  Jude 14; two readings labeled; the builder proven to catch a missing chapter.
- `older-books-shelf-render.test.jsx`: the shelf opens First Enoch and shows the
  Word's places first. Observed in the running app at phone width.

re-review: 2026-12-30 — compare the folded verses against a second printing.
