# DR-2575 — The Word moves on the wall, and a section is picked by its first and last verse

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-2530 (a service planned ahead), DR-2540 (tap to the verse)

## Context

At the church, with Genesis 10:10-18 on the wall, "2 of 2": "I can't arrow left or back and get to the next section or the other previous section of words... I can't pick a range of scriptures that I want. I should be able to click the first one and then the ending scripture I want... and then give me another section."

## What was measured

- The wall computer's arrow keys moved a planned service and nothing else. A scripture put up by hand did not move from there, and the controls had to put each screen up again.
- Picking a first and a last verse was there, and only when "Whole section" was chosen in a small list. Otherwise the first tap put a verse up and closed the verses.
- Next stopped at the end of a picked section.

## Decision

1. While a scripture is on the wall, the arrow keys, Page Up and Page Down, the space bar and a clicker move it on and back, at the wall computer. Its size and place stay. A service that is running is moved instead, as before.
2. The controls have "Back on the wall" and "Next on the wall", and the arrow keys when nobody is typing.
3. Next goes from one screen of a section to the next, then to the verses that follow, then to the next chapter. Back does the same the other way.
4. Two ways to pick are in sight over the verses. A section: tap the first verse, then the last, and nothing goes up before that; the verses stay open for another section. Or one tap, one verse. The choice is remembered, and it opens on a section.
5. The wall's own key may put up another screen of the Word, only while the Word is what is up (migration 0462).

## Impact

Whoever reads for the room, or runs the wall, at either computer or a phone.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, its controls, the presenter, Project the Word, words made ready | done |
| Every person | At the wall computer with no sign-in; the booth; a phone | done |
| Not in the app yet | Pictures and typed words moved on from the wall's own keys, outside a plan | open; re-review: 2027-01-04 |
| What was already there | One tap, one verse is a tap away and remembered | kept |
| What could be lost | A service that is running: the keys move it, not the Word | kept |
| Every road in | Keys, clicker, buttons | done |
| When it fails | With no internet the wall still moves; two quick presses move two | done |
| Who watches it | `the-word-moves-on-the-wall.test.jsx`, `tap-to-the-verse.test.jsx`, `0462-the-word-moves-smoke.sql` | done |
| Signed in as them | On the iMac | open: Darrell; re-review: 2026-12-31 |

## Verification

By test with the real Bible, by the smoke on a full database, and in a real browser.
