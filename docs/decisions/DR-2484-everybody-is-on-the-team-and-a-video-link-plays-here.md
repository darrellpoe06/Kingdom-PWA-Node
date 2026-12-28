# DR-2484: Everybody is on the team, and a video link plays here

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell. 10:17 AM CT: choose from any and everybody. 10:18: make the sending screen say what it means. 10:44: video only when it is necessary. 10:45: a link in a message plays inside the app, for every account
- **Extends:** DR-2395 (everyone, or only the ones you pick), DR-2310
- **Word:** Nehemiah 4:19-20

## Context

Team talk offered two names. The people who do the work could not be chosen.

## What was measured

- The list held only people who had opened Poe Properties after being invited (0404), and the reader's own second sign-in.
- Checking 1099 workers also checked Managers and greyed it out, so the workers could not be told alone.
- Nothing on the screen said who would see a message.
- A link in a message was plain words on every one of the 14 places that show messages.

## Impact

Owners, managers and workers of any rentals; everyone who reads a message in any of our apps.

## Decision

1. **The team is everybody who works with us** (0430): owners, managers, 1099 workers, those on call, a job's crew, and workers on record. Somebody who has not opened the app can be picked. What was sent waits, and is theirs when they come in. Until then there is a Text button.
2. A worker still picks only from owners and managers, and sees nobody's number.
3. **Each box is its own.** Workers alone, managers alone, or both.
4. **Who will see this** is written out by name before anything is sent.
5. **A video link plays in the message, in every app.** YouTube, and video files on the web. The player is made only when tapped. Nothing is copied or kept.
6. Messages are words. Video files stay on jobs, where they are needed.

## Gaps

| Where | Before | After |
| --- | --- | --- |
| Every surface that shows a message | links were plain words | closed: all 14, and a check refuses a new one that is not |
| Every person: owner, manager, worker, someone from another house | two names | closed: tried as each |
| Someone who has not opened the app | not on the list | closed: listed, picked and texted |
| What was already there | sent messages | closed: they read as they did |
| What could be lost | telling workers told managers too | closed: check both, or choose the whole team |
| When it fails: the database has not taken 0430 | n/a | closed: the old list and the old way answer until it has |
| Videos on Facebook, Vimeo or Google Drive | open outside | open: each needs its site allowed in ours; re-review: 2027-01-04 |
| Who texted whom, and when | not kept | open: the next record; re-review: 2026-12-29 |
| Who watches it | n/a | closed: the smoke runs on the whole database with every change |

## Verification

`0430-the-team-is-everybody-smoke.sql` on the whole database beside 0375, 0404, 0406, 0428 and 0429. `every-property-at-once.test.jsx` and `a-link-in-a-message-plays-here.test.jsx` hold the screens.
