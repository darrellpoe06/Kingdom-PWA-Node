# DR-1710: The builder finishes the researched lessons

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own code, plus one data migration that appends a tag to the 40 waiting lesson rows; the gates are unchanged)
**Type:** fix
**Area:** `infra/nas-lesson-builder/lesson_gates.py` (the editor pass), `infra/nas-lesson-builder/lesson_builder.py` (clone lock, git's own error line, machine failures, backoff, the requeue door, the trace tag, the fall-through), `infra/nas-lesson-builder/lesson_writer.py` (the sovereign fallback writer), `infra/nas-loops/lesson-queue-census.py` (the door mirrored), `infra/supabase/migrations-auto/0346-every-waiting-teaching-is-offered-again.sql`, both test suites
**Sent in by:** Darrell, 2026-11-30: "Fix the builder so all 8 become lessons!!!!"
**Narrative:** `docs/99-session-notes/2026-11-30-the-builder-finishes-the-researched-lessons.md`
**Pairs with:** DR-1635 (research is always done; its open item 4), DR-1641 (the unreferenced-quote mend), DR-1670/DR-1672 (which shape of "God"), DR-1676 (MAX_ATTEMPTS 5), DR-1696 (the retry repairs), DR-1202/DR-1232 (a rate limit is a wait), DR-0210 (Yahweh in our voice, never in a quote), DR-0076, DR-0248

## Context

From 2026-11-12 on, the research lane filed eight teachings as lesson rows. All eight stalled at the NAS lesson builder. DR-1635 left this open as item 4: "The builder does not finish researched lessons." Each row had spent its whole attempt budget. Nothing in the house could offer them again, so they waited 18 days.

## What was measured

The house's own census, read over the public road (`inbox-lessons-waiting.yml` run 46527083561, 2026-11-30, about 22:40Z). The tailnet road still fails with "invalid key: API key does not exist".

| row | class | what refused it | attempts |
|---|---|---|---|
| 65241324 | transient | quotation (span-without-reference) | rate-limited after 7 |
| 29d2c703 | crashed | quotation+verse+voice (also a capitalised adversary name); RuntimeError | failed after 7 |
| 7a79db92 | crashed | quotation+verse+voice; RuntimeError | failed after 7 |
| 825019ca | crashed | quotation+verse+voice; RuntimeError | failed after 5 |
| 2e7ef925 | gates | verse (not-the-verse) | failed after 5 |
| f60ed2a5 | gates | quotation+verse+voice (generic-God-not-Yahweh) | failed after 5 |
| c671009b | gates | quotation+verse | failed after 5 |
| 84f74456 | rate-limited | weekly limit, "resets Nov 23" | rate-limited after 7 |

The hosted mirror's tags (read-only SELECT) show the rest of the causes:

- The RuntimeError on 29d2c703 and 7a79db92 came from `git -C .../repo exit 1` inside the fetch. Three builds were claimed within seven seconds and shared one clone. The stored reason held only the fetch's `[new branch]` list, so git's own error line was cut off.
- 7a79db92's next try met "OAuth session expired". 65241324 met the CLI's sign-in refresh race.
- 84f74456 spent all seven tries at a flat 30-minute cooldown, inside the same week the limit held.

The whole queue is 40 rows. `not-the-verse`, `span-without-reference` and `generic-God-not-Yahweh` are on nearly every one of them.

## Impact

- A teaching is no longer refused for a draft an editor could fix from the KJV on disk. A gate still refuses anything the corpus cannot settle: an ambiguous span, a faint echo, a paraphrase, or "the living God".
- Builds share the clone one at a time. Fetch, worktree and push wait at most 15 minutes for the lock; the writing stage is not serialised.
- The machine's own failures stop using up a teaching's attempts. The machine budget is 13 tries over about a week, and it is still a bound.
- The editor costs time: measured at 8.5 s for 100 misquoted, unreferenced spans, inside the 2,700 s build budget.

## Decision

1. **The editor runs before the gates** (`gates.edit_draft`). Each pass makes the draft true, and the same gates then judge it:
   - A Scripture span with no reference is looked up in the KJV and given its reference. If the writer's words differ from the verse, the verse's own words replace them. It runs only when one verse holds the span, or when the teaching itself cites the verse.
   - A referenced span that is not the verse (including shouted words) is replaced by the verse at that reference, verbatim. Words that share fewer than 3 of the verse's words are never overwritten. A cited range longer than 700 characters is narrowed to the verse being quoted.
   - In our voice only: "God's" becomes "Yahweh's", "our God" and a bare "God" become "Yahweh", and "God the Father" becomes "the Father". The adversary's names are lowercased. A quoted span is passed through byte for byte (DR-0210). "The God of Abraham" stands (DR-1672). "The living God" is left for the writer.
   - Backfill does not run the editor, because it measures the raw writer against a published lesson.
2. **The shared clone takes a lock** (`clone_lock`, an exclusive flock). Fetch, worktree add and remove, and push run one build at a time. `fetch --quiet` and `said_of()` keep git's own error line in the reason.
3. **The machine is not the teaching.** A git RuntimeError, an expired sign-in or a busy clone is classed `transient` and waited out, like a rate limit. The wait doubles from 30 minutes up to a day. `RATE_LIMIT_RETRIES` goes from 2 to 8, so the machine budget is 13 tries. `MAX_ATTEMPTS` stays 5 for the teaching. Budget plus lock is unchanged (DR-0248).
4. **Sovereign ways** (Darrell, 2026-11-30: "Sovereign ways!!!!!!"). The house's own Ollama is added as a fallback writer (`sovereign-ollama`). It waits out the first round and writes only when no vendor writer returned a draft: a lapsed sign-in, a limit, or nothing reachable. Its draft meets every gate exactly as any other, and `build-writer:` records which writer built each lesson. Its model is read from the house's own LLM door (`infra/nas-llm/llm_server.py`, `LLM_MODEL`) or from NAS env, never named in builder code. `LESSON_SOVEREIGN_FALLBACK=0` switches it off.
5. **The row says where it crashed.** On any crash the builder writes `build-trace:<Type> at <file>:<line> in <function> (attempt n)` into the row itself. It carries names only, never message text. The NAS reports itself, and no road has to reach in (DR-1360).
6. **The requeue door.** `build:requeued@<time>` is the lane's retry door. `failed_attempts()` and `rate_limited()` count only what comes after the newest one, and the census mirrors this. History is never deleted. Migration 0346 opens the door once for all 40 waiting rows: the eight first, then every other row the census counted. Widened before merge at Darrell's word through the coordinating session: "Every one of them deserves the fixed builder." 15 rows came by the research road and 25 by other roads, and the migration marks which. It skips any row already captured or held by a build, and it is idempotent. The 0243 trigger rings the builder on the tag change.

## Verification

- `test_lesson_builder`: 164 tests pass (140 before), including 25 new cases in `TheEditorFinishesTheDraft`, `TheMachineIsNotTheTeaching`, `TheRequeueDoor`, `SovereignWays` and `TheRowSaysWhereItCrashed`. Each editor case shows the gate refusing the raw draft and passing the edited one.
- `test_lesson_queue_census`: the new requeue case passes. One older case fails on this sandbox's Python 3.13, on clean `main` as well; CI's interpreter is older (not this change).
- Proven to catch (2026-11-30), by putting each old behaviour back:

  | old behaviour put back | failing cases |
  |---|---|
  | no clone lock | 1 |
  | no editor in the build | 1 |
  | requeue ignored | 2 |
  | the old transient pattern | 2 |
  | a flat cooldown | 2 |
  | restore any verse | 4 |
  | voice edited inside quotes | 12 |
  | guess an ambiguous verse | 1 |
  | no fall-through | 1 |
  | the house writer writing every time | 1 |
  | no trace tag | 1 |

- Two older proofs used a one-word verse drift, which the editor now repairs. They now use words that are not the verse at all, and the verse gate still refuses those. A new case proves the one-word drift ships with the editor and fails without it.
- Syntax checked for Python 3.8 (the NAS's Python, DR-0306).

**Live proof:** each of the 40 rows (the eight first) reaches `lesson-published` with a `lesson-id:`, or names why it did not. Read it on the census after the merge syncs to the box. `re-review: 2026-12-02`.
