# DR-1910: Lessons ride one channel, the standing lesson session

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** A
**Type:** process
**Area:** the hourly Gmail lesson intake (scheduled task "Gmail lesson intake"), the lesson train sessions
**Sent in by:** Darrell, 2026-12-15: build it so lessons queue into one session; then, the same evening: isn't this supposed to be in one channel? DRs? what process will this be, is it the new way?
**Pairs with:** DR-0312, DR-0610, DR-0669, DR-1132, DR-0111, DR-0236

## Context

Lessons reach the build from three doors: an email with the word Lesson, a row from the Research page lesson door, and the NAS lesson-mail loop that files an email as a research row. Until 2026-12-15 the intake opened one child session per lesson (25 at once on 2026-12-09), and their pull requests conflicted with each other all day.

## What was measured

- 12:49 PM Central: the first lesson train (one session, one branch, one PR) built L402-L405 as #3147. It merged as cb96989 and prove-deploy said PROVED.
- 4:30 PM Central: the intake opened a SECOND session for the second train, although the first sat idle and could have taken it. Two sessions is two channels, not the one asked for.
- No decision record held the train Way. Its only home was the scheduled task's prompt, which no reader of `docs/decisions/` sees.
- A second road builds the same rows in parallel. The NAS home builder (DR-0669) claimed 15 of the day's rows on arrival and opened #3146, #3151 and #3152 (L307-L309). At 4:30 PM all three were red on six or seven checks.
- Only the intake session holds Gmail and the Supabase reader; a child session holds neither, so the material must be handed over in the message.

## Impact

One channel gives one place to look: one conversation that carries the lessons in order, one PR open at a time, and no numbering races between sibling sessions. A long standing session compacts its own context; each train is a fresh branch, so nothing it built before is at risk.

## Decision

1. **The channel is the standing lesson session.** From this record on, the intake hands every new train to the same session with `send_message`, never `create_session`. The channel is `session_01Y64aUM1jRH8vkNGsYJL6ev` (the second train, opened 4:30 PM 2026-12-15). Only when it is failed or archived does the intake open one new session, which becomes the channel, and the scheduled task's prompt is updated to name it.
2. **One train in the channel at a time.** The gate stands as before: the channel is idle, the last train's PR is merged or closed, and no more than six `claude/lesson-*` PRs are open.
3. **Each train** keeps its own branch `claude/lesson-train-<UTC stamp>`, one PR, at most 10 teachings built in order, and pushes once. The intake session reads, claims, and lands the PR; it never builds.
4. **A large transcript is condensed by the intake** into faithful notes with the speakers' key lines quoted and timed, so one message can carry the train. The full text stays on the row's research item.
5. **The home builder is named here, not changed.** Its claimed rows ride the train when a claim is 24 hours old with no lesson on main (the stored rule). Whether it should keep claiming lesson rows at all is a separate decision. re-review: 2026-12-22.

## Verification

The next train (the first tick of 2026-12-16) is sent to `session_01Y64aUM1jRH8vkNGsYJL6ev`, and `list_sessions children=true` shows no new "Lesson train" session after this record. The scheduled task's prompt names this record and the channel from 2026-12-15 on.
