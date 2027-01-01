# DR-1933: The right tower rests for the Sunday service

- **Status:** superseded by DR-2632, then DR-2653
- **Date:** 2026-12-15
- **Decided by:** Darrell

## Context

The RIGHT tower (`livestream-main-pc`, `tower-right`) carries the Sunday livestream. DR-0012 gives a person's use
of a card absolute priority. DR-1903 keeps both towers up as lesson writers, and DR-1920 gives each tower one
seat. Darrell, 2026-12-15: the right tower is off limits "only on Sundays for two hours", and then gave the
window himself: Sunday 10:00 AM to 1:00 PM America/Chicago, "so it doesn't interfere with live services".

## What was measured

- 2026-12-16 UTC: `tower-right` answered the NAS in 0.07 s and holds the lesson model. The builder asked it for
  eight builds that night with no guard of any kind beyond the streaming hold file.
- On that box OBS holds 2,699 MiB of the 12,282 MiB card all week, so the model spills to CPU more than on the
  left. Of its eight builds, six ended in an HTTP 500 and two were gate-refused; none published.
- The NAS runs Python 3.8, which has no zone database.

## Impact

Without a rule, a queued teaching on a Sunday morning loads a 9 GB model onto the card that is encoding the
service.

## Decision

1. `SERVICE_REST` names `tower-right`: Sunday, 10:00 to 13:00 by the wall clock in America/Chicago.
2. Inside the window the tower is not asked at all: its probe returns before any request, so it holds no seat,
   and a lesson already in progress on it stops at its next part.
3. Outside the window it is a seat like the left tower. `keep_alive` stays 0 and the streaming hold stands.
4. Chicago's clock is computed in code from the United States daylight rule (second Sunday of March to first
   Sunday of November).
5. The status reports it under the existing cause `stream-hold`, which the census, the database and the app
   already carry as held back for a live service.

## Verification

- `test_PROVEN_TO_CATCH_the_right_tower_is_not_asked_during_the_sunday_service`: both edges of the window in
  standard and in daylight time, the Saturday and the Monday, both daylight changeovers, no request sent
  inside the window, and the left tower untouched.
- The computed Chicago clock matched the system's zone database at the time of the change.
- 321 builder tests pass.
- Not yet proven: the first live Sunday, 2026-12-20. re-review: 2026-12-21, on that morning's build records.
