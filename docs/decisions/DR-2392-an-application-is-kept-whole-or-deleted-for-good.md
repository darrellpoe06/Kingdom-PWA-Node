# DR-2392 — An application is kept whole, or deleted for good

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell
- **Extends:** DR-2248 (past applications), DR-2283 (calls), DR-2324 (whose a past one is), DR-2316 (signed copy)

## Context

Darrell, with the Applications tab open: "I asked how the data is saved or not in each situation?!!!!! Also how to permanently delete test etc... make sense?" Then: "Past applications should hold them like the other one did."

## What was measured

| Question | Before |
| --- | --- |
| Can an application be deleted? | No. Nothing in the app, and no rule in the database, allowed it |
| Is every decision kept? | Only the last. Changing a decline to an approval wrote over the reason |
| Where else does a copy live? | The signed copy (form_signatures) holds the whole form a second time |
| Is an unsent form saved? | No. Closing the page loses it |
| Would a deleted old one stay gone? | No. Bringing in the same file again would have filed it again |
| Where do declined and withdrawn ones sit? | Mixed in with the ones still waiting |

## Impact

The landlord could not tell what the app keeps, and his own tests sat among real people.

## Decision

1. **Past applications holds every one that is finished:** declined, withdrawn, and the old form's. New, being reviewed and approved stay above.
2. **"What is saved, and what is not"** is on the tab, one line for each situation.
3. **Every change is kept** (0402): the day, who, and the reason. The database writes it; nobody edits it.
4. **Delete for good,** the owner only, on every application. It takes the answers, papers, calls, reasons, openings, phones to ring and the signed copy, in one step.
5. **A test** takes three presses. **A real person** needs their name typed, and the screen says a federal fair housing case may be brought for two years (42 U.S.C. 3613(a)(1)(A)). It advises; the owner decides.
6. **What stays** is that one was deleted: when, by whom, test or not. No name, phone, answer or reason. An old one does not come back with the same file.
7. The last 14 nightly backups hold it until they are replaced. The screen says so.
8. A tenant's own home record is theirs and is not touched by this.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| An applicant who closes the page before Send starts over | agent | open: keep the unsent answers on their own phone; re-review: 2026-12-27 |
| Pay stubs from the old Google form are in Drive, outside this delete | Darrell | open: removed there by hand; re-review: 2027-01-06 |

## Verification

- `0402-delete-an-application-smoke.sql`: a manager and another landlord are refused; a wrong name is refused and nothing goes; a test goes whole; the other person's signed copy stays; the note holds no name; a deleted old one stays gone.
- `an-application-is-kept-or-deleted-for-good.test.jsx`: the list, the two roads, the words held to the database and the backup script.
