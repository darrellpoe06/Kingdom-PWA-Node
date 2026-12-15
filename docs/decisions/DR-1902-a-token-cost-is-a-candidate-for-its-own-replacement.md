# DR-1902 — A token cost is a candidate for its own replacement, iteratively, until no AI is needed

**Status:** accepted · **Date:** 2026-12-15 · **Declared by:** Darrell

## Context

Darrell, 2026-12-15, seeing the weekly budget at 51% used by Tuesday evening: *"What can help our process not to hit the tokens before Monday and keep our workflows working?"* Then, sharpening twice: *"We need that to be on the tower!!!!!"* and *"If anything impacts our tokens we need to evaluate another more stable way to produce that outcome... make sense?"* — and the aim, plainly: *"Until we no longer need an AI!!!!!!!!!!! iteratively!!!!!!"*

This is not a budgeting note. It is the sovereign direction applied to the agent itself. An AI turn is the **least** stable way to produce any outcome we already understand: it is metered, it is rate-limited, it is someone else's capacity, and it re-derives the same answer every time it runs. Deterministic machinery on our own hardware is the stable way, and the repo already proves it at scale — 6,000-plus checks that switch on deterministic logic (DR-0248), the migration off n8n to sovereign Python (DR-0132), the NAS lesson builder (DR-0669).

## What was measured

| | |
| --- | --- |
| the weekly budget | 51% spent by Tuesday evening of a Monday-reset week |
| the hourly lesson-intake Routine's stored prompt | **11,500 characters**, re-sent on every firing, **24 firings a day**, whether or not one row was waiting |
| what changed in that prompt between firings | **nothing** — it is standing rules, identical every hour |
| the worst measured case | 136 firings queued into one live session; draining them measured **~33k tokens per batch of 9**, about **750k tokens** to read copies of one unchanged instruction. Nothing was built from any of them |
| what the firings produced on 2026-12-15 | **0 lessons** — 164 rows waiting, the builder on `vendor_limit: hold`, no house writer answering |

## Impact

A recurring token cost that produces a **known, repeatable** outcome is a defect, not a running cost. Left alone it compounds: it spends the budget that the genuinely novel work — the diagnosing, the building, the judgment — needs, and it fails exactly when the budget runs out, which is the moment the work matters most.

## Decision

**Every recurring token cost is a candidate for its own replacement, and the replacement is pursued iteratively until no AI is needed to produce that outcome.**

1. **Name the outcome, not the turn.** Ask what the firing/turn/prompt actually produces. If that outcome is deterministic, it belongs in code on our own hardware — the NAS, the towers, a runner — not in a model's context.
2. **A standing rule is not a prompt. It is a file.** Rules that never change are read from the repo when needed (ICM layering), never re-sent on a clock. The first application is this change: the intake Routine's 11,500-character body moves to `docs/templates/lesson-intake-way.md` and the Routine points at it.
3. **A tick that finds nothing costs nothing.** Every recurring agent task opens with the cheapest possible read, and ends **silently** when that read says there is no work. No dispatch to re-learn an unchanged answer; report a standing blocker **once**, not once an hour.
4. **Iteratively, not at once.** Each pass moves one more outcome off the model. Partial is progress; the direction is one-way.
5. **The ceiling is the goal.** "No AI needed for this outcome" is a finish line we are allowed to reach, task by task. An agent that makes itself unnecessary for a thing has done that thing right.

This does **not** relax any rule it moves. Nothing in `lesson-intake-way.md` is new; it is the same Way, kept where it is free to keep.

## Verification

- `app/src/__tests__/the-intake-way-lives-in-the-repo.test.js` — pins that the Way file exists and still carries every non-negotiable the prompt used to carry inline: never a body, the two accounts, member rows need `lesson-approved`, a named member row needs `lesson-name-ok` without `lesson-anonymous`, all four age bands, `lesson-published` only after a deploy decided by exact commit, the anon-key road never serves the body workflow, one-at-a-time dispatch, and the cheap-first-read gate.
- **Proven to catch:** removing any one of those lines from the Way file reddens its own case; a Way file that lost the cheap-first-read gate reddens too.
- Measured after: the Routine's stored prompt drops from 11,500 characters to a pointer plus the gate, with the hourly cadence Darrell declared left **unchanged** (DR-0667).

**Pairs with:** DR-0132 (off n8n to sovereign Python) · DR-0248 (deterministic logic is the protection) · DR-0669 (the NAS lesson builder) · DR-1350 (a filtered read, 74x–229x) · DR-0245 (fold discipline — every byte is paid by every session).
