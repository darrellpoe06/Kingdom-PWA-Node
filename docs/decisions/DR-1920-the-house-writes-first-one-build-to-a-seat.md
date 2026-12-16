# DR-1920: The house writes first, and one build takes one seat

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A (the NAS lesson builder's own listener; no writer configuration, gate or floor changes)
**Type:** orchestration
**Area:** `infra/nas-lesson-builder/lesson_builder.py` (`house_seats`, `seat_locked`, `Service.house_seats_free`, `Service.consider`, `listen_forever`)
**Sent in by:** Darrell, 2026-12-15: "make the tower write lessons first, not Claude"; "it should take care of the requests for lessons" with input only from him
**Pairs with:** DR-1914 (the decision this carries into code), DR-1901, DR-1893, DR-1795, DR-1829, DR-0012, DR-0076

## Context

DR-1914 decided that the house starts one build per free seat. Its pull request (3153) merged the record, the index row and a workflow, and no builder code: `house_seats_free` is on no branch. So the stampede it describes was still live, and a second fault sat beside it.

## What was measured

Read off the NAS on 2026-12-16, 00:20 to 00:45 UTC (2026-12-15 evening, Central):

- Nine of the newest build records read `transient: tower-left is still writing another lesson` after a 1,200 s wait, then a vendor call (`HTTP Error 503`, an unreadable reply, or a gate refusal). None published.
- The vendor pause ended at 00:33 UTC. In the next 15 minutes four builds ran in the Governor's `all-at-once` mode. Each called `cli-local` (Claude) for 235 to 471 s. None published.
- House-first was reached only through the vendor pause or a row tag. With the vendor answering, the tower was one writer among several and Claude was called on every row.
- The live writer list holds `tower-right` (cause `timed-out`, never answering). It is the stream box (DR-0012). It was not added here and is not counted as a seat.
- After a build ended, the next sweep came on the installer's signal, up to 15 minutes later.

## Decision

1. While a tower is here (answering, or busy writing a lesson), every build is house-first: the tower writes, the others only mend what the gates refuse. `LESSON_HOUSE_FIRST=0` on the NAS is the stop-path back to the Governor's mode.
2. A seat is one house writer that is here. `house_seats_free()` is the seats nobody's lock holds, less the house builds already started that hold no seat yet. `consider()` starts no more house-first builds than that.
3. A row with no seat is not claimed, gets no failure mark and costs no vendor call. It keeps its place in the queue.
4. A house build's end is the trigger for the next row (DR-1829: a trigger, not a counter). While one runs, the listen loop looks again every 15 s.
5. `keep_alive: 0`, the tower's one-lesson lock, the streaming hold and the 1,200 s wait of DR-1901 are unchanged. With no tower here, the Governor's mode runs as before.

## Impact

One tower writes about two lessons an hour, so a long queue drains slowly and at no vendor cost. A row no longer spends twenty minutes and a failed attempt on a seat it could not win.

## Not covered

- When no tower answers (the church is streaming, or the tower is off), builds still run in the Governor's mode, and that mode calls Claude. Whether those rows should wait instead is Darrell's call. re-review: 2026-12-18.
- A tower lesson the gates refuse is still handed to the menders, and a mender may be Claude.
- `tower-right` stays in the writer list on the NAS (`lesson-writers.json` is not changed here).

## Verification

- `test_lesson_builder.py`: one free tower and four waiting rows start one build, paused or not; the three others are not claimed and not marked; the build's end sets the trigger and the next look starts one more. Two free towers start two. A held seat starts nothing and calls no vendor. A tower that does not answer is no seat. With the switch off or no tower here, all four start in the Governor's mode.
- Proven to catch: with `house_seats_free` returning 99 the first two tests fail.
- 293 builder and staged tests pass; the files parse as Python 3.8.
- After merge the NAS takes the code on its own clock. The build records are then read again: "still writing another lesson" and `cli-local` must stop appearing while the tower is here. That read is reported.
