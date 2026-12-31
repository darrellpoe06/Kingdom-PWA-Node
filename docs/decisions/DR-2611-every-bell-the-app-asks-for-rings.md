# DR-2611 — Every bell the app asks for rings

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Claude, correcting its own mistake
- **Amends:** DR-2608 (people give clothes from the app)

## Context

DR-2608 said that both sides are told on their phones when clothes are given and when they come. They were not. The site's sender keeps a gate, a list of the kinds of news it takes, and a road for each. The clothes bell was written into the road and not into the gate.

## What was measured

- From 2:40 PM on 2026-12-31, every request to ring for a gift of clothes was refused with 400. The gift itself was saved and showed on the page, so nothing was lost but the ring.
- The test looked at the words on the lock screen and at what the app sent, and never sent one through the gate.

## Decision

1. One list, `RINGS`: each kind with the question that names who hears it. The gate and the road both read it, so a kind is whole or it is not there.
2. The test reads every kind the app asks for out of the app's own code and sends each through the real gate.

## Impact

A gift of clothes rings whoever runs the ministry, and the answer rings the giver.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Messages, rides, joining, serving, team notes, clothes, a home not matched | done |
| Every person | The giver, whoever runs the ministry, and everybody each other kind is for | done |
| Not in the app yet | Nothing found |  done |
| What was already there | Every other kind, its words and who hears it | kept |
| What could be lost | Nothing: the gifts were saved | done |
| Every road in | Every place in the app that asks for a ring | done |
| When it fails | The page still shows it | as before |
| Who watches it | `every-bell-the-app-asks-for-rings.test.js` | done |
| Signed in as them | A real gift and a real phone | open: Darrell; re-review: 2027-01-04 |

## Verification

Each kind was sent through the gate and asked the database its own question; a kind not on the list was refused.
