# DR-1707: Main green again: eighteen lessons teach the subject, and the Price title answer quotes his own words

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (lesson prose, one matcher line, one title-answer entry; no schema)
**Area:** Learn — `app/src/lib/prophetic-voices/*.js`, `app/src/lib/process-language.js`, `app/src/lib/lesson-title-answers/prophetic-voices.json`
**Pairs with:** DR-1689 (a lesson teaches the subject, not our research errand), DR-1687 (every lesson answers its title), DR-0076, DR-0107

## Context

Main went red after #2962 and every open PR failed the same two tests, so nothing merged from 2026-11-26 23:04 UTC.

## What was measured

On origin/main dc75040, 2026-11-30: (1) `lessons-carry-no-process-language` found 18 lessons outside the debt list with process language — ll346 and 17 Prophetic Voices lessons (Price, Munroe and six of his, Diop and three of his, Obenga and one of his, Williams and one of his); (2) `lesson-title-answers` found the pv-price entry quoting "sided with evil rather than the Word of God" and "Slavery could never have existed without the consent of the Church", words the upgraded opener (PV_PRICE_OPENER) no longer holds; (3) `learn-discover` found the Relationships shelf's ll347 missing from `learn-discover-index.json` (the shelf id matches the lesson file; the derived index was stale and held none of ll346-ll349, and `derive-learn-discover-index.mjs --check` reported drift).

## Impact

Main and every open PR can merge again. Readers of these 18 lessons meet the subject and its named disputes, not our errand; the Price opener's title answer quotes words the lesson actually holds.

## Decision

1. **ll346 is teaching, so the matcher learns it.** "Some people did not read the verse." is about people who misquote Scripture, not our research. TEACHING_RE gains `(some|many|those) people did not read the verse`. Proven to catch, in the test's own style: that sentence passes, and "We did not read the verse in its context before writing this." is still caught.
2. **The Prophetic Voices lessons state the record, the DR-1689 way.** 37 sentences rewritten; no doctrine and no conclusion changed. What a lesson says of a book it did not quote now names its real source (the publisher, the catalogue, Wikipedia, the Cairo record) without our errand. Disputes stay named with who holds them (Ortiz de Montellano on the melanin test; mainstream linguistics on Negro-Egyptian; historians on Sumer). Left out because they cannot be supported: the story of a Paris jury refusing Diop's Egypt thesis (pv-diop, its lesson and its honestNote).
3. **Provenance moves here, out of what the reader reads.** Not fetched or not reached as of 2026-11-26: the news reports Wikipedia cites for Munroe's crash; the Bain Town detail beyond Wikipedia; a page for the "destructive ideology" line (publisher description only); chapter lists of How a Kingdom Works, Die Empty and its pair, and Ancient Egypt and Black Africa (1992); The Most Important Person on Earth and In Pursuit of Purpose (publisher descriptions only); Munroe's dog-conditioning source; Pilate's recall date (A.D. 36 given as his figure); a lexicon check of his abad gloss; Ortiz de Montellano (1993); the full texts of The Cultural Unity of Black Africa and Civilization or Barbarism (lending-only); Obenga's later books and the February 2026 birthday reports; a university record of his biography; a Howard faculty post for Williams; a source for the Sumer epigraph.
4. **The Price entry is re-pinned to his own words in the opener:** "the Church gave its approval for slave owners to practice slavery and call themselves Christians." The debt list is untouched (shrink-only, under its ceiling).
5. **The discover index is re-derived** (`derive-learn-discover-index.mjs`, 1,040 lessons): ll346-ll349 are searchable and the shelf resolves. No shelf entry or test changed.

## Verification

On this branch: `lesson-title-answers.test.js`, `learn-discover.test.js` and `lessons-carry-no-process-language.test.js` green; `prophetic-voices.test.js` green (the Diop and Obenga honestNotes still name what is contested); Learn integrity baseline spliced for exactly pv-diop, pv-obenga, pv-williams (the edited lessons it pins); full app vitest suite, lint, `format-guard`, `record-length-guard` run before push; CI on the PR head; on merge, the deploy run on main's head (DR-0107).

- PRs #2947 and #2938 edit the same lessons and are conflicted; they are untouched here and will need a rebase onto this text.
- Several Munroe honestNotes still carry OCR / Google Books provenance the matcher does not flag; that is DR-1689's batch work, not this repair.
- `re-review: 2026-12-10` — with DR-1689's debt list.
