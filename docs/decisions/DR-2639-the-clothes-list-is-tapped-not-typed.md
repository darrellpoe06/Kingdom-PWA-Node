# DR-2639: The clothes list is tapped, not typed, and the ministry changes it

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0490, two forms, one new page for the ministry)
- **Type:** feature
**Area:** `0490-the-clothes-list-is-tapped-not-typed.sql`, `app/src/lib/clothes-choices.js`, `components/clothes/`
**Asked for by:** Darrell, for Deacon Clarence Smith, 2027-01-01 3:02 AM Central, with a picture of the form.
**Pairs with:** DR-2586, DR-2608, DR-2610

## Context

Every gift and everything that came in had to be typed: what it is and its size. Deacon Smith wants a list to tap, and to change it himself.

## What was measured

Both forms (Give clothes, and What came in) had one empty box for what it is and one for the size. Nothing remembered what was typed before.

## Decision

1. **Tap what it is, then the size.** 33 things to begin with. The sizes change with the thing and with who it is for: waists for pants, shoe sizes for shoes, months for a baby.
2. **Typing still works.** It narrows the list, and anything not on the list is kept as it was typed.
3. **The ministry changes the list:** Clothes, then "Change the list". Add a thing, say how it is sized, take one off, add or take off a size. Each change is kept at once and everybody who gives sees it.
4. **Two people changing it at once never write over each other.** The second is shown the newer list.
5. Only whoever runs the clothes ministry and the church office may change it.

## Impact

Two taps in place of typing, every time.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Give clothes, What came in, and the ministry’s own page | done |
| Every person | The giver, the deacon, the office, a visitor | done |
| Not in the app yet | The list in the store’s search | open; re-review: 2027-01-08 |
| What was already there | Everything already given keeps its words | kept |
| What could be lost | Nothing: the boxes are still there | done |
| Every road in | The Ministries page and the Clothes tab | done |
| When it fails | The list we start with shows, and typing works | done |
| Who watches it | The 0490 smoke and `the-clothes-list-is-tapped.test.jsx` | done |
| Signed in as them | Deacon Smith on his own phone | open; re-review: 2027-01-03 |

## Verification

`0490-the-clothes-list-smoke.sql` as the deacon, a member, the office and a visitor; `the-clothes-list-is-tapped.test.jsx`, 9 tests.
