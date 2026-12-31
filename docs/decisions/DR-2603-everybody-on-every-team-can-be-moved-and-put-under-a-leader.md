# DR-2603 — Everybody on every team can be moved, and put under a leader

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Amends:** DR-2599 (one list could be slid), DR-2593 (`ministry_teams`), DR-2591

## Context

"All the whole team, all these we were able to put the leaders where they need... I want to be able to make sure we can move it around like I asked you before."

"The order for leadership is typically who was there originally... who has been there the longest... so we honor those who've been there... we also have leaders who, if they weren't there, there would not be what we need... So that's why we say leader, and we want to be able to rotate, move around who was in the lead at that moment."

## What was measured

- Only people on a ministry's own list could be slid. The choir's list, where some media people are kept, and the bus list had no place to keep.
- Who serves with which leader was a separate picker, and moving a person in the list did not change it.

## Decision

1. Every ministry card has "Move people" for whoever answers for that team (`answers_for_team`, 0472): the office, its leader, the bus coordinator, the choir's director.
2. It holds everybody on that team, from all three lists. Whoever is right beneath a leader serves with that leader. "With the whole team" is where those under nobody stand.
3. A leader who is moved takes their people along, a whole team at a time.
4. **The leader at the top is in the lead right now, and every leader is still a leader.** Rotating the lead is one slide. No number, and nobody loses the title.
5. The whole team is saved at once. If it does not save, it goes back and says so.

**Kept and changed.** DR-2458's `ministry_leaders` and DR-2593's `ministry_teams` keep who may read them and every word. Only the place and leader of choir and bus people are now answered. `serves_with` no longer points only at its own list, because a leader may be kept on another. `ministry_put_in_order` stays for a phone that has not refreshed.

## Impact

One place to arrange a team instead of two, on the card where its faces are.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The ministry's card; who leads it; the team's pictures | done |
| Every person | Finger, mouse, arrows and keys | done |
| Not in the app yet | When each person began serving is not on record, so the app cannot start with who has been there longest; until arranged, leaders stand by name | open; re-review: 2027-01-07 |
| What was already there | Every person, job, duty and picker | kept |
| What could be lost | Nothing: empty columns are added | done |
| Every road in | The card, for every team | done |
| When it fails | The list goes back and says it did not save | done |
| Who watches it | `0474-everybody-can-be-moved-smoke.sql`; `everybody-on-a-team-can-be-moved.test.jsx` | done |
| Signed in as them | Darrell's media team | open: Darrell; re-review: 2027-01-02 |

## Verification

In the database: the office moves media and choir; a leader moves only their own team; the choir's director moves the choir; a member moves nobody; a musician is not moved with the singers. In a phone-sized browser: a finger slid the sixth row under the first leader and it saved once with that leader; the arrow moved a leader with their people.
