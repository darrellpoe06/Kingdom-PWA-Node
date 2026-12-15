# DR-1858: The bell rides the road it reports — so the worst fault is the one it cannot ring for

**Date:** 2026-12-09
**Status:** Accepted
**Tier:** A (one test block + this record; no workflow line, no schema, no surface)
**Type:** orchestration (a Ways review of our own alarm, DR-0108)
**Area:** `scripts/ops-announce.mjs` (the ring), `app/src/__tests__/a-dead-bell-says-so.test.js` (the pin), `.github/workflows/site-health.yml:234-295` (the probe that already says it)
**Pairs with:** DR-0970 (a dead bell says so), DR-1110 (a 200 is not a ring), DR-0975 (nothing turns green), DR-0107 (a down site is the worst outcome), DR-0125 (the site has its own witness), DR-1360 / DR-1828 (what the NAS publishes is the road)
**Session note:** `docs/99-session-notes/2026-12-09-the-bell-could-not-ring-for-eleven-hours.md`

## Context

The public Funnel went dark at 01:44 UTC on 2026-12-09 (#3070) and the app's own auth backend has answered HTTP 502 ever since — nobody can sign in, and as this is written the fault is still live. The detector worked perfectly throughout: it filed every fault on the ledger and said, in its own words, that the phone alarm did not ring. This record is not about a broken detector. It is about what the detector proved over five days: the bell's one road is the same road that is down.

## What was measured

| what | measured |
| --- | --- |
| alarms raised on #3081 | 14, from 2026-12-09T05:15:54Z to 2026-12-14T10:24:00Z, each `🆕 A FAULT NOT ALREADY ON RECORD: SIGN-IN IS DOWN — poetech.us/sb returned HTTP 502` (28 receipts on the issue: one alarm and one bell line apiece) |
| bells rung | 0 of 14. Every bell receipt identical, five days apart: `⚠️ The phone alarm did not ring. the announce relay could not be reached (fetch failed).` |
| the bell's roads | exactly ONE — `RELAY_URL = https://poetech.tail5a2f35.ts.net/announce/ops-announce` (`scripts/ops-announce.mjs:57`); `ring()` makes a single `fetch` and classifies, with no fallback (`:153-171`) |
| the chain behind it | Funnel mount `/announce` → `poetech-announce.service` on `127.0.0.1:8796` → the **sovereign** ntfy container on `127.0.0.1:8081`, topic pinned server-side (`infra/nas-announce/announce_server.py:72-77`). Every link is on the one box behind the one Funnel |
| third-party road in the chain | none. The sovereign bell deliberately REPLACED one (`announce_server.py:6`) |
| the road that did survive | the GitHub incident ledger — all 10 receipts on #3081 landed. Whether GitHub's own phone notification reaches Darrell is a setting on his account and was NOT verified from here |
| the probe already knew | `site-health.yml:259` warns `While this is true every alarm raised reaches nobody` — knowing is not a second road |
| elapsed, unrung | 5d 8h 40m from 01:44 on 2026-12-09 to the 10:24 reading on 2026-12-14, and still running |

## Decision

1. **Recorded as a shared fate, not a bug.** Sovereignty end to end is the design (DR-1360); its cost is that the alarm dies with the thing it reports. Stated plainly rather than filed as a defect.
2. **Pinned by test, so a second road cannot appear silently.** `ring()` is asserted to make exactly one request, to the Funnel host, and today's receipt is reproduced verbatim from the measured transport failure. The day a fallback is added the pin fails and this record is updated with it.
3. **No third-party bell is built here.** The only road that survives a dark Funnel is one off the box, which trades the sovereignty this bell was built to win, and a shared ntfy topic is a value whose leak lets a stranger buzz the family's phones. That is the Governor's call, not a session's. **Default recommendation: do not add one** — make the surviving road louder instead.
4. **The one ask, smallest possible.** Darrell confirms GitHub mobile notifications for this repository's issues are on. That is the out-of-band alarm we already have, and it is the only part of this I cannot measure.
5. `re-review: 2026-12-21` — count the week's alarms and how many reached a phone. If a Funnel-dark hour recurs and the ledger was again the only witness, item 3 goes to the Governor as a decision rather than a recommendation.

## Impact

The team stops assuming an alarm was raised means an alarm was heard. For the one fault class that matters most — the whole public road dark — the honest expectation is now written down: the ledger is the witness, the phone is not. The measurement behind it is a sign-in outage that has run more than five days with fourteen alarms raised and not one of them heard, which is exactly how long a fault can last when the only thing that would interrupt a person rides the thing that broke.

## Verification

`app/src/__tests__/a-dead-bell-says-so.test.js` — `the bell rides the road it reports (DR-1858)`: the one-road host, the single-request pin, and the verbatim receipt. Proven to catch: adding a one-line fallback POST to `ring()`'s catch made the single-request case fail — `expected "spy" to be called 1 times, but got 2 times` — and the patch was reverted and the tree confirmed clean. 24 cases in the file, all green.
