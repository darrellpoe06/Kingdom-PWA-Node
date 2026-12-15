# 2026-12-09 — The bell could not ring for eleven hours, and said so five times

Working note behind **DR-1858**. The record holds the decision; this holds the walk.

## What happened, in order

| UTC | what |
| --- | --- |
| 01:44 | `#3070` opened — *The public Funnel is dark or short a mount*. |
| 03:21 | First site-health failure of the day (run 48220211248). |
| 04:38 | `#3092` opened — *Loops on the services-sync clock are dark*. |
| 05:15 | `#3081` takes its first `SIGN-IN IS DOWN` receipt — `poetech.us/sb` HTTP 502 — and, one second later, `⚠️ The phone alarm did not ring.` |
| 07:41 · 08:52 · 12:22 · 12:57 | the same pair, four more times. |

Five alarms. Five silent bells. Nobody can sign in, and the phone that exists to say so never buzzed.

**Updated 2026-12-14.** The fault did not end that day. It is still live: the probe has now filed **fourteen** `SIGN-IN IS DOWN` alarms on `#3081`, the last at 10:24 UTC on 2026-12-14, and the bell failed on every one of them with the same `fetch failed`. Five days, eight hours, forty minutes and counting. The eleven hours in this note's title was only the first day of it, and the record carries the current numbers.

## The thing worth seeing

My first instinct was to call this a hole in the alarm. It is not. `ops-announce.mjs` behaved exactly as DR-0970 and DR-1110 built it to: it tried, it failed, it refused to call a dead bell a rung one, and it wrote the reason in words a steward can read. Every link in the chain is sovereign by deliberate design —

```
Funnel /announce  ->  poetech-announce.service (127.0.0.1:8796)  ->  ntfy container (127.0.0.1:8081), topic pinned
```

— and `announce_server.py:6` says out loud that this *replaced* a third-party path. That is the whole point of it.

But every one of those links sits on the one box behind the one Funnel. So the alarm and the thing the alarm reports share a single fate. For the ordinary faults — a mount missing, a service stopped, a token revoked — the bell rings fine, because the road is up and only the thing behind it is broken. For the one fault that matters most, the whole public road dark, the bell is structurally mute. Sovereignty bought us that, and it is worth what it cost; the honest move is to write the cost down rather than keep being surprised by it.

The probe already half-knew. `site-health.yml:259` has carried the sentence *"While this is true every alarm raised reaches nobody"* since the bell work landed. Knowing is not a second road.

## Why nothing else got built

The obvious fix is a fallback road off the box. Every version of it trades the sovereignty the bell was built to win, and the cheap version — a public ntfy topic — is a shared secret whose leak lets a stranger buzz the family's phones at 3am. That is a Governor's call about an external dependency, not a session's, so DR-1858 carries it as a recommendation (**don't**) with a dated re-review instead of shipping it.

The second candidate, web push through `app/functions/api/push-send.js` on Cloudflare, looked promising for about ten minutes: it rides Cloudflare, not the Funnel. Then I read it. It reads subscriber rows out of `env.SUPABASE_URL`, and the served app's auth backend is `poetech.us/sb` — sovereign, through the same Funnel, the thing returning 502 all day. Whether the Pages Function's own `SUPABASE_URL` points at the sovereign road or the hosted project is a value I cannot read from a sandbox with no route to the site. So that premise is unverified and I did not build on it. Named in the record, not assumed.

## What survived

The GitHub ledger. All ten receipts on `#3081` landed; the downtime is queryable; DR-0975's throttle did not swallow it. That is the out-of-band witness, and today it was the only one. The single fact I could not measure is whether GitHub's own phone notification actually reaches Darrell — that is a setting on his account, so it is the one ask in the record, and the smallest one I could make it.

## The measurement I nearly got wrong

I first wrote "26 cases in the file" from `grep -c "it("`. Vitest counts 24. The grep was matching substrings inside other calls. Corrected the record to the measured number before it shipped — a count from the wrong instrument is the thing DR-0076 §4 is about.

## Still open, unrelated to this record

- `inbox-lessons-waiting.yml` has failed every run since 03:49 (12:04 the latest), so no lesson row can be read while the road is dark. The hourly intake lane has had nothing to do since.
- `#3026` keeps its `hold` label, awaiting the ruling on `the living God` / `almighty God` in our own voice.
- The Funnel still needs a hand on the box, now five days on: `sudo /var/packages/Tailscale/target/bin/tailscale funnel status`, then `sudo synopkg restart Tailscale`.
- `inbox-lessons-waiting.yml` has not been dispatched since 13:08 on 2026-12-09, so no lesson row has been read in five days either. The intake lane is not broken; it is starved, because its road is the one that is down.
