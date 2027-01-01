# DR-2633 — The house knows when the church is in service

- **Status:** Accepted
- **Date:** 2027-01-01
- **Declared by:** Darrell
- **Extends:** DR-0012 (live work first), DR-2632 (the livestream computer is the service's, always)

## Context

Darrell, after the New Year's Eve service: "we were never to impact the live stream... that did not happen tonight, which undermined literally half the service. I need you to figure out what happened and make sure that never happens again."

## What was measured

- From about 6:50 PM to 11:08 PM the lesson writer worked on the livestream computer, one attempt after another. Seven attempts at three teachings are on record that evening and none finished a lesson.
- At 11:07 PM the model held 9,803 MB of that card's 12 GB, and OBS made 19 pictures a second of 30. Unloaded at 11:08, and the picture came back.
- The switch for this, `STREAMING_HOLD`, was put on by hand on 2026-07-14, was still on a month later, and was cleared on 2026-08-14. Nothing ever put it on by itself. The only rule by the clock was Sunday, 10 to 1.
- The switch went on at 11:02 PM and work went on at 11:08. Two roads write on that card. The one that redoes a lesson's people never asked about the switch.

## Decision

1. The house reads the church's own calendar every 15 minutes and sets the switch itself: from three hours before anything at the church until after it. Sunday and Wednesday are always held. There is no AI in it.
2. Not knowing is a no. A calendar that cannot be read, or has not been looked at in two hours, holds.
3. A switch left on by a person comes off after a day, so it can never again be ignored for being always on.
4. The check is at the one door every road uses to reach a card, so no road has to remember it.

## Impact

Lessons wait for services. The left tower writes again by itself when nothing is on.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The lesson writer, its redo road, and the tower pilot obey one switch | done |
| Every person | Nobody has to remember anything before a service | done |
| Not in the app yet | The Ops page does not say "held for the service" in words | open; re-review: 2027-01-08 |
| Not in the app yet | The research road obeys the switch but not an old stamp | open; re-review: 2027-01-08 |
| What was already there | The switch, the lock and the kill-switch stand | kept |
| What could be lost | Lesson hours on service days | done |
| Every road in | Calendar, weekly services, and a person's own hand | done |
| When it fails | It holds | done |
| Who watches it | `service_hold.py --selftest` replays New Year's Eve; `test_PROVEN_TO_CATCH_no_road_asks_a_held_card` | done |
| Signed in as them | The media team, this Sunday | open: Darrell; re-review: 2027-01-03 |

## Verification

By the self-test: that Thursday night is held from 7:30 PM until 2:30 AM. By the builder's tests: a held card is not asked by either road. Seen working on the house: after it lands.

**Corrected 2027-01-01, 5:58 AM.** It failed on every look from its landing at 3:31 AM: the NAS runs Python 3.8 and the file asked for a name that came in 3.11. No stamp was left, and no stamp means HELD, so our work stayed off the church’s computers. Fixed; its self-test now runs on the NAS’s own Python before any merge.

**Corrected 2027-01-01, by Darrell.** This record says what went wrong was a switch nobody set and a rule that knew only Sundays. The first cause is older: DR-0012 had already decided, on 2026-06-09, that the machine sees live work itself and our AI gives way. It was not built. DR-2653 builds it, and the calendar is the second guard.
