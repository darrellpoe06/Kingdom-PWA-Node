# DR-1913: Every lesson searches the whole Word before it chooses its verses

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** process
**Area:** the lesson train instruction block (the scheduled task "Gmail lesson intake"), `infra/nas-lesson-parity/fixes/verse_retrieval.py`
**Sent in by:** Darrell, 2026-12-15: does our lessons process still source the entire biblical Scriptures each time?
**Pairs with:** DR-1910, DR-0671, DR-0098, DR-1468, DR-0675

## Context

Every quoted verse is read from the whole public-domain KJV on disk (`app/public/bible/kjv`, 66 books) through `{{kjv:Ref}}` tokens and `scripts/fill-verses.mjs` (DR-1468), never typed from memory. The question is a different one: does each lesson SEARCH the whole Word for what it says on the subject before the verses are chosen?

## What was measured

- Cloud lesson trains: no search step. The writer chose the verses from its own reading; the corpus only checked and filled them.
- NAS home builder: `lesson_builder.py` fetches `gates.cited_references(teaching)` only, the references the material itself names.
- A whole-Word retrieval already exists and was used by neither: `verse_retrieval.py` (DR-0671). It returns the material's own references, their cross-references from `app/public/bible/xref` (341,902 links), then keyword matches scored across every KJV verse.
- Run from the repo root on a short stewardship text (`python3 infra/nas-lesson-parity/fixes/verse_retrieval.py < file`), it returned 24 ranked candidates with their text in 0.3 seconds, including Psalm 24:1, 1 Corinthians 10:26 and Luke 12:42.
- The train instruction block named `scripts/lesson-preflight.mjs`, which does not exist. The preflight is `scripts/lib/lesson-preflight.mjs`, and `scripts/new-lesson.mjs` runs it.

## Impact

A lesson now starts from what the whole Word says on its subject, not from the verses its writer happens to recall. This is how the Word explains the Word (DR-0098) and how DR-0675 made "all" honest for Who He Is: a stated method run over the whole corpus. It adds about a second per lesson.

## Decision

1. **The whole Word first.** Before a lesson's verses are chosen, its material is run through `verse_retrieval.py`. Every candidate is weighed, and the lesson's DR names which retrieved verses it teaches.
2. **Quotation is unchanged.** Verses are still quoted only through `{{kjv:Ref}}` tokens and `fill-verses`.
3. **The preflight path is corrected** in the instruction block: lessons start with `node scripts/new-lesson.mjs`.
4. The second lesson train received both changes mid-train at 4:50 PM Central and applies them to every lesson not yet committed; every later train carries them in its instruction block.

## Verification

The next lesson DR from the train names the verses `verse_retrieval.py` surfaced. A later gate that refuses a lesson DR without that line is the durable form. re-review: 2026-12-29.
