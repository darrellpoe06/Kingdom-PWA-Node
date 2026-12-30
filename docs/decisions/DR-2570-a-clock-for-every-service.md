# DR-2570 — A clock for every service

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2530 (a service is planned ahead), DR-2538 (ready with nothing typed), DR-2558 (every Sunday has its order), DR-1029 (the track record)

## Context

"We also want to count down to begin the service on all the screens... in every service." "We'd like a counter for the speakers... start a timer when the speaker gets up to begin to preach, so that way he can pay attention to his own time... and we can also see." "I don't want it to be distracting though... something like a clock sitting. So the time it is, and also a timer... a key performance indicator."

## What was measured

The wall had a countdown somebody had to put up each time. Nothing told a speaker how long he had. What each line of the order took could be written down after a service, and nothing timed it as it happened.

## Decision

1. In the last 15 minutes before a service in the Order of Service, a wall that is only saying welcome counts down to it by itself, and says Welcome when it begins. Anything somebody put up is left alone.
2. One quiet clock: the time it is, what is going on, and the time left. It is on the Order of Service and on the wall's controls. Everybody reads the same start.
3. One push starts the speaker's timer, with the minutes of his line in the order. Five more, five fewer, or done. When the service on the wall is running from a plan, its part is the timer with nobody pressing anything.
4. Full screen is for the speaker: large numbers on a dark screen, gold in the last five minutes, and then how far past. Nothing flashes and nothing sounds.
5. What was given and what it took is kept, and the last twelve are listed.
6. The office, IT, AI, media and whoever keeps the Order of Service run it. Anybody in the church who opens those pages sees it.
7. With no signal it goes on counting.

## Impact

Nobody has to remember the countdown, and nobody has to hold up a sign.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, its controls, the Order of Service | done |
| Every person | Booth, office, speaker, member, another church, a stranger | done |
| Not in the app yet | The media each line starts with, its archive, and what is parked for a Sunday | open: DR next; re-review: 2026-12-31 |
| What was already there | The countdowns one tap away, the plan, the actual times | kept |
| What could be lost | Something on the wall covered by a countdown | only the welcome screen gives way |
| Every road in | Order of Service, Video Wall | done |
| When it fails | It says the clock is as it was, or that there is no signal | done |
| Who watches it | `a-clock-for-every-service.test.jsx`, `0461-a-clock-for-every-service-smoke.sql` | done |
| Signed in as them | The team, on the night of the 31st | open: Darrell; re-review: 2027-01-02 |

## Verification

By test as the booth and as somebody who may only look, by the smoke on a full database, and by photo.
