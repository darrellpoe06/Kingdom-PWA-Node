# DR-2505: Everything we are told is kept, first to latest

**Date:** 2026-12-28
**Status:** Accepted
**Tier:** B
**Type:** product
**Area:** `infra/supabase/migrations-auto/0438` to `0440`, `app/src/modules/properties/FirstToLatest.jsx`, `MyInformation.jsx`, `app/src/components/WhichHome.jsx`
**Sent in by:** Darrell, 2026-12-28, 8:06 PM CT: "We also don't want to lose any information or have somebody put in data that's not accurate in it. We also want historical information... so we can know when the latest and when it was first... make sure all these workflows work well and don't have any gaps."
**Pairs with:** DR-2503, DR-2497, DR-2502

## Context

A tenant's own changes were kept with their day. An owner's or a manager's correction of a name, a cell or an email replaced the old one, and only a note said that something was corrected.

## What was measured

- `updateTenancy` wrote the new value and a line with no values in it.
- `product_forms_read` refused a person with no account, so an applicant would have read the built-in rental rules after an owner changed them. No rules have been changed yet (0 rows live).
- Add listed only homes with a name on them.

## Impact

Every tenancy, and whoever has to reach the people in it.

## Decision

1. **The table writes the history itself.** Every name, cell and email a home has had is kept, with who, when, and what it was before. No screen can skip it. Nobody can change or remove a line.
2. **Who lives here** shows it from the latest back to the first. An owner puts an earlier one back with one tap, and that is kept too. A manager reads it.
3. **What was already on file** is written down today as the first value we can stand behind. We say so, because the day it was first typed was never kept.
4. A tenant's new cell or email is read back to them once before it is saved.
5. **Add** lists the empty homes too, and starts the tenancy in the person's name.
6. Somebody applying reads the owner's own rules, with an account or without one.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: Poe Properties | tenants | open: workers' and managers' own details, and the church, Moore Divahs and TLC people; re-review: 2026-12-31 |
| Every person: tenant, manager, owner | each sees what is theirs to see | closed |
| Not in the app yet: who said it when an account changes hands | the role is shown, not the name | open: show the name to owners; re-review: 2026-12-30 |
| What was already there: the notes, What has changed, Edit | kept | closed |
| What could be lost | nothing from here on; values replaced before today are gone except where a note or a paper holds them | closed |
| Every road in: the app, the form, Signups, a file brought in | all write the same table | closed |
| When it fails: a wrong value is saved | the earlier one goes back with one tap | closed |
| Who watches it: owners and managers | Team talk names what a tenant changed | closed |
| Signed in as them: a tenant and an owner, made up | both walk it on every release | closed |

## Verification

`0439` and `0440` smokes on the whole database. `a-tenant-keeps-their-information.test.jsx`, `somebody-is-added-to-an-empty-home.test.jsx`, `practice-people.mjs`.
