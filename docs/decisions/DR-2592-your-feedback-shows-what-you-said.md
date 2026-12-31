# DR-2592 — Your feedback shows what you said

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0625 (every note ends in an outcome its sender reads), DR-0742 (pictures open inside the app)

## Context

He opened his earlier feedback: a code, "Real work", and "Someone has picked this up", again and again. "There's no details about anything that was requested. How could feedback not have feedback in it?"

## What was measured

Each note already arrived on the phone with its words, its day, its page and a count of its pictures. The list drew none of them.

## Decision

1. Every note shows, first: the day, the page it was about, and the person's own words.
2. Long words are cut at 280 letters with "Read all of it". Pictures open on a tap, so a hundred notes do not pull a hundred pictures.
3. A note with no words says so.

## Impact

A person can tell which request each status is about.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The one list, in every app's feedback window and after sending | done |
| Every person | Each sees their own notes only, as before | done |
| Not in the app yet | What was done so far on a note being worked on, step by step | open; re-review: 2027-01-07 |
| What was already there | Code, status, reason, change number, reply | kept |
| What could be lost | Nothing: only what is shown changes | done |
| Every road in | The feedback window and the receipt | done |
| When it fails | A picture that will not load says so and offers another try | done |
| Who watches it | `intake-outcome-render.test.jsx` | done |
| Signed in as them | His own list | open: Darrell; re-review: 2027-01-02 |

## Verification

The test draws a note with pictures and a long one, and reads the words, the day, the page and the whole text after a tap.
