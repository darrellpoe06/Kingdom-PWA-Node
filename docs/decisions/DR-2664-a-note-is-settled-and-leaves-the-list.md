# DR-2664: A note on the feedback board can be read, settled, and leaves the list

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0504, the feedback board)
- **Type:** fix
**Area:** `app/src/components/FeedbackCenter.jsx`, `app/src/lib/feedback-board.js`
**Asked for by:** Darrell, 2027-01-01, 4:03 and 4:04 PM
**Pairs with:** DR-0616 (every move is written to the note), DR-0625 (the outcome the sender reads), DR-1680 (the doors’ notes), DR-2548 (talk it through)

## Context

"Does this workflow work?" over a note he had just declined, and "I pushed the button. It does not do anything."

## What was measured

- His Decline was saved: the live database has that note as declined. The screen kept it in the list and went on saying "The sender reads: Being worked on".
- Every note read from the database stood there as a blank "Tester note" with no page named: the words come in one line, and the board read only the form’s three boxes.
- Delete took a note off the phone only. No rule in the database let anybody delete one.
- A note from a door could not be settled: it is kept in another table. Notes told twice were counted twice (28 said, 11 shown).
- All 11 in his list had already been promoted, and it said all 11 were waiting on him.

## Decision

1. **A note shows its words and the page it is about.**
2. **Four places:** Waiting on us, Being worked on, Waiting on them, Finished. It opens on what waits. A note goes where its answer puts it at once, and the next one comes up.
3. **Every line about it is the new one** the moment it is settled.
4. **Delete deletes it for good,** for an owner or admin of the space it was sent to; a refusal is said. A door’s note is settled in the door’s own table.
5. **Another house’s notes stay another house’s** (DR-2548). Nothing about who may read a note changes here.

## Impact

He can read a note, answer it, and watch the list get shorter.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Projects, Voices, Feedback | done |
| Every person | Owners and admins; the sender reads the answer on the receipt | done |
| Not in the app yet | Ten older notes church members sent from their own sign-in, kept in their own household where only they read them: his yes is asked for | open; re-review: 2027-01-03 |
| Not in the app yet | A church matter sent from the PoeTech app goes to the church’s space | open; re-review: 2027-01-06 |
| What was already there | Requirements, Change, Incident, Project, every category, the talk | kept |
| What could be lost | Nothing: Finished keeps what was settled | done |
| Every road in | The board, a reload, another person’s change | done |
| When it fails | It says why it was not saved or not deleted | done |
| Who watches it | `a-note-is-settled-and-leaves.test.jsx`, `0504-delete-deletes-a-note-smoke.sql` | done |
| Signed in as them | Decline and Delete on his phone | open; re-review: 2027-01-02 |

## Verification

The page test reads, declines, sends to the front of the line, deletes and is refused.
