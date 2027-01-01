# DR-2613 — Choose the monitor, and every page fills the width

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2529 (the app runs the wall), DR-2576 (the clock goes next), DR-2526 (every page fills the screen)

## Context

At the church, with a Samsung now above the iMac: "When I say go on screen, I want it to be able to choose which monitor it decides to go to." Then, with a picture of Learn: "I don't like when it doesn't spread across the whole width of the screen. Ever. Stop doing that anywhere in the app at all."

## What was measured

- The wall and the clock could only open on the monitor the app was on, so the controls went away.
- Chrome can open a window on a chosen monitor. It will not let that same press also fill the monitor (4 of 4 tries refused). A second press on the iMac fills it, with sound (4 of 4).
- Learn was held to 1,320 pixels. The standing check was green: it read class names in one folder and never a stylesheet. Read whole, it found 11 limits.
- Opening any second window took the page away from whoever the office gave access to, and built it again. So did the hourly sign-in renewal.

## Decision

1. With more than one monitor, opening the wall, making a computer the wall, the clock's Full screen, Project's Second screen and the class screen ask which one. One more press fills it. The controls stay where they are.
2. With one monitor, or a browser that cannot tell them apart, nothing changes.
3. The 11 limits are gone, and the front page's sentences run on past 1,024 pixels.
4. The check reads every stylesheet and every style written in code. What is meant to be small is named there, with why.
5. What the office gave a person is forgotten when the person changes, not each time they are heard from.

## Impact

One person at the iMac sees what the room sees while they run it. It costs nothing.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, the clock, the Word, the class screen; every church tab at 2560 wide | done |
| Every person | Whoever runs the wall; the rest see no change | done |
| Not in the app yet | Safari and Firefox cannot name the monitors; the window is dragged there as before | open; re-review: 2027-01-07 |
| Not in the app yet | Watching a plan before the day still fills the monitor it is on | open; re-review: 2027-01-07 |
| What was already there | Opening on this monitor, Leave the wall, Start the wall | kept |
| What could be lost | A page somebody is running, when a second window opens | fixed here |
| Every road in | Mouse, touch, keyboard | done |
| When it fails | It says why, and it can still open here | done |
| Who watches it | `choose-the-monitor.test.jsx`, `a-second-window-does-not-reset-the-page.test.jsx`, `consistency-guard.mjs` | done |
| Signed in as them | On the iMac with the Samsung | open: Darrell; re-review: 2027-01-02 |

## Verification

By test, and in a real browser with two monitors on a practice church: the wall and the clock each filled the second one, and the controls stayed on the first.
