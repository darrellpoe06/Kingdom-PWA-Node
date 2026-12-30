# DR-2378 — A notification you looked at leaves, and people are never buried

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (11:42 to 11:44 CT, from his phone, his bell at 65)
- **Extends:** DR-0728, DR-0741. **Changes:** DR-2278 item 1, for the number only.

## Context

"Notifications dont leave after reviewing them... fix it!!!" "It will annoy users..." "Even buried the tenants notifications..." "After clicking on the notifications it keeps them at 65... why?!!!!!"

## What was measured

- A tapped row reloaded the page. The screen that opened said "looked at" before the rows were read, and that word was thrown away. The number stayed. A test now reproduces it.
- The bell marked nothing on purpose. Reading the whole list and closing it changed nothing.
- The marks lived on one device, so the next device showed them all again.
- The phone's own shade was never cleared by the app.
- The line for Poe Properties was drawn last, under all 65.
- Ten answers to feedback all read the same: a record number, and not what was asked.

## Impact

Everyone with a bell, in all three apps. An owner could miss a tenant.

## Decision

1. One look clears them. Opening the list takes the number away; what was new stays in view, and afterwards under "Already looked at", open, to go back to. (12:52 CT: "Why would anyone ever click each individual one if there's 5 at the same time?") The bell stays in the bottom bar for that, with no number on it.
2. The marks follow the person to every device (`arrivals_look`, 0394: ids only, their own row only).
3. The phone's shade is cleared of what was looked at. An unread message stays there and in the number until its thread is read.
4. People come first: applicants, tenants, messages, work orders, help asked for. On the church door the Poe Properties line is above the list, with no name (DR-2329).
5. Somebody waiting on an answer stays at the top of the list until answered, and stops adding to the number once seen. The bar in Poe Properties and PoeTech still stays until they are answered (DR-2278).
6. Every other kind lists its newest three and offers the rest.
7. An answer to feedback says what was asked, in plain words.

## Gaps

| Where | Before | After |
|---|---|---|
| Open the list | the number stayed | it clears at once |
| Other devices, the shade | rang and showed again | cleared |
| Tenants and applicants | under everything | above everything |
| The shade on a real phone | not seen from here | open: asked of Darrell 2026-12-29, only his phone can show it; seen on his phone; re-review: 2027-01-05 |

## Verification

`looked-at-means-gone.test.jsx` starts the real watcher with 65 waiting. `0394-looked-at-smoke.sql` proves one person never reads another's marks.
