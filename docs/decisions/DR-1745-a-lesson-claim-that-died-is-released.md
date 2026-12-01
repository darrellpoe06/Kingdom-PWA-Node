# DR-1745: a lesson claim that died is released

**Date:** 2026-12-01
**Status:** Accepted
**Tier:** C — the lesson pipeline's largest stall, 27 rows
**Type:** orchestration
**Area:** `infra/supabase/migrations-auto/0347-a-lesson-claim-that-died-is-released.sql` (new), `scripts/lesson-claim-release-ci-smoke.sql` (new), `infra/nas-lesson-builder/lesson_builder.py`, `.github/workflows/ci.yml`
**Pairs with:** DR-0771 (0252, the alarm this completes), DR-1202 + DR-0768 (the research lane's release, the pattern), DR-1360 (the NAS owns its roads), DR-0076 §8
**Session note:** `docs/99-session-notes/2026-11-24-both-roads-shut-then-the-queue-named-its-rows.md`

## Context

Darrell, 2026-12-01, having put a link into Research: *"how long before its a
lesson... ?!!!!"*, then *"What is wrong with the pipeline?!!!!!!"*

## What was measured

Live, 2026-12-01 ~04:30Z. **86** lesson rows unpublished. Link → lesson row takes
minutes; row → written draft **9–11 min** (04:02:35 → 04:13:43). Nothing
publishes. By cause: **27 claimed and abandoned** · 26 no reason recorded · 15
older cli-local · **9 OAuth token race** · 4 weekly limit · 2 verse misquoted ·
2 builder git error · 1 repo gates only.

The 27 have been held an average of **244.7 hours** (10.2 days); oldest since
2026-10-06 21:51Z, newest 01:47:47Z the same night. The table carries **zero**
release tags, and no unpublished lesson row carries a `stale-alarm@` tag either.

**Why nothing freed them.** 0252's `lesson_inbox_stale_sweep` is an alarm, not a
release — it writes a tag and a push — and its own WHERE clause reads `AND NOT
(a.tags ? 'lesson-building')`: it excludes exactly the stuck rows. The one real
release, `Service.release_stale`, runs only on a `sweep` job, which
`listen_forever` makes at start-up, on reconnect and on SIGHUP, never on an
ordinary wake. **A correction I owe:** earlier the same night I weighted the
verse and quotation gates as the blocker; across the whole queue they are 3 rows.

## Impact

27 teachings that could never be retried are offered again, and a row that keeps
dying says so instead of looking busy for ever.

## Decision

1. **The release lives in the database** (0347), not in the builder's process, so
   no filesystem lock, `active` set or loop branch stands between a dead claim
   and its release. It rides the every-wake path the alarm already proved.
2. **90 minutes** — twice `LESSON_BUILD_MAX_SECONDS` (2700 s), so it can only
   ever take a claim nobody is holding. **At most 3 releases**, as DR-1202.
3. **Past the ceiling the row is given up, not held**: `build-failed` with a
   reason naming *held-and-never-finished* (DR-0076 §8).
4. **Untouched:** `awaiting-review`, captured, withdrawn, canary, `not-a-lesson`,
   published, and every child row naming its parent with `of:`.

## Verification

- **Proven to catch:** removing the wake call leaves `asked` empty — `[] != [(90,
  3)]`. 146 builder cases green, plus 24 in the sibling suites.
- A real-PostgreSQL smoke in CI applies 0347 twice and walks 11 fixture rows: the
  release, the no-stamp fallback, the give-up with its reason, all 8 rows that
  must be left alone, and a second call that changes nothing.
- **The number was RESERVED, not picked:** 1742–1744 were already held elsewhere.
