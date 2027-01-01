# DR-2653: A stream comes first, and the house sees it by itself

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (every road to a church computer; no person’s screen changes)
- **Type:** infrastructure
**Area:** `infra/gpu-scheduler/live_eye.py`, `test_live_eye.py`, `service_hold.py`, the lesson writer, the lesson voice, the voice road, the research road, the Monday scan, the Scribe
**Asked for by:** Darrell, in the build channel, 2027-01-01, 11:54 AM to 12:18 PM Central.
**Pairs with:** DR-0012 (the decision this finally builds), DR-1933, DR-1796, DR-2633; supersedes DR-2632

## Context

DR-0012 decided on 2026-06-09 that our AI gives up the card the moment live work is on, seen by the machine itself. That was never built. What was built was a switch a person sets, a Sunday rule (DR-1933), then a ban (DR-2632). Darrell: "no matter what we had, we could tell when"; "We’re only measuring when the stream is happening specifically, using OBS"; and of the ban, "We’re not going to be wasting that tower’s resources."

## What was measured

- OBS on the livestream computer answers the house’s question, are you streaming, in under 0.2 seconds, five times of five. Our channel’s page answers in 0.6.
- The channel look said live for four channels that were, and no stream for ours, which was not.
- Two other roads (the Monday scan and the research road) also listed the livestream computer. DR-2632 said the lesson writer was the only one. That was wrong.
- The left computer’s AI had been off since about 2026-12-30: Windows was set to stop it after 72 hours.

## Decision

1. **One question, two looks:** OBS itself, and our own channel. A yes from either is a yes. OBS left open, a full card, or a presentation on the wall is not a stream.
2. **Every road asks it** before it starts and every second while it works. Its line is cut when a stream starts, and the card is let go. Ten quiet minutes later the work comes back by itself.
3. **Neither look could be made: the answer is no.**
4. **No computer is banned.** Both towers write lessons. DR-2632 is superseded: Darrell said never "while we have a service", and it was written down as never.
5. **The calendar (DR-2633) stays as the second guard,** and a closed day, a holiday, or anything with no hour holds nothing: "when the stream is happening... that’s the only time."
6. No AI is in it.

## Impact

The towers work whenever nothing is streaming, and a stream nobody scheduled is as safe as a Sunday.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The house and both church computers | done |
| Every person | The media team, and everybody watching | done |
| Not in the app yet | The livestream computer’s AI is off, and the house’s key is not on that computer yet: one paste there | open; re-review: 2027-01-03 |
| Not in the app yet | The left computer’s AI runs, and its Windows firewall still turns the house away | open; re-review: 2027-01-02 |
| Not in the app yet | The model is too big beside an open OBS (2.7 GB): eight builds and then seven finished nothing there. One that fits the room | open; re-review: 2027-01-04 |
| Not in the app yet | The research road’s search half and a Whisper job already started are checked before, not cut in the middle | open; re-review: 2027-01-08 |
| Not in the app yet | A stream seen with nothing on the calendar is put on the calendar | open; re-review: 2027-01-05 |
| What was already there | The calendar hold, the lock, one lesson at a time | kept |
| What could be lost | Nothing | done |
| Every road in | Lessons, voice, research, Scribe, the Monday scan; a test fails when a new road forgets | done |
| When it fails | Our work stays off | done |
| Who watches it | `test_live_eye.py`, and a look every 15 minutes in the service-hold ledger | done |
| Signed in as them | The media team, at the next stream | open; re-review: 2027-01-03 |

## Verification

`live_eye.py --selftest` and `test_live_eye.py` on the NAS’s Python 3.8: a pretend OBS spoken to in its own language, and a stream that starts in the middle of a job, cut in under 4 seconds. Run on the house server before this merged.
