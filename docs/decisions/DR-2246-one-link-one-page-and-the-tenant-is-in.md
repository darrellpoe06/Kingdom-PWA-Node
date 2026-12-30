# DR-2246: One link, one page, and the tenant is in

**Date:** 2026-12-23
**Status:** Accepted
**Tier:** B (one table, one column, three functions; a tenant is let in only by the landlord's invitation or his yes)
**Type:** product
**Area:** migration 0358; `app/src/modules/properties/TenantForm.jsx`, `TenantForms.jsx`, `tenant-form.js`, `tenant-form-cloud.js`; `components/PropertiesDoor.jsx`; `lib/arrivals.js`
**Sent in by:** Darrell, 2026-12-23: "send our tenants, the current tenants, the form to fill out... and they can have access and log into the system... And we also want to be able to send that out to new tenants... without having any issues or even needing anything from us. It should be self-explanatory and obvious." And from the Documents tab: "Application?!!!!!!!"
**Reserved:** `refs/heads/reserve/dr-2246` on origin.
**Pairs with:** DR-0957 (the waiting list, whose app half was never built), DR-1167, DR-2214, DR-2222

## Context

New tenants had an application. A current tenant had nothing: an invitation, then a sign-in screen, then an empty app. DR-0957 built the asking and the landlord's yes in the database and recorded "the app half is not built".

## What was measured

- All six doors of the front page open the right screen, signed out, with no error (Chromium, 390 px).
- "I Live Here" ended with "Nothing to set up" for a person nobody had invited.
- Signed in on a phone, the header's way out squeezed "Poe Properties" down to a "P".
- He looked for an application under Documents. Nothing there pointed to it.

## Decision

1. **The link names the home**: `/properties/?home=<id>`. One page asks who they are, a PIN, and thirteen optional questions; the same Send makes their login. Never an SSN, a license or a bank account: the database drops any other key.
2. **Invited is in; not invited waits.** Texting the form writes the invitation, so that number is let straight in. Anyone else waits for his yes and reads nothing until then.
3. **Applications, Current tenants**: every lived-in home and where its form stands, with Text them the form, Copy the link, Yes, Not them, and Fill it in for them. A home with a tenant and no tenancy on file gets one, for the person already named.
4. **New tenants: send the application**, one button per home on offer. Documents points to it.
5. **It rings** when a form waits and when one comes in.
6. The way out sits below the name on a phone.

## Verification

- `0358-tenant-form-smoke.sql` and, unwired since October, `0275-portal-approval-smoke.sql`, now in the door-work job: invited is in with one send, a second send corrects, uninvited reads nothing and cannot approve itself, a stranger reads no answers.
- `a-tenant-fills-in-one-form-and-is-in.test.jsx`, 13 cases.
- The page filled and sent in Chromium at 390 px on light and midnight.

## Not done, and why

- **No gateway sends the text**: it opens in his own messages, written (DR-0313). `re-review: 2027-01-15`.
- **A waiting tenant who opens the app without the link** still meets the plain sign-in. `re-review: 2026-12-30`.
- **Not seen with a real tenant** yet. `re-review: 2026-12-26`.
