# DR-2529: The app runs the church's LED wall, from anywhere

**Date:** 2026-12-29
**Status:** Accepted
**Tier:** B (a new road from the app to a screen the whole church sees)
**Type:** build
**Area:** migration `0451`, `app/src/components/wall/`, `app/src/lib/church-wall.js`, `ChurchVideoWall.jsx`, `church-areas.js`
**Sent in by:** Darrell, 2026-12-29, 8:33 to 8:47 PM CT: connect the church app to the iMac that feeds the LED wall, make and control what is on it from the Video Wall tab, from any computer at the church or anywhere, for IT, media and AI people. Then OBS, the sound board and the cameras: "total dominating control and all options from inside", and one person able to run all of it without being in the building.
**Pairs with:** DR-0103, DR-2455, DR-2523, DR-2525, DR-2526, DR-2527

## Context

The Video Wall tab told how the wall is wired. It ran nothing. Whatever was on the wall was put there by a hand on the iMac. Four things are shown at once on a service day (wall, side screens, stream, booth), and a printed Order of Service tells each person when.

## What was measured

The wall is 2560 by 1440, 48 cabinets (measured July 3). The iMac feeds it by HDMI, and its sound goes to the board. A practice church: one computer made the wall, a second person ran it from a phone.

## Decision

1. One tap makes a computer the wall. It gets its own key, kept only there; the database keeps a print of it. The key can ask what to show and read the church's wall pictures, and nothing else. Nobody has to stay signed in on it.
2. IT, AI, media and the office run it. "Media department" is now one tap, like IT and AI. The database refuses anybody else.
3. What can go up: the office's flyers and calendar, a picture from any device, a YouTube video or live stream, the Word by slide, their own words in six looks, a countdown, the welcome screen, black.
4. A choice waits in Next. It goes up when somebody presses Put it on the wall, or straight away if they turn that on.
5. A video is played, paused, moved and turned up or down from the controls. A wall that restarts joins it where it should be.
6. The controls say whether the wall is answering, how big its picture is, who put up what is on it, and when.
7. If the internet drops, what is up stays up.

## Impact

No new cost. The wall asks every 2 seconds while somebody is running it and every 15 when nobody has for 20 minutes, so it stays inside the free plan. OBS and ProPresenter-style tools the church already uses are untouched.

## Gaps

| Gap | Now | State |
|---|---|---|
| Every surface: wall, phone, tablet, computer | walked | closed |
| Every person: IT, AI, media, office, a member, a stranger | the database is asked as each | closed |
| Not in the app yet: a service planned ahead, played before the day, and going up on time | next, on the Order of Service | open: re-review: 2026-12-30 |
| Not in the app yet: OBS scenes, the TF5 board, cameras, side screens | in that order, on the same cues | open: re-review: 2027-01-05 |
| Not in the app yet: one person running it all from home needs a quick picture and sound of the room | with OBS | open: re-review: 2027-01-05 |
| What was already there: the rest of the Video Wall tab | kept, after the controls | closed |
| What could be lost: two people pressing at once | the last one shows, with their name | closed |
| Every road in: a key that leaks | it reads the wall only, and Take off ends it | closed |
| When it fails: the internet at the church | what is up stays; the iMac can still be used by hand | closed |
| Who watches it: the controls say the wall is not answering | on the page, nobody is called | open: re-review: 2027-01-05 |
| Signed in as them: a practice IT person, member and office | walked | closed |

## Verification

`0451-the-app-runs-the-wall-smoke.sql`, `the-app-runs-the-wall.test.jsx`, and the `technician` walk of `practice-people.mjs`.
