# DR-2523: A church technician is one tap

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (who opens what in the church; the owner or an administrator still says yes to each person)
**Type:** build
**Area:** `app/src/lib/church-areas.js`, `app/src/components/WhoCame.jsx`, `app/src/components/ChooseWhatTheyOpen.jsx`, `app/src/components/ChurchMembers.jsx`, `app/src/lib/choir-sync.js`, `app/src/components/HarvestLedger.jsx`, `infra/supabase/migrations-auto/0449-a-technician-reads-what-they-keep.sql`
**Sent in by:** Darrell, 2026-12-29, 4:55 PM CT: "We have a pipeline and a process for our technicians to be able to do the things, see the right tabs... Give me opportunities and constraints issues, and make sure that we have gap analysis."
**Pairs with:** DR-0367, DR-1052, DR-2327, DR-2451, DR-2455, DR-2508
**Amends:** DR-2455: the Infra Plan now goes with "Recordings and devices".

## Context

A technician signed in and saw what any visitor sees. The areas a person can be given were built (DR-2455), and so was the list of who came (DR-2508). Nothing joined the two, and nothing had been walked as a technician.

## What was measured

- His account was made in September and never brought into the church. The church had four accounts in it.
- Given "Recordings and devices", a person could add recordings and not read them. Harvest turned him away twice: once in the database, once on the screen.
- Given "Projects", a person could change the board in the database, and the screen showed no way to.
- The Infra Plan was for full staff only, and ran off the side of a phone.

## Decision

1. **The process:** a technician makes a profile in the church app; the office opens Members and presses "Bring in as a technician". For somebody already in, it is under People, then Rights.
2. The one tap opens two areas: Projects, and Recordings and devices. That is the project board, the Video Wall with its costs, Devices, Harvest and the Infra Plan. Order of Service opens on the media team's part.
3. It opens nothing else. Giving, the books, people's records, sermon prep and adding people stay with the office.
4. Each box can still come off by itself, and it shuts at once.
5. Nobody is made a technician by the app or by an agent.

## Impact

The other areas keep their rules. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Members, the five tabs, Order of Service | walked on a phone | closed |
| Every person: technician, office, another member, giving book | the smoke and the walk try each | closed |
| Not in the app yet: song words for the screen without being on the choir's list | the Choir tab still asks for its roster, where "media" is a part | open: Darrell says if technicians read songs; re-review: 2027-01-05 |
| What was already there: the boxes, the choir's own readers of Harvest | untouched | closed |
| What could be lost: a job half given | it is said, and pressed again | closed |
| Every road in: asking for a tab still opens every staff tab at once | the older key of DR-0367 | open: a request for one tab opens its area; re-review: 2027-01-05 |
| When it fails: the device list holds the home NAS beside the church's machines | a technician sees both | open: the home machines leave the church's list; re-review: 2027-01-05 |
| Who watches it: every release | `practice-people.mjs --only=technician` | closed |
| Signed in as them: a technician | walked | closed |

## Verification

`0449-a-technician-reads-what-they-keep-smoke.sql`, `a-technician-is-one-tap.test.jsx`, `practice-people.mjs --only=technician`.
