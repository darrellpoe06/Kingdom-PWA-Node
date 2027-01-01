# DR-2630 — Ari keeps the calendar, and the flyers are on their days

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2618 (one live calendar), DR-2626 (a regular calendar), DR-1644 (every event lives on its day), DR-1596 (what the office posts is kept)

## Context

"The calendar is supposed to be populated by the events and the things that are all the way around the website... the flyers... Ari's job is to make sure everything is actually on the actual calendar and perpetually good. And again, if someone edits or deletes it after the fact, Ari should notice that and recognize, okay, I'm not putting that back... there'll be a log or record." "The calendar should be able to show the event flyer on that day... slide it for that day and you can see where it is and what time it is... even if you went back to older dates."

DR-1644 meant this. Its reader needed a paid service, which he does not allow, so it read nothing. The days stayed empty.

## What was measured

The website names 1,258 different pictures, now and in its past copies. December's calendar was read a square at a time: 33 events, and every one matched the page by eye but the square with a Christmas picture in it, which is left off.

## Decision

1. Ari reads the church's month and flyers with Tesseract (`scripts/church-days/read_days.py`). No outside service, no cost. December, and every flyer since February 2025, go up with this change. The month is read one square at a time, so the day is where the square stands. December's was read whole.
2. What is new goes on its day as an ordinary event, so the same people change it or take it off as any other.
3. One a person changed is theirs: Ari leaves it. One taken off is never put back, nor the same event under another name. One that was there already only gains its flyer.
4. Everything put on, changed, taken off and left off is written down with who and when, for whoever oversees the calendar.
5. A day with a flyer shows it in its square. Opened, the day is a row of cards to slide through: the flyer first, then the time and the place. Tapped, a flyer fills the screen.
6. A flyer whose day cannot be read is named and left off. A day is never guessed. What was read by eye is in `known.json`, by the picture's own name.
7. The paid reader of DR-1644 is not turned on. Its rule, a picture's events once and never put back, is kept here.

## Impact

The church sees its whole month without anybody typing it, and its flyers stay on their days after the website is gone. Staff correct it in place and are never undone.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The church's calendar in both apps, and Movie Night | done |
| Every person | Everybody in the church sees the events; the office and those who oversee it see the record | done |
| Not in the app yet | The daily run. The house does it on its own clock (DR-1360), four times a day and every two hours on Wednesdays, beside the archive keeper of DR-1650 (`church_days_file.py`). Seen doing it on the house | open; re-review: 2027-01-02 |
| Not in the app yet | Letters from Bishop Gwin, and dates inside other posts | open; re-review: 2027-01-07 |
| Not in the app yet | The pictures come through from the church's website. Before that website is retired they have to be kept on the house | open; re-review: 2027-01-14 |
| What was already there | Every event anybody typed, every look | kept |
| What could be lost | Nothing | done |
| Every road in | The website's month, current events, previous events, and its past copies | done |
| When it fails | The calendar stands as it was | done |
| Who watches it | `0486-ari-keeps-the-calendar-smoke.sql`, `read_days.py --selftest`, `one-live-calendar.test.jsx`, `church-archive-on-the-nas.test.js` | done |
| Signed in as them | Darrell, on his phone | open: Darrell; re-review: 2027-01-02 |

## Verification

The smoke changes one, takes two off, runs Ari again and finds them as they were left. Pictures at 390 and 780 wide.
