# DR-2702: The list of database changes is the house's own

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (migration 0515, the NAS replay script)
- **Type:** data wall
**Area:** `0515-the-list-of-changes-is-the-houses-own.sql`, `infra/nas-supabase/replay_migrations.sh`, `rls-isolation.yml`
**Asked for by:** Darrell, 2027-01-02 11:58 AM Central: what can a tenant see, and "we also don't want to expose data that shouldn't be seen by her."
**Pairs with:** DR-0309 (the baseline), DR-1167 (a tenant sees their own tenancy), DR-2701

## Context

He asked what a tenant can read. Every table was asked, as her, on the live system. Her own home's records came back, and public things. One list that belongs to the house came back too.

## What was measured

Live, 2027-01-02, counts only, signed in as the tenant: her own home's rows and no other home's in every rentals table. Of every table, one had no wall of its own: the list of changes.

## Decision

1. Only the house reads or writes the list of changes. The app's Operations screen reads it through its own function, as before.
2. The copy step makes the list with that wall from the start.
3. A house with people in it is never started over because a line in the list is missing. That takes a committed file naming the exact copy. Until then nothing changes, and it says so.

## Impact

Nobody loses anything they use. What a tenant reads is her home, and what is public.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | All five apps share the one list | done |
| Every person | Visitor and signed in, both walled off | done |
| Every road in | The public road and the signed-in road | done |
| Not in the app yet | Nothing to show; the Operations screen already reads the list | done |
| What was already there | The Operations screen, the drift check and the clock read it as the house | kept |
| What could be lost | Nothing | done |
| When it fails | The replay says what stopped it and changes nothing | done |
| Who watches it | `0515-the-houses-own-list-smoke.sql` in the isolation run | done |
| Signed in as them | The same question asked again, as the tenant, after this is live | open: agent; re-review: 2027-01-03 |

## Verification

The smoke fails before the change and passes after. The script's new stop was run three ways: a lived-in house with no yes stops; an empty one goes on; a lived-in one with the yes goes on.
