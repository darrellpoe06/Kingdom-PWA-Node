# DR-1859: The lesson bell reads by the second road when the tailnet is shut

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A -- an existing read-only lane gains the fallback its sibling already has; no road, schema or secret changed
**Type:** bug fix + ways
**Area:** `.github/workflows/lesson-inbox-bell.yml`, `scripts/lesson-bell-served.sh` (new), `scripts/lesson-bell-diagnose.sh` (moved out of the YAML), `scripts/served-lesson-queue.py`, `scripts/served-heartbeat-receipt.py`, `scripts/lesson-inbox-bell.mjs`, `lesson-inbox-bell.test.js`, `a-tailnet-join-is-not-a-witness.test.js`, `infra/nas-loops/test_lesson_queue_census.py`
**Sent in by:** Darrell, 2026-12-09: the fixes we need; read the records and the evidence before reporting; we do not need the tailnet
**Pairs with:** DR-0725 (a saved lesson rings the bell), DR-1431 (the lesson intake reads by two roads), DR-1857 (the reader asks the tunnel), DR-1360 (the NAS opens every road), DR-1831, DR-0076

## Context

The NAS lesson builder rings a bell (one `repository_dispatch`, row ids only) when a lesson row is saved
or reaches a build milestone. The bell job then read the rows by joining the tailnet and running psql on
the NAS, and its verify step ended the run when the join failed. The census lane had the same shape and
was given a second road on 2026-11-12 (DR-1431): the join may fail, the house's own count is read over
the public road, and a closing step fails the run only when neither road read. The bell never got it.

## What was measured

- 8 rings between 3:17 and 5:02 AM Central on 2026-12-09 (runs 48269280698 to 48287257444) all ended at
  "Verify the tailnet actually joined". The NAS that sent them was up and reaching GitHub; the runner
  could not reach in. No comment was written, so nothing woke for a lesson a person had just saved.
- Locally, a receipt row passed through `bell_rows` and `lesson-inbox-bell.mjs --road served` produced
  `post: true` and a comment naming the row. The first draft of that comment printed "0 building on the
  NAS, 0 awaiting review, 0 shipped" for counts this road never read; it now says NOT READ.
- Proven to catch: without `road: 'served'`, a row the last comment named `waiting#b1` reads as news
  when the census names it plain `waiting`, a false ring each time the roads alternate. With it, no ring.
- Suites: `lesson-inbox-bell` and `a-tailnet-join-is-not-a-witness` green; the census suite 178 run, one
  failure that is the sandbox's Python version and predates this change.

## Impact

A lesson saved while the tailnet is shut now rings: the intake session is woken by the bell's comment
instead of the row sitting until someone looks. The bell stops ending red on a road the house does not
need. It adds no timer, no model call and no new secret; the per-day cap of 24 comments is unchanged.

## Decision

1. **The join may fail.** `continue-on-error` on the join; the verify step still asks tailscale, still
   files a dead key on the fleet's rolling entry, then writes `up=false` and goes on.
2. **NAS road first, served road second.** When the NAS rows were not read, the job asks
   `served-lesson-queue.py --rows-out`, which asks the Funnel and then the tunnel (DR-1857) and writes
   the receipt's waiting rows in the six columns the bell already parses. One parser, two roads.
3. **The road that knows less says so.** The receipt carries no tags, so the served road names waiting
   rows only. The comment states the road, prints build counts as NOT READ, and a row the last comment
   already named keeps its key so the weaker road never re-rings it.
4. **A ring nobody read fails the run.** The last step exits 1 when neither road read the rows.
5. **The heartbeat reader asks the tunnel too** (run 48308961969 read a census 12 h old over it), and `cf-tunnel-reach-probe.sh` reads whether the repository's token can see the tunnel, for the camera road.

## Verification

Six vitest cases and four Python cases added; the exempt-lanes list names the bell with its reason.
Not measured here: a live ring over the served road. It is read on the first ring after merge.

## Open

- A build milestone (building, gated, shipped) and a row newer than the census's 15-minute clock are
  not carried on the served road; the run prints how many rang unnamed. Closing it means the NAS
  publishing milestones outward (DR-1360). re-review: 2026-12-16.
