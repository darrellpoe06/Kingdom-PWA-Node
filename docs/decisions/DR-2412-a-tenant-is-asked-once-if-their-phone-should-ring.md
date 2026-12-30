# DR-2412 — A tenant is asked once if their phone should ring

- **Status:** Accepted
- **Date:** 2026-12-26
- **Declared by:** Darrell (standing: notify tenants, "On all opportunities"); the gap named in DR-2402
- **Extends:** DR-2402 (whose phone can ring), DR-2400, DR-0334 (the notification control)

## Context

A message rings a tenant's phone only if they turned that on. The only offer was the app's general card, on any page, in the word "notifications".

## What was measured

- The save works for a tenant who belongs to no family space: signing in gives them a space of their own, and the row is theirs alone to read or remove.
- A yes that does not save already says why, in the control's own words.

## Impact

Every tenant who reads their messages in the app. Owners and managers reach more people without paid texts.

## Decision

1. At the top of their own Messages: "Want this phone to ring when we write to you? It costs nothing, and you can turn it off any time."
2. A yes is called done only when it saved. A "No thank you" is kept on that phone and not asked again.
3. Nothing shows where it cannot work, where the browser has blocked it, or where the phone already rings.
4. The landlord looking at a tenant's page never meets it.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| An iPhone must add the app to its home screen before it can ring, and this says nothing there | agent | open: say so in one line on an iPhone; re-review: 2027-01-04 |

## Verification

`a-tenant-is-asked-once.test.jsx`.
