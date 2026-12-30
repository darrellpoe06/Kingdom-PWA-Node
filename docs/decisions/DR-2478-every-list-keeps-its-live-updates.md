# DR-2478: Every list keeps its live updates

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell, 7:15 AM CT: find the problems and fix them
- **Extends:** DR-2461 (boards bring their own records)
- **Word:** Proverbs 27:23

## Context

Testing on December 27 showed a page error: a part of the screen could not start listening for changes.

## What was measured

- When two parts of a screen watch the same list, the library hands the second the first one's open channel and refuses to add to it. The second throws and hears no changes.
- About 40 places name a fixed channel.
- The same error comes from the real library in a test, and is gone with the change.

## Impact

Feedback, the office's records, and any list shown in two places at once, in every app.

## Decision

1. The app's one connection gives a second watcher of a table a channel of its own. No screen has to know.
2. A room people share by name, such as a game room, keeps its one name on every device.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Two copies of one list on a screen each ask the server for changes | agent | open: measure it, and share one where it costs; re-review: 2027-01-05 |

## Verification

`every-list-keeps-its-live-updates.test.js`, with the real library.
