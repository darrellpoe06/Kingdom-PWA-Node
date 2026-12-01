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

The whole queue is 40 rows, and the same three refusals are on nearly every one. **Migration 0347 offers all 40**, widened before merge at Darrell's word through the coordinating session: 15 came by the research road and 25 by other roads.

### Before, all 40 (same census run)

| row | filed (UTC) | road | shape |
|---|---|---|---|
| 65241324 | 2026-11-12 12:17 | research | build-failed/transient |
| 29d2c703 | 2026-11-12 12:17 | research | build-failed/crashed |
| 7a79db92 | 2026-11-12 12:17 | research | build-failed/crashed |
| 825019ca | 2026-11-12 12:32 | research | build-failed/crashed |
| 2e7ef925 | 2026-11-12 12:32 | research | build-failed/gates |
| f60ed2a5 | 2026-11-17 03:02 | research | build-failed/gates |
| c671009b | 2026-11-17 03:32 | research | build-failed/gates |
| 84f74456 | 2026-11-19 21:02 | research | build-failed/rate-limited |
| 41ef8fcc | 2026-11-24 15:02 | research | build-failed/transient |
| 41f6dcbf | 2026-11-24 15:17 | research | build-failed/transient |
| e8b52d33 | 2026-11-24 20:02 | other | build-failed/gates |
| 944fd7fb | 2026-11-24 20:02 | other | build-failed/gates |
| 6b429c46 | 2026-11-24 20:02 | other | build-failed/gates |
| ad648f0d | 2026-11-24 20:02 | other | build-failed/gates |
| c0a1a608 | 2026-11-24 20:17 | other | build-failed/gates |
| 3baaa5cc | 2026-11-24 20:17 | other | build-failed/gates |
| 82b63cfc | 2026-11-24 20:17 | other | build-failed/gates |
| e440bef2 | 2026-11-24 20:17 | other | build-failed/gates |
| f1d4e8b6 | 2026-11-24 20:32 | other | build-failed/gates |
| 733c6093 | 2026-11-24 20:32 | other | build-failed/gates |
| f3ea2eb5 | 2026-11-24 20:32 | other | build-failed/gates |
| 62f378a8 | 2026-11-24 20:32 | other | build-failed/gates |
| 09ade921 | 2026-11-24 20:47 | other | build-failed/gates |
| 3b8d106b | 2026-11-24 20:47 | other | build-failed/gates |
| 185275e1 | 2026-11-24 20:47 | other | build-failed/gates |
| 1e9235c0 | 2026-11-24 20:47 | other | build-failed/gates |
| 81889981 | 2026-11-24 21:02 | other | build-failed/crashed |
| dcc8d24c | 2026-11-24 21:02 | other | build-failed/gates |
| ee6bbb9e | 2026-11-24 21:02 | other | build-failed/gates |
| a057d823 | 2026-11-24 21:02 | other | build-failed/crashed |
| 1f3fa4ad | 2026-11-24 21:17 | other | build-failed/gates |
| ebe00018 | 2026-11-24 21:17 | other | build-failed/gates |
| fca46f41 | 2026-11-24 21:17 | other | build-failed/other |
| 5e144a14 | 2026-11-26 14:47 | other | build-failed/gates |
| a981daa4 | 2026-11-27 06:03 | other | build-failed/transient |
| b103e4e2 | 2026-11-27 22:02 | research | build-failed/transient |
| af39569d | 2026-11-29 23:32 | research | build-failed/transient |
| 63e3d25d | 2026-11-29 23:32 | research | build-failed/transient |
| 60d5ad86 | 2026-11-30 06:17 | research | build-failed/rate-limited |
| ed450231 | 2026-11-30 13:32 | research | build-failed/rate-limited |

`re-review: 2026-12-02`.

## The crash traces: the box now reports them itself

The full git line behind the 11-12 RuntimeErrors was cut off in the stored tag. Its cause is fixed and proven in CI: three builds fetching one clone at once is now impossible. No hand step is needed for what comes next (Darrell, via the coordinating session: "Sovereign ways!!!!!!"; DR-1360, the NAS initiates every road). Every crash now writes `build-trace:` into its own row, and git's own error line rides in `build-reason:`. Both can be read from `agent_inbox` like everything else above.

## Sovereign ways

The eight met a lapsed vendor sign-in and a weekly limit on the only writer the box had. The house's own Ollama is now the fallback writer. It writes only when no vendor draft came back, and every gate judges its draft the same way. `build-writer:` on each row records which writer built it.

## Evidence

- `python3 -m unittest test_lesson_builder`: 164 OK. Census suite: the new case passes. One older case fails on clean `main` too, on this sandbox's Python 3.13.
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
  | the process gate left out of the verdict | 1 |
  | strict again: any pipeline mention refused (the one-note allowance gone) | 3 |
  | a process passage allowed | 2 |
  | timestamp or id clutter allowed | 2 |
  | the editor cutting the one allowed note too | 1 |
  | the old standard line ("say so in the provenance") | 1 |
  | the repo's processLanguage left out of the verdict | 1 |
- The editor against the real corpus: 100 misquoted, unreferenced spans took 8.5 s; 95 were repaired, 0 verse faults remained, and the 5 left are verses the corpus holds in more than one place, so they were left unguessed.

## After

Recorded after the merge reaches the box: `services-sync` installs from `main`, and replay applies 0347. The census is read again, and each row's state is recorded by id.

**Five more, 2026-12-01.** #2974 merged at 10:53Z (bc3b7ce). The first census after it (run 46631098059) came from a snapshot the house took at 10:34Z, before the merge, so the builder still ran code 669717a1. It counted 45 waiting rows, not 40. The five extra rows came by the research road on 2026-12-01 and spent their budgets on the old code: 0a154fb3 and 62aaeeab (transient, rate-limited after 7), and 7a3fe289, e1aff195 and becabb87 (gates, failed after 5). **Migration 0348** opens the same door for those five, with the same guards. That brings the research road to 20 of the 45.
