# DR-1763 — Describe the land into seven parts: sov105 from one word over a system design newsletter

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 105; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Reserved:** `refs/heads/reserve/dr-1763` and `refs/heads/reserve/sov105` on origin (empty-value leases), before a word was written.

## Context

Level Up Coding, *Database Sharding Clearly Explained* (dated 2026-11-06), forwarded by Darrell into the lesson lane with **one word** above it: *Lessons*. Gmail thread `1a1b1676a5e5c147`. Built 2026-12-01; sponsor block and subscribe footer removed before it reached the lane. One teaching, one lesson (DR-0610): no lesson in `app/src/lib` or `docs/decisions`, and no open `claude/lesson-*` branch, teaches database sharding; "shard" appears only in Isaiah 30:14 and the infra plan's note on splitting a model across graphics cards. Weeks 103 (#2987, boundaries) and 104 (#2994, failure containment) are pointed to once, not re-taught; service levels are left to their own week. A technical forward, so a Sovereign A.I. week by sov101's route (`scripts/sov105-fill.mjs`). **The number:** main topped at 102 with 103 and 104 in flight, so 105, and `HELD_IN_FLIGHT = [103, 104]`.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Six simpler options and their order; the cost list; best practices; "only as healthy as its most overloaded shard" | REPORTED (the newsletter) | taught as its view |
| Replication copies, sharding divides; cross-shard queries consult each shard; a growing range key loads the newest shard; modulo placement moves most keys | ESTABLISHED (DR-0100) | stated plainly |
| New INDEX rows and ledger entries placed by a mixed FNV-1a hash, never in the last 40 | MEASURED | `scripts/ai-usage-ledger.mjs:98-116`, `scripts/index-row.mjs:40` |
| FNV-1a alone: 29 of 200 adjacent at 745 rows (worst 128 at 325); mixed: worst 7 from 300 to 3000 (at 390) | MEASURED, re-run here, not copied from DR-1757 | the test recomputes it |
| Growing the table 745 to 746 rows moves 998 of 1,000 slots | MEASURED | the test recomputes it |
| Three separate Postgres databases declared, one per job; none shards, none declares a replica | FOUND | `nas-supabase/docker-compose.yml:36`, `nas-immich/docker-compose.yml:59`, `ai-orchestrator/registry/docker-compose.yml:39` |
| Size and traffic of the main database; the running NAS | NOT VERIFIED | no measurement here; the sandbox has no route to it |

The intake note said "the NAS runs one Postgres"; the files declare three, and the lesson says three. Ladder: the first dry run left youth 0.59, teen 0.57 and senior at grade 11.2; youth and teen each gained a taught paragraph (a camp sign-up table; why not shard early) and senior's long sentences were split, by hand (DR-1306). Landed: adult 2,139 prose words; shares 0.517 / 0.629 / 0.611 / 0.758; FK 1.31 < 3.67 < 3.97 < 7.81; worst overlap 0.093. 21 anchor references.

## Impact

Word first on Numbers 11:17 (they shall bear the burden with thee, that thou bear it not thyself alone) and Joshua 18:6 (the land described into seven parts, and the lots cast), quoted before any word about databases in every teaching place. Numbers 33:54 is the key and the route, Proverbs 24:27 and Luke 14:28 simple-first, Numbers 4:49 the vertical split, Joshua 17:14 the hotspot, Nehemiah 4:19-20 the cross-shard trumpet, Joshua 19:9 rebalancing, Proverbs 27:23 watching each shard, Proverbs 16:33 the bright line, 1 Corinthians 12:12 many members as one body. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. The house is taught as not sharding, with its own tail hotspot and hash clumping as the key problem met small.

## Decision

1. sov105 lands as week 105 behind the hold on 103 and 104; the strict-contiguity checks (sov52, sov58) are red by design until both land, measured: they see 1-102 and 105. Course-band baseline allFour 389 to 390 (total 555), measured on main at sov102; whichever of 103, 104 and 105 merges later re-derives on the merged tree. `sovereign-ai-class.js` ceiling 16861 to 17044, by `wc -l`.
2. FOUND, NOT CHANGED. The main database's size and traffic are not measured anywhere in the repo, so the lesson claims no limit is near. Measuring them is a NAS-side change of its own. `re-review: 2027-01-15`.

## Verification

`app/src/__tests__/sovereign-ai-sov105-verses.test.js`, 27 cases: the shared gate all empty; anchor exact both ways, neither spine verse an earlier anchor; the Word before databases in every place; simple-first, copy against piece, rows and tables, the key and the hotspot, cross-shard, rebalancing and watching each shard everywhere; replicas, the growing key and consistent hashing in the older places; fourteen verses in every place; the bright line and the Lamb of Yahweh; no DR, link, sponsor, service-level, monolith or breaker re-teaching; the tiers and re-review; the house never said to need sharding; the placement constants pinned and its three numbers re-measured; the three compose images pinned with no shard or replica. PROVEN-TO-CATCH: an altered verse word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary are each caught; a planted shard line in a compose file turned the house pin red, then reverted. Suites in the commit body.
