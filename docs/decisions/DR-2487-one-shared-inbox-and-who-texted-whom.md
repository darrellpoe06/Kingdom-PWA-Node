# DR-2487: One shared inbox, and who texted whom

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell. 10:20 AM CT: sometimes the managers are only told that we texted everybody, sometimes a manager texts everybody, and we must see when they do. 10:21: a group inbox and outbox where he keeps control of who sees it, for whatever season, with the past or only from today
- **Extends:** DR-2484 (everybody is on the team), DR-0313 (a text goes from your own phone)
- **Word:** Proverbs 11:14

## Context

Paid texting is not used. A text goes from a person's own phone, and nothing in the app knew that it had.

## What was measured

- After a message there were Text buttons. Nothing was kept: not who tapped, not when, not who was left.
- Tenant messages were read home by home, and Team talk on its own tab. Nothing showed both.
- A manager with "Message tenants" reads every message ever sent to those homes, from before they were a manager too.

## Impact

Owners and managers of any rentals. A tenant sees nothing new.

## Decision

1. **Text them too?** is asked beside every message to the homes and the team: only the ones the app will not reach (it starts there), everyone, or no texts. Then who sends them: me, or a manager by name. If it is me, the managers can be told.
2. **Each send makes a list,** one line per person (0431). Tapping Text opens the phone's own messages; then "Did it go?". The list says who texted whom, and when, and how many are left. The number is put away once it went.
3. A manager asked to text gets a word in Team talk, by name. A worker is never given tenants' numbers.
4. **Inbox and sent** holds it all in one place: what came in, what went out, the texts.
5. **An owner chooses who sees it,** one person or several at once: everything, only from a day on, only for a season, not at all, or as it was. The rule is under the tables, so it holds on every screen and road. What a person wrote or was sent by name they always see. A tenant's own thread is never touched.
6. **Nobody loses anything until an owner chooses.** Each person keeps what they have today.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface: the home's Messages, Team talk, the inbox | each its own | closed: one rule under the tables answers for all three |
| Every surface: Text buttons on a job, a form or the People list | not kept | open: put them on the same list; re-review: 2026-12-30 |
| Every person: owner, manager, worker, tenant, another landlord | not chosen | closed: tried as each |
| Not in the app yet: somebody chosen for, or texted, before they come in | n/a | closed: the choice and the text are theirs from their first look |
| What was already there: old messages | seen by every manager with that check mark | closed: as before until an owner chooses; he is told so |
| What could be lost: the plain Text buttons | there | closed: they answer until the database has taken 0431 |
| Every road in: a text sent without the app | not known | closed as it must be: only what is on the list is on it, and the screen says texted by whom |
| When it fails: tapped Text and did not send | n/a | closed: "Not yet", and "It did not go" takes it back |
| Who watches it: texts left unsent | nobody | open: a line for the owners the next morning, in Automatic; re-review: 2026-12-30 |
| Pictures in messages | words only | open: the next change; re-review: 2026-12-29 |

## Verification

`0431-one-shared-inbox-smoke.sql` on the whole database beside 0306, 0375, 0404, 0406 and 0430: each choice read back as the manager, the tenant, a worker and another landlord. `one-shared-inbox.test.jsx` holds the screens.
