# DR-2632 — The livestream computer is the service's, always

- **Status:** superseded by DR-2653
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Supersedes:** DR-1933 (the right tower rests for the Sunday service)
- **Extends:** DR-0012 (live work first), DR-1796 (the towers write the lessons)

## Context

During the New Year's Eve service OBS on the livestream computer said "Encoding overloaded", then lost its panels, then would not stay open. Darrell: "supposed to never be using it while we have a service ever. You're supposed to know that it's scheduled. Get it off."

## What was measured

The lesson writer was allowed to use that computer's graphics card at any hour but Sunday 10:00 to 1:00. The service was a Thursday night, so nothing held it. At 11:07 PM OBS was making 19 pictures a second of 30, and our lesson model held 9,803 MB of that card's 12 GB. A lesson was being written on it. The hold did not end it, since a lesson stops only between its parts. At 11:08 PM the build was stopped and the model unloaded: 0 MB. Darrell, 11:11 PM: "It worked. It's off now. It seems to be running good." Whether the same model caused the earlier crashes is likely and not proven.

## Decision

1. No lesson is written on that computer, on any day. There is no list of hours to get wrong.
2. At 11:02 PM the live-service hold was set on the house, so neither tower is asked tonight. It comes off after the service, once this rule is on the house.
3. Its seat keeps its name, so what it wrote before is still told truly.
4. Before it does any other work of ours, that work reads the church's calendar first, and an answer it cannot read is a no.

## Impact

Lessons come from the left tower, the house and the cloud writer, so some wait longer. The service has its computer to itself.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The lesson builder and its status | done |
| Every person | Nobody has to remember to turn anything off before a service | done |
| Not in the app yet | The hold stops a lesson between its parts. It should end the one being written, at once | open; re-review: 2027-01-02 |
| Not in the app yet | The earlier crashes, from that computer's own records | open; re-review: 2027-01-02 |
| Not in the app yet | The left tower is asked during services unless the hold is set. It should read the calendar too | open; re-review: 2027-01-02 |
| What was already there | The Sunday rule is now every hour; the hold still stands over both | kept |
| What could be lost | One writer's share of the lessons | done |
| Every road in | The lesson writer is the only work of ours that asks that card | done |
| When it fails | The tower is not asked at all | done |
| Who watches it | `test_PROVEN_TO_CATCH_the_livestream_tower_is_never_asked` | done |
| Signed in as them | The media team, at the next service | open: Darrell; re-review: 2027-01-03 |

## Verification

By the builder's own tests: no request is sent to that computer, for a first look, for a part, or for a build that waits.

**Corrected 2027-01-01.** Darrell said that night it was "supposed to never be using it while we have a service ever." This record dropped "while we have a service" and wrote never. He did not decide that.
