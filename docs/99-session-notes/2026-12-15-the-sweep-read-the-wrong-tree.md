# 2026-12-15 — The sweep read the wrong tree, and said "unknown" about a lesson that is live

Working note behind **DR-1881**. The record holds the decision; this holds how it happened, because the sequence is the lesson.

## How I got here

Six days into the sign-in outage I told Darrell the intake lane had nothing readable. A guard flagged that as an invented boundary and told me to test it, which was the right call for the wrong reason: I had asserted "nothing readable" from **one** failed road — `inbox-lessons-waiting.yml` — without trying the second road the Routine names, the hosted Supabase connector. I had never tried it in this session.

It worked, and returned 64 rows. So I corrected myself in the other direction: the lane is not starved, there are 64 teachings waiting.

That was also wrong, and worse, because it was the direction that ships duplicates.

## The sweep that should have saved me, and nearly did not

`lesson-row-shipped-sweep.mjs` exists for exactly this: DR-1250 found the bell calling four live lessons a backlog, and DR-1270 found the connector listing 22 rows of which 20 were already shipped. Its rule is that the ledger, not the tags, is the witness both roads share.

I ran it over all 64 ids from the primary checkout. It said 33 were unknown.

One of those was `c5fc2e13`. I had, **minutes earlier in the same session**, opened DR-1852 and read the line `app lesson row c5fc2e13-4f64-4683-a285-2953b8cf7928`, and confirmed `ll396-the-ear-trieth-words-the-speaker-who-was-uninvited.js` on main. So the tool's answer and my own measurement contradicted each other on one row, and I noticed.

The cause was not the tool. `/home/user/Kingdom-PWA-Node` sits on `claude/account-backup-storage-purge-xr35o0` at `9cb22ab7f`, which predates those records; the sweep reads `docs/decisions/` from whatever tree it stands in. Re-run from a worktree at `origin/main`, seven of the 33 came back SHIPPED — DR-1835, DR-1839, DR-1846, DR-1847, DR-1849, DR-1852, DR-1856.

**This is the same mistake I had already made earlier in this session**, when I grepped the stale primary tree for the voice gate and got wrong answers, then redid it against `origin/main`. Twice in one session, from the same worktree, is the definition of something that belongs in the instrument rather than in my attention.

## Why it is the dangerous direction

DR-1270 §37 is explicit that a false UNKNOWN is worse than a false SHIPPED here: a false SHIPPED blocks a teaching nobody built, which is visible and recoverable, while a false UNKNOWN **permits rebuilding a lesson the congregation can already read**. DR-1250 measured what that costs — the NAS builder re-claiming shipped rows every hour, one on attempt 4, and the near-miss where a success would have shipped the duplicate.

Seven false unknowns is seven of those waiting to happen, and nothing in the output hinted at it. Stale `docs/decisions/` reads exactly like current `docs/decisions/`.

## What the fix does and does not do

It adds a freshness reading from one local `git ls-tree` — no network, because fetching is the caller's business and a session with no network should not be told its stale ledger is fine. Then:

- an `unknown` whose ledger is not provably current **refuses**, exit 2, naming both tree hashes and the fix;
- a `SHIPPED` is untouched, because a hit from a stale tree is still a real record and refusing to build stays safe;
- `unprovable` — no git, no `origin/main`, a bare checkout — refuses too, since "I could not check" reading as "it is fine" is the original defect restated.

## The first version of the fix was wrong, and its own test said so

I first defined freshness as *the two `docs/decisions` tree hashes are equal*. That is wrong, and wrong in the direction that stops work: a branch which **adds** a record differs from main, so it read `stale` — meaning the guard would refuse on every lesson branch, and on the very branch introducing it.

Three cases went red in the full suite, one of them the case I had written for exactly this reason: *"the live repository reads current, so the gate is not permanently refusing."* I had written the right assertion and then shipped a definition that violated it, and only the suite noticed.

The corrected reading asks the question that actually matters: **is any record main has missing here?** A record this tree adds can hide nothing. Ahead is not stale. Proven both directions now — the stale checkout refuses naming 63 missing records, and this branch, which adds DR-1881, reads current.

A second trap on the way: `git ls-tree` scopes to the working directory when run from a subdirectory, so running it from `docs/decisions` returned no names at all — and "zero records on main" would have read as "nothing missing", i.e. vacuously current, passing the whole gate on a broken read. Git now runs from the repository root, and an empty listing is `unprovable` with a case pinning it.

## And the second version was wrong too, in the opposite direction

Refusing whenever the tree was behind looked safe. Then the clean suite run went red on two cases that had nothing to do with my change — the existing clean-unknown CLI cases — because in the twenty minutes the suite took, main had moved two records ahead and my branch was now legitimately behind.

That is not a test problem. In this repository main moves hourly, so "refuse on any behind-by-anything branch" means reddening every PR intermittently, which is the cry-wolf cost P53 names and the thing DR-1270's own fix was careful to avoid.

The third version asks the precise question instead. The only unknowns a stale tree can get wrong are those named in the records it is **missing** — and `git show` can read those straight out of `origin/main` without a network call. So the gap is swept as its own small ledger, and an id unknown here but named there comes back `SHIPPED … (found only on origin/main)` with exit 1, the refuse-to-build a lane already understands.

From the 65-records-behind checkout, `c5fc2e13` now reports exactly that, naming DR-1852. The answer no longer depends on where the caller happened to be standing — which was the whole defect.

## What I did not do, and why

**I did not build any of the 26 rows the ledger does not name.** After reading DR-1270 properly rather than quoting its summary from this script's header, its Decision forbids it: *"Do not build from the hosted connector's waiting list: it is a different database."* And §47 limits a lesson body to `inbox-lesson-body.yml`, the road that is down. So my "ten teachings of real work" was void on a standing decision, not on a judgement call. I read ids and tags only; no body, from either road.

**I did not touch the stored Routine prompt**, which still tells every session the connector is an equal road "with the same query." DR-1270 §50 recommended amending exactly that line and left it to the Governor with `re-review: 2026-11-04`. That is six weeks past due, and it is the instruction that sent me down this path tonight.

## Still open

- Sign-in has answered HTTP 502 since 01:44 on 2026-12-09. `sudo /var/packages/Tailscale/target/bin/tailscale funnel status`, then `sudo synopkg restart Tailscale`.
- 38 rows the connector lists as waiting are already shipped and carry stale tags there. Correcting a tag is a state change that belongs to `inbox-lesson-tag.yml` (DR-1250 §37), on the road that is down.
