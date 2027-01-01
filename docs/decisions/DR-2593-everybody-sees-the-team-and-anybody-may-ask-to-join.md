# DR-2593 — Everybody sees the team, and anybody may ask to join

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2458 (every ministry has its jobs), DR-2591 (those who lead together are side by side)

## Context

He asked for the team's names and pictures "underneath the leader of that team, so that way everybody can know", and for people to "request to be a part of the team directly through the app... directly to the office, and also directly to the leader... so the whole team can see it." Choir, band and music stood as three ministries. Told of one Music Ministry with Choir and Musicians inside it, he said "Perfect."

## What was measured

A team's list was read only by that team and the office. The cards showed leaders alone. "Ask about joining" was a sentence with nothing behind it. Three cards stood for one ministry.

## Decision

1. Each card shows its leaders, and beneath each the people who serve with them, by name and picture. People of the church see it. It carries no phone and no email.
2. With more than one leader, the office or a leader says who a person serves with. Nobody chosen means the whole team.
3. "Ask to join" is on every ministry. The person signs in or makes an account first. The team, whoever leads it and the office read the ask and write back; nobody else can.
4. Whoever leads it, or the office, puts the person on the team or says not right now. A yes puts them on the team and opens no other page.
5. Phones ring for the other side, by each person's own choices, with no name and no words.
6. Music Ministry is one card with Choir and Musicians inside it. Each keeps its own id, page, team and records.

## Impact

People see who to go to, ask in one place, and the church knows who wants to serve.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The Ministries page and each team's list | done |
| Every person | Somebody signed out sees the ministries and is asked to sign in; names are for people of the church | done |
| Not in the app yet | A picture or a file sent with the words | open; re-review: 2027-01-14 |
| What was already there | Every team, the Choir page and tab, the bus list, "Tell us about it" | kept |
| What could be lost | Nothing: the three music lists are read where they are | done |
| Every road in | The card, and the board at the top of the page | done |
| When it fails | The words stay in the box and it says so; the leaders alone show if the team cannot be read | done |
| Who watches it | `0472-ask-to-join-smoke.sql`, `ask-to-join-a-ministry.test.jsx` | done |
| Signed in as them | A real ask answered by a real leader | open: Darrell; re-review: 2027-01-04 |

## Verification

The smoke signs in as the office, a leader, a team member, another member, a person with no church and another church's owner, and checks what each reads and may do.
