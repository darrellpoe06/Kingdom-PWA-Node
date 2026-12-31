# DR-2597 — The cameras stay on: no tile gives up, and we stop crashing our own restreamer

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-0833 (a live view never stops trying), DR-0806 (the camera road's witness), DR-1097 (roads kept because they carried video)

## Context

Darrell sent the wall twice, two minutes apart, half of it black and not the same half: "all the cameras come in and out... I wanted to stay consistently streaming really well." One tile read "signal is aborted without reason".

## What was measured

- 10:31:04, while he watched: go2rtc 1.9.14 died of "fatal error: concurrent map iteration and map write" inside its list of streams. Every camera dropped in one second. Its log also holds a crash on 12-30. Our forwarder both lists the streams and writes them all day.
- A live view whose ticket call failed had no next try armed. Great room stayed dark in the app while the NAS gave its picture in 0.6 s.
- 10:29, every camera asked: 15 of 32 gave a picture. Wyze itself calls 12 of its 33 offline. The rest are online at Wyze and send nothing on either road.
- The witness wrote "0 of 0 answer, no regression" and passed. The deep diagnosis had not run since 11-18, on a tailnet key that is gone.

## Decision

1. Every failed open arms the next try, ticket or picture, in every live view.
2. A tile keeps its last picture while it reconnects and says it is the last picture. It is held on that device only while the tile is open.
3. The forwarder lists and writes go2rtc's streams one at a time.
4. A dark camera is offered again at 30 s, doubling to 4 minutes. A picture starts it over. Its session is held 5 minutes after the last look, not 1.
5. go2rtc going away is one failed dial, not a dead thread.
6. The witness asks every camera every three hours whatever started it, and a run that asked none says so. The diagnosis runs in the house and counts crashes.

## Impact

One camera's trouble stays one camera's trouble.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The wall, the window, the Life Hub, the porch: one player each way | done |
| Every person | Family, tenants and workers given a camera use the same tiles | done |
| Not in the app yet | go2rtc 1.11.0 fixes this crash at its source ("Fix concurrent access to streams map") | open, Darrell's yes: it changes the Docker setup; re-review: 2027-01-07 |
| What was already there | Every camera, road, control and recording | kept |
| What could be lost | A dark camera that returns may take up to 4 minutes to be offered again | accepted |
| Every road in | Two other readers list the streams directly: the witness and the diagnosis | open; re-review: 2027-01-07 |
| When it fails | The tile says how long until the next try | done |
| Who watches it | `camera-health.yml`; `a-camera-tile-never-gives-up.test.jsx`; the forwarder's selftest | done |
| Signed in as them | His wall, on his phone | open: Darrell; re-review: 2027-01-02 |
| The road itself | Wyze cameras reach us through Wyze's cloud. Ones that stream on the house network need no cloud | open, his to weigh; re-review: 2027-01-14 |

## Verification

The tile test fails without the fix. The selftest shows eight list calls at once ungated and one through the gate.
