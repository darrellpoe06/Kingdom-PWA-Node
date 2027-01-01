# DR-2636 — The wall plays a show, tied to the service

- **Status:** Accepted
- **Date:** 2027-01-01
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-2530 (a service is planned ahead)

## Context

On New Year's Eve the LED wall ran from PowerPoint on the church's iMac, because its ProPresenter would not work and that Mac can no longer be updated. Darrell: "we need to be able to build that into the Love Corner app... our order of service will need to be able to put nuggets in, and then that needs to just be able to push play and go through and go next as we see fit. So we can add anything from videos to images in a sequence."

## What was measured

The app already ran the wall and planned a service part by part, but each part held one thing, and a video had to be on YouTube. In a real browser, a slide and a 6-second video were added in one pick, and the video played with its sound and looped.

## Decision

1. Any part of a planned service can hold a show: as many pictures and videos as wanted, added at once, in the order of their names, moved by hand.
2. Each waits for Next, or all go on by themselves every so many seconds; a video plays to its end. Next, Back, the arrow keys and a clicker walk through it into the next part.
3. The church's own video files go on the wall, up to 500 MB each, with sound on or off, once or over and over for a background.
4. The wall computer keeps its own copy before the service, so a show plays with the internet away. Nothing has to be installed on it but a browser.
5. A show takes its time from the part it is in. It never pushes the service back.
6. Slides come from PowerPoint by saving them as JPEG, all slides, and adding the folder.

## Impact

One page for the whole service, run from any phone. No new cost: the files are on the church's own server, 8 GB at most.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The plan, the controls, the watch-it-first page and the wall | done |
| Every person | IT, AI, media and the office; nobody else, and the wall by its key | done |
| Not in the app yet | A PowerPoint file opened as it is, with its movements | open; re-review: 2027-01-08 |
| Not in the app yet | Fading from one picture into the next | open; re-review: 2027-01-08 |
| Not in the app yet | How an old Mac's browser plays it, seen on that Mac | open: Darrell; re-review: 2027-01-03 |
| What was already there | One thing per part, YouTube, the Word, words and countdowns | kept |
| What could be lost | Two people changing one plan: the second is told | done |
| Every road in | Pick from a phone or a computer; the Videos page and a part | done |
| When it fails | It says which file and what to do; the rest still go on | done |
| Who watches it | The 0489 smoke, `the-wall-plays-a-show.test.jsx` | done |
| Signed in as them | The media team, before Sunday | open: Darrell; re-review: 2027-01-03 |

## Verification

By the smoke: a half-sent video is never played, a member and another church read nothing, a guessed key reads nothing. By the tests: Next walks the show, a video plays to its end, and the message still starts on time.
