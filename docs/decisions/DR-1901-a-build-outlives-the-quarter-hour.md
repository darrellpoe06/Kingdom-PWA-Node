# DR-1901: A build outlives the quarter hour

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own installer and code; no gate, floor or writer configuration changes)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/install.sh` (`service_follows_code`), `lesson_builder.py` (`child`), `lesson_writer.py` (`OllamaTower.transmit`, `write_in_parts`), `test_lesson_staged.py`
**Sent in by:** Darrell, 2026-12-15: "making sure it works end to end until we have it processing with input only from me"
**Pairs with:** DR-1893 (the tower writes in parts; this is what its first live run found), DR-1796, DR-1795, DR-0012, DR-0076

## Context

DR-1893 merged as `99f26dec` and the builder restarted on it at 19:01:33 UTC. Three builds began at 19:01:41. The proof on the box was to be one row written by `tower-left` in parts. It did not come, for two reasons the tests could not see.

## What was measured

| what | measured |
| --- | --- |
| every build in flight ended at once | `journalctl -u poetech-lesson-builder`: `Exception in thread` at **12:46:37-39** and again at **13:16:31-32** local, each inside the 15-minute `services-sync` cycle; the 13:01 cycle restarted the service instead |
| the cause | `install.sh` ran `systemctl kill -s HUP poetech-lesson-builder` each cycle. With no `--kill-who`, systemd signals every process in the unit, the builds included; a build has no handler, so a hang-up ends it |
| who it hurt | any build still running at the next cycle. A tower lesson in parts takes 958 to 1,364 s (DR-1893), so it crosses a cycle every time and could never finish. In place since 2026-12-01 (`775dc829`) |
| the second fault | of the three builds, one took the tower; the other two each recorded `transient: tower-left is still writing another lesson` after 5 s and went to Gemini, whose drafts the gates refused. All three had probed the tower while it was free |
| after the kill | the three job threads wrote their failure tags on one database connection at once and each raised `pg8000 InterfaceError: network error`; the rows kept `lesson-building` |

## Decision

1. **The installer's hang-up reaches the listener only:** `systemctl kill --kill-who=main -s HUP`. The listener's sweep is unchanged.
2. **A build ignores a hang-up.** `child()` sets `SIGHUP` to ignored before it reads anything, so no future caller can end a build this way.
3. **A build that loses the race for the tower waits its turn.** When the lock is not won after the probe said the tower was free, the tower is marked busy, which is what `house_ladder` already reads to wait on it before asking anything else. Both the one-prompt and the parts path.
4. **The parts are written inside what the build has left.** The time spent waiting for the tower comes out of the parts budget (the build's 2,700 s, less the wait, less 300 s for the gates), so a build that waited is stopped by name and never killed at the wall.

## Impact

A tower lesson can now run its 16 to 25 minutes on the live box. With one tower, builds queued together are written one after another instead of two of every three going to a vendor.

## Not covered

- The job threads share one database connection; three failures at once broke it. With builds no longer dying together the path is not exercised, but it is not fixed. `re-review: 2026-12-22`.
- A third build queued behind two long lessons can run out of budget while it waits and is then stopped by name. One tower writes about three lessons an hour. `re-review: 2027-01-15`.

## Verification

`python3 -m unittest test_lesson_builder test_lesson_staged`: 284 pass. Four new cases, each proven to catch: the installer's line names `--kill-who=main`; `child()` leaves `SIGHUP` ignored; a build that loses the race waits and the vendor is never asked (fails with the busy mark removed, run once to see it); a build with no time left is stopped at its budget before any call.
