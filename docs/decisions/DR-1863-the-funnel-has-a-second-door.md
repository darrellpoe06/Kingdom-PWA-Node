# DR-1863: The Funnel has a second door, and the Pages proxy asks it when the Funnel is dark

**Date:** 2026-12-14
**Status:** Accepted
**Tier:** B -- one new loopback service and a fallback in the shared Pages proxy; no new secret, no new public reach (every road behind it is already public through the Funnel)
**Type:** bug fix + ways
**Area:** `infra/nas-roads/` (new), `infra/nas-loops/services.json`, `app/functions/_lib/funnel-proxy.js`, `app/src/components/Cameras.jsx`, `.github/workflows/funnel-health.yml`, `.github/workflows/ci.yml`
**Sent in by:** Darrell, 2026-12-09: things are breaking (the Cameras screen: road unreachable, doors 0); and a "?" over two research links that sat waiting
**Pairs with:** DR-1862 (the cycle that installs this), DR-1653 (the tunnel), DR-1622 (a hand is the last road), DR-1828 (we do not need Tailscale), DR-1360, DR-0076

## Context

Every sovereign road (cameras, photos, the bell, research, the voices, Scribe, taxes, the house
model) goes poetech.us -> a Pages Function -> the Tailscale Funnel, which went dark about 7:33 PM
Central 2026-12-08; by morning its name no longer resolved. The second road out of the house, the Cloudflare Tunnel, carried one hostname to
one service (the database gateway), so sign-in and data lived while every other road was dark with
the house up. DR-1828 already says we do not need Tailscale; the roads still depended on it alone.

## What was measured

- cf-roads-worker run 48316334964: `Could not resolve host: poetech.tail5a2f35.ts.net`; the same
  run listed the tunnels the repository's Cloudflare token can see: 0. A tunnel hostname can be added
  only in the Cloudflare dashboard, by the account holder.
- site-health run 49264397131 (2026-12-14): `/nas-photos` and `/cams` return 502 through the Funnel,
  and the bell does not answer. Census 2026-12-14 21:12 UTC: neither road could read the queue.
- The research answerer is launched by the `research` installer in the services-sync cycle (DR-1862
  holds why that cycle stalled), so links sent after 7:18 PM Central on 12-08 were never claimed.

## Impact

Cameras, photos, the bell, research and the voices were dark for days while sign-in worked.

## Decision

1. **One loopback door** (`infra/nas-roads/roads_router.py`, 127.0.0.1:8806, stdlib only): routes by
   the Funnel's own path prefixes to the same loopback services, prefix stripped as the Funnel strips
   it, query kept, hop headers dropped, body capped at 16 MB, upstream wait 120 s; every refusal
   says why in words; logs carry no query and no header. Its routes are pinned equal to the
   watchdog's `SOVEREIGN_MOUNTS`, so a road mounted on one door and forgotten on the other fails CI.
2. **Installed by the cycle** (`services.json` entry `roads`, after `cf-tunnel`): one restart
   function on every path, a code stamp, proof at the door and THROUGH it (`/sb/auth/v1/health`
   through the door must equal the gateway asked directly). It asks Tailscale nothing.
3. **The Pages proxy asks it** (`SECOND_ORIGIN`, default `https://roads.poetech.us`, overridable by
   the Pages env var `ROADS_SECOND_ORIGIN`, off when empty) when the Funnel fetch throws or answers a
   never-reached edge code (520-523, 525-527, 530); after 502-504/524 only a read is asked again, so a
   write is never done twice. A path the door does not carry, or a dark second door, leaves the first
   answer standing; its answers carry `x-poetech-road-via: second`.
4. **The one hand step** (DR-1622, measured above): in the Cloudflare dashboard, the tunnel
   "poetech - nas" gains the public hostname `roads.poetech.us` -> `http://localhost:8806`.
5. The Cameras screen no longer tells Darrell to run commands on the NAS.

## Verification

- `infra/nas-roads/test_roads_router.py`: 12 cases (routing, boundary, query, hop headers, 413, 502
  with a reason, health, the pin to the watchdog's list); now run in CI beside the loop tests.
- `the-funnel-has-a-second-door.test.js`: 9 cases. PROVEN TO CATCH: with the fallback removed, 5 fail.
- `a-service-comes-home.test.js`: `roads` walks the Way; its witness is `funnel-health.yml`, which
  asks every door from the box, 8806 among them.
- Not measured yet: the door on the NAS (installs on the first cycle after merge, which needs
  DR-1862 live) and the hostname (exists after the dashboard step). re-review: 2026-12-21.
