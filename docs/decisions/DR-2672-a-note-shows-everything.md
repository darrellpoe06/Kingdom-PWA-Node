# DR-2672: A note is shown with everything that came with it

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** B (migration 0509, the list of what waits)
- **Type:** fix
**Area:** `app/src/components/{NoteInFull,AriGaps,FeedbackCenter}.jsx`, `infra/supabase/migrations-auto/0509-a-note-shows-everything.sql`
**Asked for by:** Darrell, 2027-01-02, 2:21 AM
**Pairs with:** DR-0742 (the pictures inside the app), DR-2339 (open what waits), DR-2386 (who each person is), DR-2664 (the board of notes)

## Context

"We don’t have the screenshots now. Before we didn’t have the words. Now we have the words without the screenshots. We literally need all context. Give me everything." His screen: the list Ari keeps of what waits, two notes from June, words only.

## What was measured

- The pictures were never lost. On the live record 31 pictures sit on 28 of the 61 notes waiting, and every one opens. The list never asked for them.
- The feedback board shows pictures (DR-0742). This list was built later, apart from it, and read the words alone, cut at 220 letters on the screen and 4,000 in the database.
- All 61 showed the front of a sign-in address where a name belongs. The app, device, version, year and time were kept and not shown.

## Decision

1. **The pictures are beside the words,** with nothing to press to see them. A tap opens one full size. When none was sent, it says so.
2. **Every word,** with Working, Not working and Missing named.
3. **Who by name, the day and the time, the page, the app, the device, the version,** how they felt, what they marked it, and if it is private.
4. **What it answers, and what we said or did.**
5. The same on the list of one person’s notes. The feedback board says who, device and version too.
6. **One component shows a note in full** wherever a note waits, so a new list cannot leave a part out.

## Impact

He can settle a note from what is on the screen. Who may read a note does not change: another house’s note still says nothing.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | What Ari finds waiting, a person’s notes, the feedback board | done |
| Every person | Owners and admins of the space; the sender’s own receipt already shows pictures | done |
| Not in the app yet | Three notes speak of a picture and hold none: it was never sent, or was lost before 0026. The note says none came | open; re-review: 2027-01-09 |
| Not in the app yet | Our machine, asked about a note, reads the words and not the pictures | open; re-review: 2027-01-09 |
| What was already there | Every button, the talk, the reasons | kept |
| What could be lost | Nothing is written | done |
| Every road in | The list, the person, the board | done |
| When it fails | A picture that does not load says so, with Try again | done |
| Who watches it | The 0509 smoke, `a-note-shows-everything.test.jsx` | done |
| Signed in as them | The two notes in his picture, on his phone | open: Darrell; re-review: 2027-01-03 |

## Verification

The smoke reads a long note with two pictures as its owner, another house’s note, and a member who is refused. It was looked at on a phone-size screen.
