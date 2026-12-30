# DR-2524: The church ties its own records to the person who signs in

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (a tied choir name opens the choir's pages to that person; the office says each yes)
**Type:** build
**Area:** `infra/supabase/migrations-auto/0450-the-church-ties-its-own-records-to-the-person.sql`, `app/src/components/SameNames.jsx`, `app/src/components/WhoCame.jsx`, `app/src/lib/church-newcomers.js`
**Sent in by:** Darrell, 2026-12-29, 5:35 PM CT: "He's already got a contact and information in there. So I want all of the things to be associated with him properly."
**Pairs with:** DR-1052, DR-2451, DR-2499, DR-2508, DR-2518, DR-2523

## Context

A man in the church for a long time was shown to the office as somebody who first came that day. He had made his account in September, and his name was already on the choir's list. The app knew both and said neither.

## What was measured

- The page dated him from the first visit marked with the church app's name. Those marks began 2026-11-19, and he had not been back until that day.
- Being signed in, being in the church, and being on the choir's list were three separate records, and nothing joined them.
- The choir's and the ministries' lists keep a name and no cell or email, so DR-2508 left them out rather than guess.

## Decision

1. The page says when the account was made.
2. Beside each person, the office is shown the names on its own lists that are like theirs and tied to nobody.
3. The office presses "Yes, the same person", and that record is tied to the one account. It works for people already in the church too.
4. A name alone opens nothing, because anybody can type any name. Nobody ties themselves, and nobody ties a record that is already somebody's.
5. What was written before stays as it was. Nothing is copied and nothing is removed.

## Impact

Nobody's access changes by this landing. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: the waiting list, and the Members page for people already in | both | closed |
| Every person: office, newcomer, member | the smoke tries each | closed |
| Not in the app yet: names typed as words in an old Order of Service, a project or a meeting | they stay as words | open: which of them should open his record; re-review: 2027-01-05 |
| Not in the app yet: undoing a wrong yes | the choir director can remove the name and add it again | open: one tap to untie; re-review: 2027-01-05 |
| What was already there: claim codes, the bus list's own match by cell | untouched | closed |
| What could be lost: two people with one name | both are shown, and the office picks | closed |
| Every road in: a second sign-in of the same person | their accounts count as one | closed |
| When it fails: the yes does not go through | it says so and asks again | closed |
| Who watches it: every release | the smoke and `practice-people.mjs --only=technician` | closed |
| Signed in as them: office and the person | walked | closed |

## Verification

`0450-the-church-ties-its-own-records-smoke.sql`, `the-church-ties-its-own-records.test.jsx`, `practice-people.mjs --only=technician`.
