# DR-2068: Research lessons credit the people who spoke; the Enoch note does not assume; selected text is readable

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (nine lessons corrected in place; one test; one CSS rule; one note reworded; one line enlarged)
**Type:** correction
**Area:** Living Lessons (credit), Older Books shelf (`older-books.js`, `OlderBooksShelf.jsx`), global text selection (`index.css`)
**Sent in by:** Darrell, 2026-12-19, from his phone, over the 1 Enoch reader and L458.
**Pairs with:** DR-2035, DR-2010, DR-1353, DR-0719, DR-0076, DR-0098, DR-1234, DR-0099

## Context

Darrell asked of L458 (Ancient African Civilizations): "Is this from me or from someone else?" It was from a video someone else made. The lesson said "Darrell's teaching" five times. Then: "We want all speakers to be credited... quality and truth. We lose credibility if you're wrong." And, to redo it "with the correct processes... not the ones omitting ownership of their words."

## What was measured

| what | measured |
| --- | --- |
| L458 trail | agent_inbox row `7a75fff6-4971-4b8c-9a19-e31e8b3e3751`, a research row whose body is one `youtu.be` link plus 13,040 words of auto-captions with no speaker named; the word "Darrell" is not in the request, the writer supplied it |
| DR-2035 | already built the right process (`source_credit`, `credit_mend`, the sent-in gate) on 2026-12-17, and corrected L453, L457, L464. It could not reach lessons already merged |
| nine more | L455, L458, L459, L460, L461, L462, L463, L465, L473 were all built 2026-12-16/17 before that fix. 44 places named him as the speaker (L460 alone 17, a USA TODAY interviewee's own story put in his mouth); L473 never named its speaker |
| credits | read from each video's own page (title and channel); a person is named as speaker only where the title names them (Dr Ben, Simon Dixon, Gerald Horne, Dr Tina Seelig), else "the speaker" with the channel in the source line |
| selection | the app had no `::selection` rule. The phone browser's pale lavender over pale Midnight text measures 1.13:1 (floor 4.5:1) |

## Impact

A reader of any of these nine lessons now sees who actually spoke, and that the house's A.I. had it wrong, with the video's title, maker and link to hear it for themselves. Selected text on a phone is readable on every theme. The Enoch page no longer tells a reader a verdict only Yahweh holds. No lesson prose beyond the attributions changed; no writer run, so no weekly limit was spent.

## Decision

1. The nine lessons are corrected through the builder's own `credit_mend`, not by hand: his name stays only where he SENT the video in; each lesson carries a short correction note and one "Source sent in for study" line with title, maker and link, the DR-2035 shape. No lesson was re-run through the writer, so no weekly limit was spent. L459 sat 4 words under the 3,500 cap and takes a shorter note.
2. `research-lessons-credit-their-speakers.test.js` pins all nine (his name nowhere as speaker, the maker and video id in the source line) and proves it catches the original fault, including after a literal `\n`, the spot `\bDarrell` misses in raw source.
3. The Enoch note no longer says the book "is not the Word". It states what the 66 say and that only Yahweh knows; every writing is tested by the Word. The DR-1234 house position is a position, not a verdict stated as fact.
4. The older-books credit line (R. H. Charles for 1 Enoch) is 13px serif, not 10px mono, and says "Text:".
5. `::selection` is set on every theme with both colours (light 12.55:1, Midnight/Night 6.25:1), house rust, never true red; pinned by `text-selection-is-readable.test.js`.

## Verification

`research-lessons-credit-their-speakers.test.js` (10), `text-selection-is-readable.test.js` (4, with the old pair measured under the floor), the lesson-wide gates (reading level, band differentiation, full levels, quotation integrity, title-in-narrative, American spelling, reader length, L284 credit, spoken-lessons-name-Darrell) all green on the final text, and the older-books shelf tests. Not run: the full suite, which exhausted this sandbox's memory; CI is the full run.

## Not done, and why

- The 1913/Clarendon citation for the Charles text is unverified against the source; it is shown as filed.
- The rest of the catalog was scanned only by pattern; spoken-by-Darrell lessons (L342, L343, L346, L347) were left alone as his own words. L307 and L308 say "spoken by Darrell" while their rows hold YouTube links; they need checking before any change. re-review: 2026-12-26.
- The builder cannot yet read a speaker's name from a transcript; it reads the video card. A speaker the title does not name is "the speaker" until the card or description names them.
- Weekly-limit burn (201 research items, 165 rate-limit failures, all-at-once rewrites) is a separate change: a per-lesson attempt cap and stop-on-429 are recommended, not built. re-review: 2026-12-26.
