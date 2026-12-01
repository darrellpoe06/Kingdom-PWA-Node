# DR-1715: Darby's lessons keep their corrections, and the scholar is Michael Heiser

- **Date:** 2026-11-30
- **Status:** Decided (declared by Darrell)
- **Grounds:** Darrell, 2026-11-30, answering the two points the Darby lessons (PR #2958) held for him, verbatim: *"Keep the corrections in place, and it's Heiser."*
- **Pairs with:** DR-1697 (the Prophetic Voices teach what they said), DR-0098 (teach the Word, do not debate it), DR-0100 (speak established fact), DR-0076 (verification), DR-1712 (a quoted recording carries its moment).

## Context

Pastor Stephen Darby's fourteen message lessons (PR #2958) were built from his own sermons, as broadcast on Next Chapter Radio in 2016 and kept on the Internet Archive, with the minute and second of every line quoted. Two points were held for Darrell before the PR could merge:

1. **The corrections.** Where Darby's evidence for a point is wrong on the record, the lesson keeps his point and corrects the detail plainly. Examples: the Pied Piper legend is from Hamelin in Germany, not London; Franz Mesmer's training; the "Willie Lynch letter", which historians date to the twentieth century. Where a sermon line makes a false claim against a people, the lesson names it once as false, with the record, and weighs it by the Word; it never quotes the line.
2. **The scholar's name.** The opener carried Darrell's framing that Darby said what a scholar said about fifteen years earlier, and the name had been transcribed as "Michael Kaiser".

## What was measured

- "Kaiser" stood in the opener's honest note, in both copies (`prophetic-voices/darby-1.js` and the legacy entry in `prophetic-voices.js`), and in the readable export.
- The scholar Darrell means is Michael Heiser, author of *The Unseen Realm*. This repository already names him so in DR-0719 ("the teacher Michael Heiser (The Unseen Realm), an author") and in L29.

## Impact

A reader of Darby's lessons hears his message in his own words. Where his evidence was wrong, they get the record instead of a repeated error, and they are never handed a false charge against any people. The comparison Darrell draws now names the right man, so a reader who looks him up finds *The Unseen Realm*.

## Decision

1. **The corrections stay** as written in each lesson's text and honest note: his point is taught, and the detail the record contradicts is corrected narrowly, with its source. A false charge against a people is named once as false and weighed by the Word (Romans 11:18; Exodus 20:16), never quoted.
2. **It is Heiser.** "Michael Kaiser" becomes "Michael Heiser", with *The Unseen Realm* named, wherever the lessons, their export and their records carry it. The comparison itself stays marked as Darrell's framing (the opener's honest note), as the Prophetic Voices gate requires.

## Verification

- `grep -rn "Kaiser"` over the lessons and the export returns nothing. The opener's honest note reads "Carried as Darrell's framing: the comparison that he "said what Michael Heiser said ~15 years before" (Heiser is the author of The Unseen Realm)", and `prophetic-voices.test.js` (which requires the framing to be marked) passes.
- The corrections were left untouched. The only text change is that one sentence of the opener's honest note, in its two copies: the name, *The Unseen Realm* added, and "NOT independently verified and carried as" shortened to "Carried as" (the framing is still marked as Darrell's).
- **Each recording opens at his first quoted line (DR-1712).** The lessons already gave the minute and second of every quoted line; their archive.org links opened at the start. `prophetic-voices/darby.js` now passes every source through `openedAtItsMoment` (`recorded-moments.js`), so Transference opens at 8:40 (`?start=520`), and so on for all fifteen lessons. Measured against DR-1712's gate with every Darby source: 0 findings.
- The readable export (`docs/99-session-notes/2026-11-26-export-darby.md`) is regenerated from the lessons themselves: 15 lessons, about 40,000 words, "Heiser" once, "Kaiser" nowhere, every recording link timed.
