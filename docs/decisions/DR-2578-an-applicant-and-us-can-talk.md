# DR-2578 — An applicant and us can talk before anybody moves in

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2248 (their own page), DR-2319 (told when it moves), DR-2400 (a message rings), DR-2497 (somebody not yet connected writes to us)

## Context

"Potential tenants to be able to have access enough for them to be able to check on their applications and to see and to discuss things back and forth, even before they become actual tenants. So that way we don't have to discuss things through other social media apps."

## What was measured

- An applicant's page said where they stood, took papers and answers, and had no way to write to us. We could only call or text.
- Tenants could write in the app; so could somebody signed in who says they live in a home. An applicant with no home could not.
- The way back to an application showed only inside the application form.

## Decision

1. The applicant's page holds the conversation. No account is needed.
2. The link alone does not open it, because links are forwarded. The cell number or email on the application does. The phone that applied remembers it. Ten wrong tries in an hour and it rests for the hour.
3. We answer inside Applications, where the application is. The owners and a manager given the applications may; nobody else reads it.
4. Their message rings the owners and those managers; our answer rings the phone that asked to be told. Neither says who or what on a lock screen.
5. Their message waits on us in the bell and the bar until it is answered, or marked No answer needed.
6. After a no, they read what was said and write only to answer something we wrote since. No reason for a decision is shown (DR-2290).
7. Nothing said is written over. Deleting the application for good takes it too (DR-2392).
8. The way back stands on the front page and on the signed-in page, only for somebody who sent one.

## What is kept from before, and what changes

- DR-2319 (told when it moves, no account): kept. Its words now say they are told when we write too, and an approved person may still ask to be told.
- DR-2566 (approved, on the waiting list): kept. A phone may ask to be told while waiting, being reviewed or on the list, as it wrote; approved is added to that and nothing is taken away.
- DR-2487 (the owner chooses who sees the one inbox): kept. Applicants' messages join that inbox for the owners alone.
- DR-2504 (a new user never sees who applied): kept; the same feed carries these, closed at its source.
- DR-2324 (past applications are the landlord's): kept. One from the old form has no page, so it cannot be answered here.

## Impact

Talk about a home can stay in our own app, and it costs nothing. Calling and texting still work.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Their page, Applications, the bell, the bar, the owners' inbox, both front pages | done |
| Every person | Owner, reviewing manager, applicant with and without an account, another landlord, a stranger | done |
| Not in the app yet | A question from somebody who has not applied | open: Darrell's word on opening it to anyone; re-review: 2027-01-04 |
| What was already there | Status, papers, answers, their day, calls, texts | kept |
| What could be lost | What was said once they move in: it stays on the application, not in the home's thread | open: carry it over as DR-2497 does; re-review: 2027-01-06 |
| Every road in | The link, the front page, signed in, the alert | done |
| When it fails | It says so and keeps what was typed; a failed read never says there is nothing | done |
| Who watches it | `an-applicant-and-us-can-talk.test.jsx`, `0463-an-applicant-and-us-can-talk-smoke.sql` | done |
| Signed in as them | A real applicant's phone | open: Darrell, with one applicant; re-review: 2027-01-04 |

## Verification

The smoke, on a full copy of the database: the link alone, a wrong number, a blank against an application with no number, another landlord, another applicant and a stranger with an account all read nothing. The tests drive both sides of the conversation and the site's own sender.
