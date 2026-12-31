# DR-2601 — TLC shows the therapists' faces first

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Amends:** DR-1171 and DR-2471 (the order and the size of the home; its words, links and look stand)

## Context

"The TLC Therapy Solutions app should not have this before the actual therapist... The therapist's faces really are going to motivate people to want to actually click." And: "I also don't want to make people... not notice all of the good things that are up top. I just think they just take up too much space before you actually see a face."

## What was measured

- The order was welcome, client cards, office tools, faith line, verse, then the team. On a phone the team was also folded behind a "Meet our clinicians" button.
- On his screen the welcome and cards filled more than one screen before any face.

## Decision

1. The order is welcome with scheduling, the therapists' faces, the client's cards, then the office's tools.
2. The faces are always open: two across on a phone, three on a wide phone or tablet, four on a computer.
3. The welcome keeps every line and is about half as tall. The cards keep every link and are slimmer.
4. The team's one line of words stands under the faces.

## Impact

A face is on the first screen: about 660 points down on a small phone and 710 on his.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The TLC app, signed in or not | done |
| Every person | Clients, staff and visitors see the same order | done |
| Not in the app yet | A therapist with no picture on file shows initials | open; re-review: 2027-01-07 |
| What was already there | Every card, link, line and the verse | kept |
| What could be lost | Nothing | done |
| Every road in | The "Care Team" card and "Continue without an account" still land on the faces | done |
| When it fails | A picture that does not load shows initials | done |
| Who watches it | `tlc-shows-the-faces-first.test.jsx` | done |
| Signed in as them | On his phone, and Christina's eye | open: Darrell; re-review: 2027-01-02 |

## Verification

Pictures at 390 and 805 wide, and 417 TLC tests.
