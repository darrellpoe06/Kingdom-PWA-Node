# DR-1857: The witness measures the second road before it says nobody can sign in

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A -- one read-only probe added to an existing witness; no road, schema or secret changed
**Type:** bug fix + ways
**Area:** `.github/workflows/site-health.yml`, `scripts/second-road-probe.sh` (new), `scripts/served-lesson-queue.py`, `the-witness-measures-the-second-road.test.js` (new), `infra/nas-loops/test_lesson_queue_census.py`
**Sent in by:** Darrell, 2026-12-09, after a night of hourly reports that sign-in was down: were the decision records read; the session undermined the Ways and the documentation by not reading the instructions, the history and the evidence
**Pairs with:** DR-1653 (the second road is a Cloudflare Tunnel), DR-1622 (no outside system is the only door), DR-1619 (the NAS says what it sees), DR-1054 (the witness asks the way the app asks), DR-0108, DR-0621, DR-0076

## Context

From 7:44 PM Central 2026-12-08 the Funnel was dark (issue 3070). The session watched the site witness
hourly for eleven hours, repeated its verdict that nobody can sign in, and three times handed Darrell a
Tailscale restart to run. It did not open DR-1622, DR-1653 or DR-1619. They say the Funnel is no longer
the only road, and that a hand is the last road, not the first.

## What was measured

- **The second road was armed and never asked.** `infra/nas-transport/RECORDED-STATE.md` line 57: the
  tunnel route `sb.poetech.us` was added and its token placed on 2026-11-25. Deploy run 48228113228
  built the live app with `VITE_SUPABASE_FALLBACK_URL: https://sb.poetech.us`. `sb-failover.js` sends a
  call there when the first road gives no answer or an edge gateway code.
- **No witness reads it.** `sb.poetech.us` is in no workflow but the deploy; site-health asked one road.
- **The house was alive all night.** The NAS lesson builder sent eight `lesson-waiting` dispatches
  between 3:17 AM and 5:02 AM Central (runs 48269280698 to 48287257444); only the Funnel was dark.
- **The watchdog went quiet.** One `nas-funnel-report` arrived (7:33 PM): Tailscale unreadable,
  restart rc=1. Its code reports every dark cycle; none followed. Cause not verified.
- **Not measured here:** the second road's answer. Branch run 48306304040 was still queued.

## Impact

For eleven hours the family's state was reported from one road, and Darrell was handed a keyboard step.
Whether sign-in was actually closed was never known.

## Decision

1. **The witness reads the second road from the served bundle** (never from configuration) and asks it
   the way the app does: a GET for liveness and the POST sign-in uses.
2. **Two verdicts, not one.** First road dark and second carrying: the witness says the first road is
   dark, sign-in rides the second, and names what the second does not carry (realtime, photos,
   cameras, the phone bell). Both dark: nobody can sign in, and it says what the second road answered.
3. **The failover list is the app's own.** A test holds the probe's codes equal to
   `FAILOVER_STATUSES`, so the witness cannot claim a failover the app would not make.
4. **The census reader asks the second road too** (`served-lesson-queue.py`, `ask_both`), on the same
   codes, and says which road it read. It wrote UNKNOWN all night from the Funnel alone.
5. **A flag sends the reader to the records first.** Before a second report of the same fault, the
   records on that road are read and the house's own signals are checked (DR-0108, DR-0621).

## Verification

- The probe run against stubs, five cases: first 525 and second 401 with a body gives the first-road
  verdict; second silent gives no failover; first road healthy changes nothing; no second road in the
  bundle reads `unmeasured`; a 404 on the first road is an answer and does not fail over.
- `the-witness-measures-the-second-road.test.js`: 7 of 7. Proven to catch: dropping 530 from the
  probe's list fails the parity test.
- Workflow length unchanged (1185, down-only); the witness suites pass; census suite 4 new, all pass.

**Open:** read run 48306304040 for the measured verdict (Darrell's own screen showed him signed in at
7:00 AM Central, cameras unreachable). The watchdog's silence: `re-review: 2026-12-10`.
