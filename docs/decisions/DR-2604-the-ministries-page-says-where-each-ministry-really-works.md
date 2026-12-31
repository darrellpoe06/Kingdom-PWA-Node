# DR-2604 — The Ministries page says where each ministry really works

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Amends:** DR-1458 (four families), DR-2591, DR-2593; completes 0223 (the office edits the list)

## Context

"The IT and media team actually do have ministries, and they actually have the last like 5 tabs... this should reflect the reality that we're actually in... Church life is saying we don't have ministries that we're actually using and actually working."

## What was measured

- A ministry could name one page. With none it was called "No page in the app yet" and "Named, not built yet". Sixteen of the twenty-two were marked that way, IT among them, while Devices, Infra Plan, Observation and the Video Wall were in use.
- The feedback list and the office's own list repeated the words.
- A ministry the office added never reached the page: it read only the list the app ships with.

## Decision

1. `WORKS_IN` names every tab a ministry's people really use. Each card shows those doors by the tab's own name, and only the ones this person has.
2. Nothing says "no page" or "not built". Every ministry has its card, its team and a way to join, and every name goes there or to its own page.
3. Media & Technology is a family of its own, on the page and in the phone's list of tabs, where the five tabs had been under Church office.
4. The office's list is laid over the shipped one here too.
5. **The Way:** a ministry is described by what it does today. When a tab is built or moved, its ministry's line in `WORKS_IN` moves with it.

## Impact

Sixteen of the twenty-two cards open the tabs that ministry really uses. The other six keep their team, their leaders and the way to join.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The page, feedback list, office's list, findings, phone's tab list | done |
| Every person | Signed out, a member, whoever serves, the office | done |
| Not in the app yet | Parking, Deacons, Missions, College, Care and Counseling have a team card and no tab; what they do is theirs to say | open; re-review: 2027-01-14 |
| What was already there | Every ministry, button, team and picture | kept |
| What could be lost | Nothing: words and doors only | done |
| Every road in | The tab, search, and the family cards | done |
| When it fails | The shipped list stands in | done |
| Who watches it | `church-ministries.test.jsx`: a door with no tab fails; the words "no page" fail | done |
| Signed in as them | A ministry the office retires still shows to members, for the database hides the row that says so | open; re-review: 2027-01-07 |

## Verification

The page was drawn at 805 and 390 wide: no words of "no page", nothing off the side, and IT names its four tabs.
