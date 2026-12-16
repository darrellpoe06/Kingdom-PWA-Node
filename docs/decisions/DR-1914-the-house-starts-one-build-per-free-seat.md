# DR-1914: The house starts one build per free seat

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** fix
**Area:** `infra/nas-lesson-builder/lesson_builder.py`
**Sent in by:** Darrell, 2026-12-15: trace the rate-limited writer and fix it; fix the broken loops; nothing stays failing or in a false state.
**Pairs with:** DR-1901, DR-1893, DR-1829, DR-1904, DR-0076

## Context

The lesson queue census on the NAS read 92 rows, every one `build-failed`, 58 of them under the
word "rate-limited", some with 19 attempts. A word that hides its cause is a false state.

## What was measured

Read off the NAS over the house runner (DR-1904), 4:42 PM Central:

- The vendor pause file was live (`episodes: 3`, until about 6:42 PM Central). The left tower was
  the one house writer answering; the right tower's writer port was shut.
- With the pause live, `consider()` started a house-first build for every eligible row at once.
- One build took the tower. The others waited 1,200 seconds for it (DR-1901). A tower lesson took
  1,278 to 1,741 seconds, longer than the wait.
- Each loser ended `transient: tower-left is still writing another lesson`, then asked the vendor
  and got `HTTP Error 503`. Six of the ten newest build records were exactly that.
- So a row's attempt count rose with no writer ever having read its seed. The count measured the
  stampede, not the row.
- Not measured: which writer set the pause, and why the census rose from 4 rows to 92 in the
  afternoon.

## Impact

A build that could not win a seat cost twenty minutes, one failed attempt on its row and one
vendor call. The tower's real output, one lesson per half hour, was buried under failures it did
not cause.

## Decision

1. `house_seats_free()` counts the house writers that answer and are free, less the house-first
   builds already started and not yet seated.
2. With the vendor paused, `consider()` starts no more house-first builds than there are free seats.
   A row without a seat is not started and gets no failure mark; the next wake takes it.
3. No counter strands a row (DR-1829). The seat is a trigger: it opens when the tower is free.
4. The vendor's limit and the waiting loser of DR-1901 are unchanged; the wait is now the rare case.

## Verification

- `test_lesson_builder.py`: one free tower and three waiting rows start one build; two free towers
  start two; a build already started on the only seat starts no second; seats counted per writer.
- Proven to catch: on the builder before this change three of those tests fail and one errors.
- All 247 builder tests pass; both files parse as Python 3.8.
- After merge the NAS pulls the code on its own clock. The builder records are read again over the
  house runner; "still writing another lesson" must stop appearing. That read is reported.
- re-review: 2026-12-17, that read, the census by stall, and the two things not measured above.
