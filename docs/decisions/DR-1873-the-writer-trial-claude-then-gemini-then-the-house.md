# DR-1873: The writer trial: Claude, then Gemini, then the house

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_writer.py` (writer kinds and modes), the NAS's `lesson-writers.json`
**Sent in by:** Darrell, 2026-12-15: see the outcome of one new lesson from what he already sent through the app. The first lessons are written with Claude and the house writes alone only after proofing. Then try Gemini, then local, with timeline reviews.
**Pairs with:** DR-0669, DR-1795, DR-1710, DR-0105, DR-1862, DR-0076

## Context

No lesson has been built from Darrell's app submissions since the NAS services-sync cycle stalled at 7:18 PM Central on 2026-12-08. DR-1862, in PR #3100, unsticks it. Darrell wants the writers proven one at a time, each against the same teaching and the same gates.

## What was measured

Read in the repository on 2026-12-15:

- Claude is the first writer by default (`DEFAULT_WRITERS = "cli-local,cli-ssh,api"`, DR-1795).
- A Gemini writer already exists (`GeminiApi`, kind `gemini-api`, DR-0669). It reads `/volume1/PoeTech/secrets/gemini-api-key.txt` or `GEMINI_API_KEY`. The NAS agent's service already reads a `GEMINI_API_KEY`.
- House-first exists (DR-1795): the house model writes, and Claude only mends what the gates refuse.
- Every writer receives the identical prompt. Its sha256 is checked, and a mismatched draft can never ship.
- Not measured: whether the NAS's `lesson-writers.json` enables Gemini or the house model today. It lives on the NAS only.

## Impact

No code changes with this record. It fixes the order the three writers are proven in, so a writer never takes over lessons before it has shipped one that passed every gate and Darrell has read.

## Decision

The trial runs in three phases. Each phase starts only when the one before it has shipped a proven lesson:

1. **Claude.** The default order writes the first lessons from Darrell's waiting submissions. Proof means the lesson passes every gate, merges, deploys, and Darrell has read it on poetech.us.
2. **Gemini.** In `selected` mode, Claude and Gemini write the same teaching side by side. Both versions go through every gate and are kept to compare.
3. **The house.** House-first (DR-1795), then house-only once its drafts pass the gates without a mend.

Each phase records, for every writer: whether the draft passed the gates, how many faults the gates named, the wall time, and Darrell's read. DR-0105 stands: the local model is measured before it is trusted.

## Verification

Phase 1 is proven by the lesson's PR, its deploy run, and the build report's `writer` field. Phases 2 and 3 are proven by the build reports' per-writer gate results for the same teaching.

re-review: 2026-12-17 (phase 1 shipped? then turn Gemini on), 2026-12-21 (phase 2 compared; start house-first, with DR-1795's own re-review), 2026-12-28 (phase 3 compared; decide the default order).
