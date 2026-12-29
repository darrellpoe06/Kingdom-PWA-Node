# DR-2506: Each person sees only what is theirs, and a decision is read before it is changed

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** A (a privacy fix; the rest is checks)
**Type:** way
**Area:** `infra/supabase/migrations-auto/0441-each-person-sees-only-what-is-theirs-to-see.sql`, `scripts/silo-sweep.mjs`, `scripts/decided-already.mjs`, `scripts/sovereign-read-over-tailnet.sh`, `app/src/lib/given-name.js`
**Sent in by:** Darrell, 2026-12-28, 8:22 PM CT: "Gap analysis and make sure data is secured and [siloed] as needed also workflows." 8:34 PM: "Did you review the DRs... so that way we're not undermining what we've already decided to do?... comprehensively understand what's going on before we make any changes."
**Pairs with:** DR-0060, DR-0076, DR-2499, DR-2500, DR-2502
**Extends:** DR-2451, 9. `silo-every-table.sql` keeps proving each ministry inside the church. This one tries between every space, to change and delete too

## Context

The first draft of this change went against a decision, because the decision had not been opened. Who sees what was tried between spaces only for the church's own people.

## What was measured

- One made-up row in 404 tables for each of five spaces, tried by ten kinds of people. Nobody changed or deleted what was not theirs. Ten tables could be read from outside. Eight are public on purpose.
- The other two were the message keys. Beside the key sat each device's label and when it was last used. Any account could read them, live too.
- A tenant could read, by asking the database, the lines an owner wrote in the history of their home.
- A report of ours printed people's sign-in handles into a public log.
- The silo test of DR-2451 already ran on every change, for reading, as four kinds of church people. It was found after this was built.
- Some twenty screens called a person by the first half of their email when they had given a name.

## Impact

Everybody with an account. No message stops opening. Nothing here costs money.

## Decision

What was decided before, and how it stands:

| Decision | Kept | Changed |
|---|---|---|
| DR-0737: a message opens on every device of both people; any account reads any device key | every message still locks for, and opens on, every device; the devices list; Forget | a key is read by yourself, the people you may message or already have messages with, and the platform's owner |
| DR-0342, DR-0828: who may message you sees your profile; an admin sees a member's devices | both, by the same line | nothing |
| DR-2291: a tenant's record keeps every change, who made it and when | all of it, for owners and managers | a tenant reads their own lines (DR-2503) |
| DR-2457: a person keeps their name; nobody already here is renamed | nobody is renamed. A draft here did, and it was taken out | a new seat starts with the name typed at sign-up |
| DR-1617: the header names the signed-in person; a phone sign-in reads as its number | both | an email sign-in with no profile name shows the name given at sign-up |

1. **Everybody tries everything, every release.** The sweep runs beside the practice people. A table open to strangers is on a list with its reason, or the build stops. It is run again with a hole made on purpose.
2. **A decision is read before it is changed.** A database change that replaces a rule names the decision that made the rule, or the build stops.
3. Any report that can name a person is locked for the one who asked.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: files, pictures and the cameras | tables only | open: the same sweep for the file store; re-review: 2026-12-31 |
| Every person: inside a space | a church member reads no money, giving, roll or prayer requests; in a business space "member" may read its books, and there are none there | open: Darrell says whether staff should; re-review: 2027-01-04 |
| Not in the app yet: these results | in the build log | open: with the logs (DR-2500); re-review: 2026-12-31 |
| What was already there: each table's own test | kept | closed |
| What could be lost: a message that no longer opens | the smoke reads the keys as both people, sharing a space or not | closed |
| Every road in: functions a stranger may call | each called once, signed out: public words only | open: the same as each kind of person; re-review: 2026-12-31 |
| When it fails: it names the table, the person and the space | proven with a hole | closed |
| Who watches it: every release | wired with the practice people | closed |
| Signed in as them: ten kinds of people | tried on every table | closed |
| A decision changed in the app's code, not the database | the check reads the database's rules only | open: the same for screens; re-review: 2027-01-04 |

## Verification

`0441-each-person-sees-only-what-is-theirs-smoke.sql`, `silo-sweep.test.js`, `decided-already.test.js`, `sealed-read.test.js`.
