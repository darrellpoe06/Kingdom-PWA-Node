# DR-1912 — The description of the work is not the work: compare the describer to the judge, mechanically

**Status:** accepted · **Date:** 2026-12-15 · **Tier:** A (a named defect class and the check that catches it; nothing loosened)

## Context

Darrell, 2026-12-15, at the end of a long session: *"Are we using the DRs... did we find out why and what is going on? New way?"*

**Were we using the DRs?** They held every root cause we found — and three times a record was **cited from memory instead of read**, and was wrong each time (the `cited-but-unread` and `re-ask-permission` hooks caught them). Reading was what found the causes:

| record, read | what it showed |
| --- | --- |
| **DR-0108** | *a stated "can't" is an unverified premise to challenge.* Three logs saying the tailnet key was dead were read as a closed road; a job inside the house had been reaching the NAS keyless all morning (DR-1904) |
| **DR-0012** | does **not** forbid a writer on the presenter tower. The 4070 *"lives in Darrell's creative workstation"*, is *"shared with creative production"*, and the conflict is solved by **preemption** — `OLLAMA_KEEP_ALIVE=0`, yielding in ~1 s. A question was put to the Governor that the record had already answered |
| **DR-0733 + DR-0795** | the talk-together rule lives in **three places that must agree**, one of them the writer's own prompt. DR-0795 tightened the gate and its scope list never named `lesson_writer.py`. That gap is the whole 33-day stall (DR-1906) |
| **DR-0678** | the device registry records **no laptop**; `kingdom-home` is *"a home box, not a pipeline dependency"* |

The ledger works. **Reading it is the step that was skipped.**

## What was measured — one defect, six times, in one session

| # | where | the describer | mistaken for the judge |
| --- | --- | --- | --- |
| 1 | `scripts/gh-read.mjs` | a copy under another filename | loaded, ran nothing, printed nothing, **exited 0** — read as "walked the run, found no faults" |
| 2 | `scripts/pr-open-or-adopt.sh` | a **passing** test's `::error::` lines | two failure annotations on **every green CI run**, naming a fixture branch |
| 3 | `towers-stay-up.test.js` | the workflow's own header comment | assertions over the whole file were satisfied by the prose; **two broken roads passed a green suite** |
| 4 | `test_the_writer…py` | a section-finder that missed a `:`-terminated heading | swallowed the next section, so a later section's words could satisfy an assertion about this one |
| 5 | `lesson_writer.py` vs `lesson_gates.py` | the instruction given to the writer | disagreed with the judgement applied to it; **nothing compared them** for 33 days |
| 6 | the served census | a **count** (164) of a different population | read as the intake queue, which was **2** |

Six instances, six files, one shape: **the thing that DESCRIBES the work was taken as evidence ABOUT the work.** Each produced a confident green or a confident number, so none was noticed until something forced a direct read.

## Impact

DR-0975's saturation, inside out: there a witness always cries fault; here it **quotes its own explanation back as proof**. A gate, a test, a prompt and a count all failed this way in one evening, so it is not a quirk of one tool.

## Decision

**When something is both described and judged, the describer and the judge are compared by machine. Prose is never evidence about behaviour.**

1. **Assert behaviour against the executable part, never the commentary.** A test that reads a file asserts against the section that runs — in YAML, below `jobs:`; in a script, the step body — never the header that explains it. `towers-stay-up.test.js` carries this as a named `body()` helper with the reason written down.
2. **An instruction and the gate that judges it are checked against each other.** DR-1906 is the first: every gate the builder refuses on is mapped to the phrase in the prompt carrying its rule, and the prompt's own worked examples are run through the gate's own patterns. Add a gate, tell the writer, or the build fails.
3. **A tool answers by identity, not by name.** `gh-read.mjs` asks `import.meta.url`, so a renamed copy still speaks instead of exiting 0 in silence.
4. **A test may not write where a witness reads.** A passing proven-to-catch case does not emit `::error::`; the words stay, the workflow-command prefix is withheld under test.
5. **A count is not an answer when the road that produced it cannot name the rows.** An unnamed queue is an unbuildable queue, and an unread one is never empty (DR-0125, DR-1186, and §0 of the intake Way).
6. **A citation is a claim of having read.** The `cited-but-unread` hook stays, and a record named in a reply is one that was opened in that session.

## Verification

Every clause above shipped tonight with a proven-to-catch case, on the real defect rather than a fixture:

- DR-1891 follow-ons (#3139) — the renamed copy, and the passing test's annotations; proven both directions.
- DR-1903 (#3143) — the `body()` scoping; re-breaking the same three road choices caught all three, where the unscoped version had caught one.
- DR-1906 (#3148) — restoring the exact prompt live 2026-11-18 → 2026-12-15 turns 3 of 7 red.
- DR-1902 (#3140) / #3145 — count versus named rows: 164 from the census, 2 from the NAS road.

**Open, honestly:** clauses 1 and 2 are enforced where they were written, not repo-wide. Sweeping the other suites for assertions that read a whole file when they mean its behaviour is not done. `re-review: 2027-01-06` — count how many such assertions exist, and decide whether a guard is worth its own ratchet.

**Pairs with:** DR-0076 §8 (provenance; honest uncertainty) · DR-0250 (cited-but-unread) · DR-0975 (a saturated witness) · DR-0108 (challenge the stated "can't") · DR-1891 (a tolerated failure reads as success) · DR-1906 (the writer told what the gate requires) · DR-0621 (hold the hand of the process).
