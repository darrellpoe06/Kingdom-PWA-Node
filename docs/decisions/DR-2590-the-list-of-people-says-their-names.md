# DR-2590 — The list of people says their names

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2473 (a person is shown by name)

## Context

Adding somebody to a ministry team, he looked for a name and found a sign-in name in its place: "What happened to her name?"

## What was measured

On the church's list, three seats held the front of a sign-in address where a name goes. DR-2473 had settled this for the rentals. The list every ministry team and Access choose from was never changed, so it still showed whatever the seat held.

## Decision

1. Where a seat has no real name, the list shows the name that person gave. This is every app's list, not only the church's.
2. A name an owner wrote stays as the owner wrote it. No row is changed.
3. Somebody who never gave a name still shows by their sign-in name, so they can be found and named.

## Impact

People are found by the name others call them.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every ministry's team, the bus team, Access, Members | done |
| Every person | An owner or administrator reads the list; nobody else does, as before | done |
| Not in the app yet | Asking a person for their name the first time they come in with none | open; re-review: 2027-01-07 |
| What was already there | Names an owner wrote, titles | kept |
| What could be lost | Nothing: only what is shown changes | done |
| Every road in | The one function every list reads | done |
| When it fails | The sign-in name is shown, as before | done |
| Who watches it | `0470-the-list-says-names-smoke.sql` | done |
| Signed in as them | His own list | open: Darrell; re-review: 2027-01-02 |

## Verification

The smoke reads the list as an owner and as a member, with a name given, a name written by an owner, and no name at all.
