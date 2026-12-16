# DR-1925: The older books sit on their own shelf, apart from the 66

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** feature
**Area:** `app/src/lib/older-books.js`, `app/public/bible/apocrypha-kjv/`, `scripts/fetch-kjv-apocrypha.mjs`
**Sent in by:** Darrell, 2026-12-15: bring in the books that Bibles carried in the 1600s and before, the Book of Enoch and the like, and keep them separate so they can be compared inside our own house.
**Pairs with:** DR-1234, DR-0300, DR-0076, DR-0098, DR-0100, DR-0210

## Context

The house holds the 66 in two editions. A lesson that names Tobit, the Maccabees or First Enoch had
nothing in the house to read from. The house position on such books is already set (DR-1234):
doctrine rests on the 66; honouring a prophecy is not a canon decision.

## What was measured

- The 1611 King James Bible printed 80 books: the 66 and fourteen between the Testaments.
- First Enoch and Jubilees were never in an English Bible. The Ethiopian canon keeps them.
- So no one historical Bible holds 88 books. Which further books are meant is Darrell's to name.
- The public-domain KJV file this repo already reads for the voices layer carries the fourteen as
  fifteen source books: 5,718 verses. The Epistle of Jeremy is Baruch's sixth chapter in the 1611.
- The Rest of Esther opens at chapter 10, verse 4. The Bible loader's shape cannot say that.
- The source prints the adversary's name with a capital once (Ecclesiasticus 21:27) and baal once.
- Clean texts of First Enoch and Jubilees sit on hosts this sandbox cannot reach. The reachable
  scans are machine-read and not fit to print word for word.

## Impact

The fourteen can now be read and cited from inside the house, and a reader can never mistake them
for the 66: they are in another folder, another index and another module.

## Decision

1. The fourteen are filed under `app/public/bible/apocrypha-kjv/` with their own index, in the
   1611's order. Nothing is added to the Bible's folder, index or edition registry.
2. `older-books.js` is the only loader. It numbers chapters and verses as each book does.
3. The shelf names itself plainly: printed by the 1611 between the Testaments, not part of the 66.
   It is never called the Word. A cite from it says so in the cite.
4. The text is word for word. The one case change is the house's standing one: the adversary's
   name and baal are printed low.
5. First Enoch and Jubilees join this shelf, each as its own shelf entry, when a clean
   public-domain text is sourced.
6. The shelf is read under the Bible reader, in `OlderBooksShelf.jsx`: closed until opened, with
   its own heading and plain text, and none of the Word's header, colours or study tools.

## Verification

- `older-books-shelf.test.js`, 12 tests: the Bible index is still 66; the Bible loader cannot
  resolve a shelf book by name or edition; every book matches its index; 5,718 verses; a known
  verse reads word for word; the builder fails on a missing verse, chapter, book or an empty verse.
- The script was run against the source and its output is what is committed.
- Observed in the running app at 420 px, 2026-12-15: Scripture, then the full Bible, then the
  shelf; Tobit 1:1 reads word for word; no sideways scroll; every button 44 px or taller.
- re-review: 2026-12-18, the source for First Enoch and Jubilees.
