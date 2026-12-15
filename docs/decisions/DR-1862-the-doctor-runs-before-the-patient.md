# DR-1862: The NAS cycle runs its witnesses and its healer first, and a hung tailscale cannot spend it

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A -- the order of an existing deterministic cycle and one bounded probe; no new loop, timer, road or secret
**Type:** bug fix + ways
**Area:** `infra/nas-loops/loops/services-sync.sh`, `app/src/__tests__/the-doctor-runs-before-the-patient.test.js` (new)
**Sent in by:** Darrell, 2026-12-09: the fixes we need; things are breaking; read the evidence before reporting
**Pairs with:** DR-1859 (the heartbeat is read over the tunnel), DR-1857, DR-1653 (the tunnel), DR-1619 (the NAS says what it sees), DR-1360, DR-0076

## Context

One cron line fires `services-sync` every 15 minutes. It runs each enabled service's installer in
manifest order under a 480 s limit each, and the runner cuts the whole cycle at 600 s. The funnel
watchdog (the healer and the reporter), the tunnel rider, the heartbeat and the lesson census are
services in that list, the 19th, 20th, 31st and 32nd of 41.

## What was measured

- Over the tunnel (loops-health run 48316089542, the first reading of the house's clock by the second
  road): the last finished cycle was 2026-12-09T01:18:21Z, 7:18 PM Central on 12-08, and none in the
  758 minutes after. The census read 12 hours old in run 48308961969. The watchdog sent one report,
  at 01:33Z, saying the Tailscale backend was unreadable, and nothing since.
- The lesson builder rang the bell 8 times from 3:17 to 5:02 AM and the tunnel answered, so the NAS
  and its outbound roads were up the whole time. Only the things riding this cycle went quiet.
- In the code: 13 enabled installers call `tailscale funnel` with no timeout, the first of them 10th.
  With a backend that does not answer, the first waits out its 480 s and the next is cut at 600 s. The
  cycle then never reaches the 19th. That accounts for every reading above.
- Not measured: the NAS's own cron log. The cause is read from the code and the readings, and the proof
  is the heartbeat advancing after this merges.
- Proven to catch: the test runs the real cycle body with a `tailscale` that sleeps 60 s. Two
  installers are refused at once and the cycle ends in seconds; before the change it waited on each.

## Impact

When Tailscale hangs again, the house keeps saying so: the watchdog reports every 30 minutes, the
tunnel rider keeps the second road tended, the heartbeat and the census keep beating. The services that
do not use Tailscale at all keep being installed and repaired instead of starving behind ones that do.
The change deploys itself: the cycle's first act is the mirror pull, which comes before any installer.

## Decision

1. **Four go first, in this order:** `funnel`, `cf-tunnel`, `nas-heartbeat`, `lesson-queue-census`. They
   need nothing from the installers. The rest keep the manifest's order.
2. **One bounded question per cycle:** `tailscale status --json`, 15 s. A quick refusal (logged out,
   stopped) is an answer and changes nothing. Only a call that never returns counts as hung.
3. **When hung, installers get an immediate refusal** through a `tailscale` placed first on their
   PATH for that cycle (each finds the binary with `command -v` first), and say so in their own output.
4. **The watchdog is never handed the refusal.** It bounds its own calls and must reach the real binary.

## Verification

Five cases in the new test; the four names are pinned against the real manifest so a renamed service
cannot silently lose its place. The existing services-sync suites pass unchanged.

## Open

- Why Tailscale stopped answering, and why the watchdog's one package restart returned 1, is still not
  read: the next watchdog report carries it. re-review: 2026-12-10.
- The 13 installers still carry unbounded calls; bounding each at its source is the durable form. re-review: 2026-12-23.
