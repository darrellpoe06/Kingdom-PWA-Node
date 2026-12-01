# DR-1761: How a link becomes a Word-first lesson

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** A (one lesson added to an existing course, with its own test; no gate changed)
**Type:** content
**Area:** `app/src/lib/datasystems-course-part2.js` (dsi18), `app/src/lib/datasystems-course.js` (`weeks` 17 to 18), `app/src/lib/lesson-stories.json` (two parables), `app/src/lib/learn-discover-index.json` (regenerated), `app/src/__tests__/datasystems-dsi18-how-a-link-becomes-a-lesson.test.js`
**Sent in by:** Darrell, 2026-11-30, through the coordinating session: once the builder mend landed, write one Technology lesson on how a link becomes a Word-first lesson.
**Pairs with:** DR-1710 (the builder finishes the researched lessons), DR-1360 (the NAS reports itself), DR-1443 (the NAS answers its own research items), DR-1689 (no research errand in a lesson), DR-0076, DR-0210, DR-0331

## Context

DR-1710 mended the lesson builder. It added an editor pass before the gates, a clone lock, waits for machine failures, the house's own fallback writer, a crash trace on the row, and a requeue door. Darrell asked for the whole road to be taught: the research lane, captions and then Whisper on the NAS, the writer, the editor, the verse, quote and voice gates, the house's own writer, and how the NAS reports itself. It was to be told Word first, in all five bands, with real paths where they help and nothing invented.

## Where it goes

The catalog has no course with a Technology category. The course that teaches this house's own systems is `datasystems` ("PoeTech Data Systems & Infrastructure", category Serve the House). Its dsi16 already teaches the house reporting itself. So the lesson is **dsi18**, the course's eighteenth module.

## Decision

1. **dsi18, "How a link becomes a Word-first lesson",** has five bands (child, youth, teen, senior and the adult lesson), a 13-verse KJV anchor, six quiz questions, a facilitator guide and two parables. Every fact was read off the code on main before it was written: the research lane, captions first and then the Whisper ladder, the filing row, the verses found before the writer, the editor's four passes, the gates (including the app's own band gates and the process check), the house's own writer, the machine's bounded waits, the row's own report, the census strip, and the requeue door (0347 and 0348).
2. **The standing instruction holds.** The lesson never names the road the house no longer depends on. The test refuses it by name.
3. **The facts are pinned to the files, and each pin is proven to catch.** The test runs 20 predicates over (lesson, file). Each real pair must hold. Each predicate is then run again with the lesson's fact changed or the file's fact changed, and it must say no.
4. **This branch carries 0348** (PR #3004) so the pin on it is true on this branch. Whichever PR lands first, main holds the migration once.

## Verification

- `datasystems-dsi18-how-a-link-becomes-a-lesson.test.js`: 74 pass. That is the 20 pins, their 20 proven-to-catch twins, and the verbatim sweep: 49 referenced spans, the sweep asserts at least 45, and an altered word fails it. It also covers band fullness (child 0.53, youth 0.63, teen 0.63, senior 0.66), the reading ladder (2.6, 4.3, 5.7, 7.5), differentiation (worst 0.09), the three talk-it-over directions in every band, Yahweh in our voice, no em dash, no process language, no clock time and no record id.
- The builder's own `gateDraft` (band_gates.mjs) passes the module on every gate.
