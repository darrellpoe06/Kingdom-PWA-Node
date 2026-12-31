# DR-2600 — A saved name shows at once

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-1199 (a reload never blanks the page) and DR-2482 (one form for a person)

## Context

He changed a manager's last name in Poe Properties and it still showed the old one: "The app had to refresh before [it] was there, populated and stayed."

## What was measured

- The save worked. After it the page read the home again and never the people, which were read only when the app opened.
- Six saves on the People tab had it: the name and contact, adding someone, taking access away, giving it back, what they may do, and making two accounts one. Putting a tenant on a door from a read lease did not read the doors again.
- A slow read of the people while the page was open could also empty the list.

## Decision

1. Every save on the page reads the people again, in the one place every save already calls.
2. The name form closes after that read, so it closes on the new name.
3. A read that fails keeps what is shown.
4. A tenant put on a door from a lease reads the doors again.

## Impact

What is saved is what is seen, without opening the app again.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Poe Properties, and the same page inside PoeTech | done |
| Every person | Owners and managers | done |
| Not in the app yet | The same look at every other save in the other apps | open; re-review: 2027-01-05 |
| What was already there | Every check mark, home and record | kept |
| What could be lost | Nothing: no data is changed | done |
| Every road in | Every save that calls the page's refresh | done |
| When it fails | The list stays and the message still says Saved | done |
| Who watches it | `a-saved-name-shows-at-once.test.jsx`, the whole app opened | done |
| Signed in as them | On his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

The test opens the app, changes a last name and takes a person off. Both fail without this change.
