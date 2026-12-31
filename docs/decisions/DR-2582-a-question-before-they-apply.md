# DR-2582 — Anybody can ask about a home before they apply

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2578 (an applicant and us can talk), DR-2400 (a message rings), DR-1236 (the shelf a stranger sees)

## Context

"So that way we don't have to discuss things through other social media apps." Asked whether that is open before applying, with a name and cell number required and a daily limit: "Yes... Agreed". Then: "Do the stuff that's low-hanging fruit that you know we obviously want."

## What was measured

- A person looking at a listed home could apply, share it or book a stay. There was no way to ask one question, so it went to social media.
- DR-2578 had listed this as open, waiting on a word he had already given. That held it up for nothing (DR-0111).

## Decision

1. Every listed home's card has Ask a question. No account.
2. A name, a ten-digit cell number and the question are needed. The home has to be listed at that moment.
3. The answer shows under the home, on its own link, and on the front page of the phone that asked. The link alone opens nothing; the cell number does, as in DR-2578.
4. The daily limit: five new questions from one number, sixty for one landlord, thirty messages on one question.
5. We answer in Applications, above the applications: the owners and the managers given applications. Nobody else reads it.
6. A question waits in the bell and the bar until it is answered, marked No answer needed, or stopped.
7. We can stop a number and let it back. They are told to call.
8. Alerts never carry a name, a home or a word of it.

## What is kept from before, and what changes

- DR-2578: kept. The two talks share one screen and one lock; the applicant's words are unchanged.
- DR-2319 (told when it moves): kept, and the same button serves both.
- DR-2487 (the one inbox): kept. Questions join the owners' inbox as applicants do.
- DR-2504 (a new user never sees who applied): kept. In Reviewer mode the form shows and sends nothing.

## Impact

Talk about a home can start in our own app. It costs nothing. Applying, calling and texting still work.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The card at all three doors, the question's page, the front page, Applications, the bell, the bar, the inbox | done |
| Every person | Somebody with no account, the owners, a manager given applications, another landlord, a stranger signed in | done |
| Not in the app yet | A list of their questions on a second phone: the texted link opens it there | open: list it with their applications when signed in; re-review: 2027-01-06 |
| What was already there | Apply, share, book a stay, status, papers, applicants' messages | kept |
| What could be lost | A question asked before the home was taken: it stays open to both sides | done |
| Every road in | The card, the link, the front page, the alert | done |
| When it fails | It says so and keeps what was typed; Send pressed twice is one question | done |
| Who watches it | `a-question-before-they-apply.test.jsx`, `0464-a-question-before-they-apply-smoke.sql` | done |
| Signed in as them | A real person's phone | open: Darrell, with one person; re-review: 2027-01-04 |

## Verification

The smoke, on a full copy of the database: no name, a short number, an unlisted home, a sixth question, a sixty-first and a thirty-first message are refused; the link alone, a wrong number, another landlord and a stranger read nothing.
