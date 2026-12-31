# DR-2580: An app on the phone always opens

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell, 19:06 CT: "You come up without internet!!!!! Why don't our Apps load!??" and "Especially since users are using an app on their phones!!"
- **Extends:** DR-2452 (the app opens from what is on the phone), DR-2459 (the lesson books), DR-0584 (a worker for each app)

## Context

One bar of signal, and the app showed "You are offline" in place of itself.

## What was measured

In real Chrome, with the worker file as it was live:

| Step | On the phone |
| --- | --- |
| The app is open | this version |
| A release arrives and waits its turn | this version and the new one |
| 20 seconds on, the app keeps itself (DR-2452) | the new one is **deleted** |
| The app is closed; the new version takes over with nothing | everything is deleted |
| No signal | "You are offline", and it stayed there when the signal came back |

- The cleanup deleted every other version, a newer one included.
- Its safety check asked whether every file it needs is here. A version with no page of its own needs no files, so it passed.
- A test in `device-voice.test.js` had that written in as right.
- Two apps on one phone share the storage, so one can do this to another. In Chrome the second app's own update check refilled it; with a weak signal it could not.

## Decision

1. A version deletes only versions older than itself, and only when its own copy is whole.
2. The pages and the files they start with are also kept where no version deletes them. Phones hold the old worker now, and it will delete once more; this is what survives it.
3. A version that was emptied while it waited fills itself again before letting anything go. So does a phone found empty, at the next opening with a signal.
4. The copy that opens is one whose starting files are all here, never a page that would come up blank.
5. The site answering with an error opens the phone's copy.
6. With nothing on the phone, the network is asked three times. Then the page says it is waiting for a signal, has Try again, and opens the app by itself.
7. An installed app asks the phone not to clear it when room runs short.

## What is kept from before, and what changes

- DR-2452: the network still goes first, for three seconds. Kept. Its promise that an update never leaves the phone empty was not true; now it is tested through whole releases.
- DR-2459: the lesson books stay in their own place. Kept.

## Impact

Everyone who has any of the five apps on a phone.

## Gaps

| Gap | Now | State |
| --- | --- | --- |
| Every surface | all five apps, one worker file | closed |
| Every person | signed in or not | closed |
| Not in the app yet | nothing: the fix is the app's own worker | closed |
| What was already there | network first, the lesson books, pictures, the voice, alerts | kept |
| What could be lost | an old page shown for long: the network still goes first at every opening | closed |
| Every road in | the icon, a link, an alert's tap | closed |
| When it fails | a phone already empty needs one opening with a signal | closed: it opens by itself |
| Who watches it | five tests through whole releases, each failing on the old file | closed |
| Signed in as them | Darrell's phone, opened once with a signal, then in airplane mode | open: Darrell; re-review: 2027-01-02 |

## Verification

`the-old-copy-stays-until-the-new-one-can-start.test.js`. The steps above were run in real Chrome on the old file, the new file, and a phone on the old file as the new one arrives.
