# DR-1906 — The writer was never told what the gate requires, so it failed the same gate for 33 days

**Status:** accepted · **Date:** 2026-12-15 · **Tier:** A (a prompt corrected and an agreement made checkable; no gate loosened, no lesson changed)

## Context

Darrell, 2026-12-15: *"fix the talkTogether gate"* — after the lesson intake read, moved onto a house runner, named its waiting rows for the first time in six weeks and showed what had actually been happening to them.

**SHOULD.** DR-0733 (Darrell, 2026-10-01: *"Always prompt the parents to have the kids discuss this and vice versa… Friends to each other just relationships to relationships so we can all get healthy together"*) puts the rule in **three places that must agree** — its own words: the catalog test, the builder's two gate layers, *"and the writer's STANDARD prompt (the rule the writer is given before it writes)"*. DR-0795 then tightened the counting: a reader reads **one** band, so the three directions are counted in each place a reader actually meets them — the lesson prose and every band shipped.

**ARE.** DR-0795's own scope list names `talk-together.js`, the baseline, `talk-together.test.js`, `band_gates.mjs`, `lesson_gates.py`, two lessons and the builder brief. It does **not** name `lesson_writer.py`. The prompt the writer is actually given was left behind saying:

> *"Each band carries the same three sentences in its own register: the child, youth and teen bands tell the young reader to **ask a parent and tell a friend**; the senior band tells the elder to **ask the children**."*

Two of three directions for the young bands. One of three for the senior band. The **adult** band not mentioned at all. Meanwhile `places_missing_directions` walks `("lesson", "child", "youth", "teen", "adult", "senior")` and requires all three in every one.

**A writer obeying its prompt exactly produced a draft the gate had to refuse.**

## What was measured

| | |
| --- | --- |
| the two waiting lesson rows | `65241324…` and `29d2c703…`, both `created_by` Darrell's phone account, both created **2026-11-12** |
| `talkTogether` failures on them | **repeatedly from 2026-11-18 to 2026-12-15 — 33 days**, named in their own tags: `repo gates failed (talkTogether)`, `(fullLevels,talkTogether)`, `(readingLevel,talkTogether)`, `(talkTogether,processLanguage)` |
| what else those tags show | the gates working exactly as designed — `voice failed (lesson: the generic "God" in our own voice (say Yahweh))` and `voice failed (lesson: capitalises Devil)` each caught a draft breaking a binding rule |
| why nobody read any of it | the only road that names a row was shut; the public census reported a **count** (164, a different population) and no reasons |
| places the gate counts | 6 · directions required in each · 3 → **18 sentences**, against a prompt that described at most 7 |

## Impact

Unresolved: the queue looked stalled and silent while it was in fact a loop — write, refuse, retry — that could never terminate, because the instruction and the judgement disagreed and nothing compared them. DR-0733 required the three places to agree and no machine ever checked that they did; the one place that drifted was the only one a model reads.

Resolved: the writer is told what the gate requires, and the agreement is now a test rather than a hope.

## Decision

1. **The prompt states the gate's actual rule.** All three directions go in **every** place the reader reads — the full lesson and each band shipped, the adult band named with the rest — with a worked example per direction in each register, the elder named *and* addressed per DR-0795, and the cost said plainly: **two of three is a failed draft.**
2. **The gate is not loosened.** Not one pattern, floor or place changed. The defect was the instruction, not the judgement, and a gate that catches a real gap stays.
3. **The agreement is checked.** `test_the_writer_is_told_what_the_gate_requires.py` runs the prompt's **own worked examples through the gate's own patterns**. A prompt whose example would not pass is a prompt teaching the writer to fail, and it fails the build. It also requires the prompt to name every place `_TALK_PLACES` counts, so the next tightening of the gate cannot silently leave the writer behind.
4. **No lesson is edited and no draft is published here.** Both rows carry `build:claimed` and belong to the NAS lesson builder (DR-0669); this changes what it is told, and the builder writes.
5. **The general form is checked too, not just the gate that bit.** `talkTogether` drifted because a gate was tightened and the prompt was not, and nothing stopped that happening to any other gate. So **every** gate the builder refuses a draft on is mapped to the phrase in the prompt that carries its rule — `verse`, `quotation`, `voice`, `process`, `depth`, `talk_together`, `structure`, and the repo-side `fullLevels`, `readingLevel`, `differentiation`, `title`, `processLanguage`. A gate added to `lesson_gates.py` with no rule in the prompt, and no reason given for leaving it out, fails the build. **Measured while writing it: the other eleven gates were already covered** — `talkTogether` was the one that had drifted, and an earlier claim here that `differentiation` and the verdict values were missing was my own too-narrow search, corrected.

## Verification

- `test_the_writer_is_told_what_the_gate_requires.py` — 7 cases, offline, no network.
- **Proven to catch on the real defect, not a fixture:** restoring the exact prompt that was live 2026-11-18 → 2026-12-15 turns **3 of 7 red** — the adult band unnamed, "all three in every place" absent, and the two-of-three warning absent. Restored, 7/7.
- A boundary bug in the test's own section-finder was found and fixed while proving it: the heading pattern missed a `:`-terminated heading and swallowed the next section, which would have let a later section's words satisfy an assertion about this one.
- The general coverage check: 5 more cases, with two proven-to-catch — removing a gate's rule from the prompt, and adding a gate nobody told the writer about.
- Whole NAS builder suite: **321 tests, green.**

**Pairs with:** DR-0733 (the rule, and the three places that must agree) · DR-0795 (counted per band, where the reader meets them) · DR-0669 (the draft is gated with the functions CI runs) · DR-0076 §3 (proven to catch) · DR-1904 (the road that let the rows be read at all).
