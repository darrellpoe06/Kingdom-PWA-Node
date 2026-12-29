# DR-2387 — One look clears them, and each person picks what rings

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (12:51 to 12:55 CT, from his phone)
- **Extends:** DR-2378, DR-0728, DR-0741, DR-1506

## Context

"5 notifications will not leave now... fix it!!!!" "Why would anyone ever click each individual one if there's 5 at the same time?" "I also don't want to kill people with notifications... the main one will only be... the sermons on Sunday and the Wednesday night Bible studies." "I don't want them to necessarily even stop... let the users pick which notifications they want."

## What was measured

- A church service left the bell only when its own row was tapped. Five needed five trips.
- His bell held 67: 50 lessons, 10 answers to feedback, 5 services, 2 rental applications.
- There was no way to choose. Every kind rang for everyone.
- With nothing new, the bell left the bottom bar, so there was no way back to the list.

## Impact

Everyone with a bell, in all three apps. A kind that stops ringing for a person is still in their list.

## Decision

1. Opening the list is the look. The number goes at once; the rows stay in view, and after that under "Already looked at", open.
2. The bell stays in the bottom bar with no number while there is something to go back to.
3. "Choose what rings" is in the bell: one switch for each kind. On rings and counts. Off waits quietly in the list, under "New, and kept quiet".
4. A new person starts with three on: the Sunday sermons and Wednesday Bible studies, whoever teaches; somebody writing to them; applicants and tenants, for the people who run the homes. New lessons, their own lessons, answers, and other channel videos start quiet.
5. Quiet days: on a chosen day nothing rings and the list does not open itself. It is still counted.
6. The choice follows the person to every device (`arrival_choices`, 0398), and the phone push about their own lessons asks it too.
7. A recording is a sermon when its title says who taught or what it was; where it says neither, by the day it went up.

## Gaps

| Where | Before | After |
|---|---|---|
| Five services | five taps | one look |
| What rings | everything, for everyone | each person's own choice |
| A day of work | it rang | a quiet day |
| A sermon titled with no name, posted late in the week | would ring with everything | open: waits quietly; re-review: 2027-01-08 |
| The phone's own sound on a real phone | not heard from here | open: asked of Darrell 2026-12-29, only his phone can show it; heard on his phone; re-review: 2027-01-05 |

## Verification

`each-person-picks-what-rings.test.jsx` and `looked-at-means-gone.test.jsx` start the real watcher, his five services among them. `0398-each-person-picks-what-rings-smoke.sql` proves nobody reads or sets another's choice.
