# DR-2599 — A leader is a leader, and you slide the team into order

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Amends:** DR-2591 (Leader 1, Leader 2)

## Context

"I can't pick which leader is 1 or 2. It just automatically does it... It's like literally as simple as letting me pick something. Options should always stay." Then: "just let the order say what it is. I just want title, leader, and the others... If I pick leader, it's just a leader. In the order, I want to be able to slide and move wherever I want to put them."

## What was measured

- The number was a count of names in alphabetical order. Nothing on the screen could change it, and no place was kept.

## Decision

1. The title is Leader, Assistant or On the team. No number.
2. Whoever keeps the team slides people into order by the handle, or taps the arrows. It saves on letting go, and goes back and says so if it did not save.
3. The order is kept with the team and answered to everybody who sees the team.
4. Someone not placed yet follows those who are, leaders first, then by name.
5. **The Way:** where the app puts people or things in an order a person would care about, that person can change it. We do not ship a number nobody can set.

**Kept and changed.** DR-2458's `ministry_leaders` and DR-2593's `ministry_teams` keep who may read them and every word they answer. Only the order changes.

## Impact

The office and each leader say who stands where.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The roster, who leads it, and the team's pictures | done |
| Every person | Finger, mouse, and up and down keys | done |
| Not in the app yet | Bus drivers and the choir's own list keep their own order | open; re-review: 2027-01-07 |
| What was already there | Every person, job, duty and who they serve with | kept |
| What could be lost | Nothing: one empty column is added | done |
| Every road in | The roster under each ministry | done |
| When it fails | The list goes back and says it did not save | done |
| Who watches it | `0473-a-team-in-order-smoke.sql`; `every-ministry-has-its-jobs.test.jsx` | done |
| Signed in as them | Darrell's media team | open: Darrell; re-review: 2027-01-02 |

## Verification

In the database: the office and that team's leader may, another team's leader and a member may not, and no other team moves. In a browser: a finger slid the fourth person to the top and it saved once.
