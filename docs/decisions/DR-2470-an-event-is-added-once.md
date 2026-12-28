# DR-2470: A calendar event is added once, however many times it is sent

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, at 10:56 PM CT on December 27: do not wait
- **Extends:** DR-2468 (the calendar waits for the signal too), DR-1644 (every event lives on its day)
- **Word:** 1 Corinthians 14:40

## Context

A ministry leader adds events for their own unit through the church's check. That check could not tell a second try from a second event, so a leader's event could not wait for a signal.

## What was measured

On the whole database, built from its first file: the same send tried twice gave one event, and a send tried again after the office removed the event did not bring it back.

## Impact

Every ministry leader the office named, and the office.

## Decision

1. **The phone names each send.** The church answers a second try with the first one's answer, for the same person only.
2. The check on who may add an event is unchanged, and is still asked every time.
3. A leader's event made with no signal waits, shows as waiting, and goes once. So does the office's.
4. If the church's new door is not open yet, the event keeps waiting. It is not lost.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| A leader or the office adds an event with no signal | a leader's was refused; the office's could wait | closed: both wait, and each is added once |
| Taking an event off with no signal | refused | open: it still needs the signal, because the church decides whether to archive or delete; re-review: 2026-12-30 |

## Verification

`0422-an-event-is-added-once-smoke.sql` and `a-change-waits-for-the-signal.test.jsx`.
