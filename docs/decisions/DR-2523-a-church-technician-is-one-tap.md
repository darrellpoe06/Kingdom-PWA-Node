# DR-2523: A church technician is one tap, and IT and AI are two departments

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (who opens what in the church; the owner or an administrator still says yes to each person)
**Type:** build
**Area:** `app/src/lib/church-areas.js`, `app/src/components/WhoCame.jsx`, `app/src/components/ChooseWhatTheyOpen.jsx`, `app/src/components/ChurchMembers.jsx`, `app/src/lib/choir-sync.js`, `app/src/components/HarvestLedger.jsx`, `infra/supabase/migrations-auto/0449-a-technician-reads-what-they-keep.sql`
**Sent in by:** Darrell, 2026-12-29, 4:55 PM CT: "We have a pipeline and a process for our technicians to be able to do the things, see the right tabs... Give me opportunities and constraints issues, and make sure that we have gap analysis."
**Pairs with:** DR-0367, DR-1052, DR-2327, DR-2451, DR-2455, DR-2508
**Amends:** DR-2455: two more areas, IT and network, and AI; the Infra Plan goes with them.

## Context

A technician signed in and saw what any visitor sees. The areas a person can be given were built (DR-2455), and so was the list of who came (DR-2508). Nothing joined the two, and nothing had been walked as a technician.

## What was measured

- His account was made in September and never brought into the church. The church had four accounts in it.
- Given "Recordings and devices", a person could add recordings and not read them. Harvest turned him away twice: once in the database, once on the screen.
- Given "Projects", a person could change the board in the database, and the screen showed no way to.
- The Infra Plan was for full staff only, and ran off the side of a phone.

## Decision

1. **The process:** the person makes a profile in the church app; the office opens Members and presses "Bring in to the IT department". For somebody already in, it is under People, then Rights.
2. **IT and AI are two departments** (Darrell, 5:15 PM the same day), each one tap, each its own area. One can be given now and the other later.
   - IT: the network, the cameras and the church's own door in the Infra Plan; Devices; Projects; the Video Wall with its costs; the media team's Order of Service.
   - AI: the compute rig and the tools weighed for it in the Infra Plan; Projects.
3. Neither opens giving, the books, people's records, sermon prep or adding people. The recordings stay their own box.
4. The equipment list opens to the IT department and the recordings team, not to every member. A member still reads a device that is their own.
5. Each box can come off by itself, and it shuts at once. Nobody is put in a department by the app or by an agent.

## Impact

The other areas keep their rules. It costs nothing.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Members, the four tabs, Order of Service | walked on a phone | closed |
| Every person: technician, office, another member, giving book | the smoke and the walk try each | closed |
| Not in the app yet: song words for the screen without being on the choir's list | the Choir tab still asks for its roster, where "media" is a part | open: Darrell says if technicians read songs; re-review: 2027-01-05 |
| Not in the app yet: other ministries and departments as one tap | the areas are separate boxes | open: Darrell names the next department; re-review: 2027-01-05 |
| What was already there: the boxes, the choir's own readers of Harvest | untouched | closed |
| What could be lost: a job half given | it is said, and pressed again | closed |
| Every road in: asking for a tab still opens every staff tab at once | the older key of DR-0367 | open: a request for one tab opens its area; re-review: 2027-01-05 |
| When it fails: the device list holds the home NAS beside the church's machines | a technician sees both | open: the home machines leave the church's list; re-review: 2027-01-05 |
| Who watches it: every release | `practice-people.mjs --only=technician` | closed |
| Signed in as them: a technician | walked | closed |

## Verification

`0449-a-technician-reads-what-they-keep-smoke.sql`, `a-technician-is-one-tap.test.jsx`, `practice-people.mjs --only=technician`.
