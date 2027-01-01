# DR-2620: A home for rent says Pending

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2566 (approved, on the waiting list), DR-1236 (one reading of a home for every door), DR-2307 (the family edits its listing)

## Context

"In the Poe Properties app, I would like for it to say pending for one of the apartments if there is someone we have approved and we're waiting on first month rent and deposit... not necessarily a name, of course, just pending, so that people who would want to try to get it in sooner than them will be motivated."

## What was measured

An approved person waiting on the money was on that home's list (DR-2566), and the listing looked the same as any other. Nobody looking could tell that the home was about to go.

## Decision

1. A home with somebody approved and on its waiting list says **Pending** on its picture, in the big picture at the top, and in the application's list of homes.
2. Under it, the rule everybody is told: the home goes to the first approved person who brings the first month's rent and the deposit, and you can still apply.
3. Never who, how many, or what day. The database hands out which home, and nothing else.
4. It turns on when somebody goes on the list, and off by itself when the home is given to somebody or nobody is left waiting.
5. The landlord is told, where they approve and on the list, that the home shows Pending.

## What is kept from before, and what changes

DR-2566 is kept: the listing stays up until somebody moves in, and the rule and the list are as they were. What changes is that the listing says so. `public_vacancies()` is not touched.

## Impact

Anybody looking for a home, signed in or not, on both front doors and in the app.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Cards, the big picture, the application form, the approval question, the waiting list | done |
| Every person | A stranger, an applicant, the landlord | done |
| Not in the app yet | The picture page made for sharing a listing does not say Pending; the page it opens does | open; re-review: 2027-01-07 |
| What was already there | Every listing, its words, its order and Apply | kept |
| What could be lost | A home already given is not called Pending, so nobody hurries for one that is gone | done |
| Every road in | The front door, a scanned card, a shared link, the first tab | done |
| When it fails | The homes show without the word | done |
| Who watches it | `a-home-says-pending.test.jsx`, `0482-a-home-says-pending-smoke.sql` | done |
| Signed in as them | Darrell, with a home that has somebody waiting | open: Darrell; re-review: 2027-01-02 |

## Verification

By test as somebody looking and as the landlord, and by the smoke on a full database as a stranger and the owner.
