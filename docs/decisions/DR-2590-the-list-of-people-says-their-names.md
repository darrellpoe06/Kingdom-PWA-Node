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
2. A name an owner wrote stays as the owner wrote it.
3. Somebody who never gave a name still shows by their sign-in name, so they can be found and named.
4. The seat itself takes the name the person gave, today and whenever they give one later. The bus, every ministry and the choir follow the seat (DR-2457). Added the same morning: he put himself on a team and it still said his sign-in name, because a team keeps its own copy.
5. The ministry's card shows a change to who leads as soon as it is saved, with the picture. It used to need a refresh.

## Impact

People are found by the name others call them.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every ministry's team, the bus team, Access, Members | done |
| Every person | An owner or administrator reads the list; nobody else does, as before | done |
| Not in the app yet | Asking a person for their name the first time they come in with none | open; re-review: 2027-01-07 |
| What was already there | Names an owner wrote, titles | kept |
| What could be lost | Nothing: a sign-in name gives way to a given name; jobs and titles stay | done |
| Every road in | The one function every list reads, and the seat every team copies | done |
| When it fails | The sign-in name is shown, as before | done |
| Who watches it | `0470-the-list-says-names-smoke.sql`, `0471-a-real-name-on-every-list-smoke.sql` | done |
| Signed in as them | His own list | open: Darrell; re-review: 2027-01-02 |

## Verification

The smoke reads the list as an owner and as a member, with a name given, a name written by an owner, and no name at all. The second smoke failed before 0471 and passes after it: a name given later reaches the seat and the team, with the title and job kept.
