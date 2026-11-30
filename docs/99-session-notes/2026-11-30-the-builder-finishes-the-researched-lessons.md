# 2026-11-30: The builder finishes the researched lessons

The full account behind **DR-1710**. It closes DR-1635's open item 4: "The builder does not finish researched lessons."

## What Darrell asked

> "Fix the builder so all 8 become lessons!!!!"

## The roads tried, in the house order (DR-1159)

1. **The public census road.** From this sandbox it answered `URLError`, because the sandbox has no route to poetech.us. I dispatched `inbox-lessons-waiting.yml` instead. Run 46527083561's tailnet join failed again with "invalid key: API key does not exist", and the run fell through to the house's own census, which was 12 minutes old. That census is the BEFORE table below.
2. **`agent_inbox`, read-only.** It is in the hosted project (Supabase MCP, SELECT only). Hosted is a mirror: 4 of the 8 rows carry their build tags, and those tags hold the actual RuntimeError, OAuth and 429 sentences. Hosted `lesson_versions` is empty for November; the drafts live only on the NAS.
3. **The runner over the tailnet.** Still dead (above).

## SHOULD → ARE → GAPS (DR-0219)

**SHOULD.** DR-1635 says a researched teaching becomes a lesson. DR-0076: the gates judge a true draft and are never loosened.

**ARE.** The writer misquotes a verse it cites (`not-the-verse`). It quotes Scripture without a reference (`span-without-reference`). It writes the generic "God" in our voice. DR-1696's repair retry still did not converge. On top of that:

- The machine's own failures (a git fetch race in the shared clone, an expired sign-in, a weekly limit) were counted against the teaching.
- Each row spent its budget, and no door existed to offer it again.

**GAPS, closed here.** The editor pass, the clone lock, the machine class with backoff, and the requeue door (DR-1710 Decision 1 to 4).

## Before (2026-11-30 ~22:40Z, census run 46527083561)

| row | class | refused by | attempts |
|---|---|---|---|
| 65241324 | transient | quotation (span-without-reference) | rate-limited after 7 |
| 29d2c703 | crashed | quotation+verse+voice (adversary capitalised); RuntimeError | failed after 7 |
| 7a79db92 | crashed | quotation+verse+voice; RuntimeError | failed after 7 |
| 825019ca | crashed | quotation+verse+voice; RuntimeError | failed after 5 |
| 2e7ef925 | gates | verse (not-the-verse) | failed after 5 |
| f60ed2a5 | gates | quotation+verse+voice | failed after 5 |
| c671009b | gates | quotation+verse | failed after 5 |
| 84f74456 | rate-limited | weekly limit | rate-limited after 7 |

The whole queue is 40 rows, and the same three refusals are on nearly every one. The other 32 are not in migration 0346. Once these eight ship on the fixed builder, the next migration offers those 32 through the same door. `re-review: 2026-12-02`.

## The crash traces: the box now reports them itself

The full git line behind the 11-12 RuntimeErrors was cut off in the stored tag. Its cause is fixed and proven in CI: three builds fetching one clone at once is now impossible. No hand step is needed for what comes next (Darrell, via the coordinating session: "Sovereign ways!!!!!!"; DR-1360, the NAS initiates every road). Every crash now writes `build-trace:` into its own row, and git's own error line rides in `build-reason:`. Both can be read from `agent_inbox` like everything else above.

## Sovereign ways

The eight met a lapsed vendor sign-in and a weekly limit on the only writer the box had. The house's own Ollama is now the fallback writer. It writes only when no vendor draft came back, and every gate judges its draft the same way. `build-writer:` on each row records which writer built it.

## Evidence

- `python3 -m unittest test_lesson_builder`: 164 OK. Census suite: the new case passes. One older case fails on clean `main` too, on this sandbox's Python 3.13.
- Proven to catch: each old behaviour put back fails by name (DR-1710 Verification).
- The editor against the real corpus: 100 misquoted, unreferenced spans took 8.5 s; 95 were repaired, 0 verse faults remained, and the 5 left are verses the corpus holds in more than one place, so they were left unguessed.

## After

Recorded after the merge reaches the box: `services-sync` installs from `main`, and replay applies 0346. The census is read again, and each row's state is recorded by id.
