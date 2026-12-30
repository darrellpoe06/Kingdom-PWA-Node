# DR-2566 — Approved, on the waiting list

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2283 (how we evaluate), DR-2290 (another applicant was selected), DR-2248 (past applications come in), DR-2278 (somebody is waiting on you)

## Context

"She won't have first month's rent and deposit until the 8th... we want to be able to say approved. However, if someone comes in before that time and has the first month rent and deposit and has a good record... they would obviously get the place." And: "there are other people who previously have the link that my wife may have sent out... Will that data automatically come into the Poe Properties app? I want to make sure that we don't miss any applicants."

## What was measured

- An application had five marks. Approved meant the home was theirs; nothing said approved, and not promised.
- The form never asked when the money would be ready.
- The old Google form does not reach the app. A file from it was filed as quiet history whatever its date, so somebody who applied yesterday on the old link would have rung nobody.
- Three old forms are in the family's Drive. One still shows a Submit button.

## Decision

1. A sixth mark, Approved on the waiting list. Approve now asks whether they have the first month's rent and the deposit; not yet puts them on the list with the day.
2. One rule, told to everyone in the same words: the home goes to the first approved person who brings both. It is about the money in hand and nothing else.
3. Each home has its list, soonest day first. They have paid gives the home; the day can be changed; the rest stay approved, are texted, and can be offered another empty home.
4. The day they said is an alert until they have paid or the day changes. It stops when the home has gone.
5. The applicant's page says the rule and their day, lets them change it, and says when the home has gone. It never says to whom.
6. The application asks for the day.
7. An answer to the old form from the last 45 days comes in as new and rings. The words to put on the closed old form are there to copy.
8. No amount is kept and no money moves.

## What is kept from before, and what changes

- DR-2280 (what is blank can still be finished) and DR-2281 (papers): kept, and now open to somebody on the list too.
- DR-2319 (their phone is told when it moves): kept, and the new mark is told as well.
- DR-2392 (every mark is written down with who and when): kept, with the new mark's reason beside it.
- DR-2531 (an application brought in is the applicant's, not the landlord's): kept. Only one sent in the last weeks is no longer marked as history.

## Impact

A plain approval works as it did. The listing stays up until somebody moves in, as before.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Applications, the applicant's page, the form, the alert in both apps | done |
| Every person | Owner, a manager who may review, the applicant, another landlord, a stranger | done |
| Not in the app yet | The old form reaching the app by itself | open: closing it is Christina's or Darrell's press; re-review: 2027-01-02 |
| What was already there | Every mark, button and road in | kept |
| What could be lost | A home given twice | the list says who has it and takes the button away |
| Every road in | The alert, Applications, the applicant's own link | done |
| When it fails | It says it was not saved, and the list stays as it was | done |
| Who watches it | `approved-on-the-waiting-list.test.jsx`, `0460-approved-on-the-waiting-list-smoke.sql` | done |
| Signed in as them | Darrell, with the applicant he spoke of | open: Darrell; re-review: 2027-01-02 |

## Verification

By test as the landlord and as the applicant, and by the smoke on a full database as a stranger, another landlord and the owner.
