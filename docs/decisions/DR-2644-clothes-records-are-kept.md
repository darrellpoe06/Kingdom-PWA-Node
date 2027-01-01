# DR-2644: A record of the clothes ministry’s work is never erased

**Date:** 2027-01-01
**Status:** Accepted
**Tier:** B (migration 0493, the Clothes screens)
- **Type:** feature
**Area:** `0493-clothes-records-are-kept.sql`, `TakenOff.jsx`, `TheList.jsx`, `clothes-ministry.js`
**Asked for by:** Darrell, in the build channel, 2027-01-01, 10:38 AM Central.
**Pairs with:** DR-2586 (the clothes ministry), DR-2639 (the list that is tapped)

## Context

He does not want the clothes list deleted: the church wants to keep records of work.

## What was measured

| tapped | before | now |
| --- | --- | --- |
| a choice or a size on the list | gone at one tap, no record | asked first, kept, goes back |
| “It was a mistake” on what came in | erased, with its pictures | kept whole, goes back |
| “It was a mistake” on what was given | erased | kept whole, goes back |

## Decision

1. **The database keeps it,** so no screen can forget to: what it was, who took it off, when.
2. **“Taken off”** is a part of the clothes ministry. One tap puts a thing back exactly as it was, and that is kept too.
3. **The list asks first.**
4. **What came off the list before today** and was on the one we started with can go back as well.
5. A person who asked not to be kept still has their name taken off everywhere, here too. The count stays.

## Impact

A mistaken tap costs nothing, and the ministry can show what it did.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The list, what came in, what was given; the same rule for other ministries is not built yet | done |
| Every person | Whoever runs the clothes ministry, and the office; nobody else | done |
| Not in the app yet | The same kept record for other ministries’ own lists | open; re-review: 2027-01-08 |
| What was already there | The gift a thing came from waits again when it is taken off, and is answered again when it goes back | kept |
| What could be lost | Nothing can be taken out of the record from any screen | done |
| Every road in | Every way a row leaves, by the database | done |
| When it fails | It says nothing is lost, and to try again | done |
| Who watches it | The 0493 smoke and `clothes-records-are-kept.test.jsx` | done |
| Signed in as them | Deacon Smith takes one off and puts it back | open; re-review: 2027-01-03 |

## Verification

`0493-clothes-records-are-kept-smoke.sql`; `clothes-records-are-kept.test.jsx`.
