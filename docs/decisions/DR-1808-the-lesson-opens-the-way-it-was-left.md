# DR-1808: The lesson opens the way it was left

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (the Learn reader on this device; no schema, no door, no money)
**Type:** surface
**Area:** `app/src/components/learn-studio/`, `app/src/components/ChurchLearn.jsx`, `app/src/components/TTSControl.jsx`, `app/src/lib/lesson-order.js`, `learn-last-mode.js`, `lesson-left-open.js`, `read-target.js`
**Sent in by:** Darrell, 2026-12-08, a run of messages with screenshots from his phone and Chrome
**Pairs with:** DR-1677 (one place per lesson), DR-1780 (opening never erases the place), DR-1753 (the panel drives the lesson's player), DR-0748 / DR-1503 (an update waits for a reading), DR-0626 (the lesson order), DR-0219

## Context

His words: "Lessons should be opened to the same type they just used... not defaulting to video and then the controls are hard to find... also opening All Lessons should show the latest list of All Lessons!" Then: "the reader will not go back to the place where a reader stops", "it will say all the right things about the process... just won't work... it won't begin to read again where we leave off", "updates don't respect the reader... it'll automatically just update. Then my reader will stop... it will not literally take me back to the exact location", and, on the Read Aloud panel showing only START TO FINISH: "Used to do both." He asked for a review of how it works now, with the constraints.

## What was measured

Read in the code on main `48a52e632`, each a separate cause:

1. **The mode was written into each door.** `LearnStudioPreview.jsx` opened More Lessons in Watch and titles, Continue and requests in Read; `LessonExperienceDoor.jsx` defaulted to Watch. Nothing kept what the reader last used.
2. **Watch held its four mode buttons under the player;** Read held them above the title.
3. **Two places for one lesson.** The voice kept its own sentence per version (`poe-lesson-experience:<id>:<level>`); the page kept the shared place (`lib/learn-resume.js`). A lesson heard in Watch or Listen never moved the shared place, so Read reopened on an older paragraph and its Read Aloud began there.
4. **Every unnamed door opened the adult version.** A place saved in another version's words was not found, and the page fell to the top.
5. **The panel looked the place up under the wrong id.** The new screen registers as `lesson-experience:<id>`; `TTSControl.jsx` asked `getPlaceFor(null, target.owner)`, found nothing, and drew no Resume button. Its START TO FINISH called the player's Play, which continues, so the label was untrue.
6. **Only the classic reader held an update.** `useReadingHold` had one caller (`use-read-aloud.js`); the new player held nothing, so a new build reloaded mid-sentence.
7. **A reload dropped the open lesson** and landed on the Learn page.
8. **A numbered course listed oldest first** (`DEFAULT_LESSON_ORDER = 'number'`), and All Lessons with no course chosen showed the course picker and no lessons.

## Impact

One device-only key and one tab-only key are added; nothing about a reader leaves the device. A reader who relied on lesson 1 being the first row now picks "By number" once, and that pick is kept per course as before. Previous and Next still walk by number when no order was picked. Three existing tests pinned oldest-first as the default and one pinned Continue to Read; they now state the new rule.

## Decision

1. A door that names no mode opens in the mode last on screen (`learn-last-mode.js`). Play still names Listen, Watch Video names Watch, Read Lesson and an age chip name Read.
2. Watch carries the mode buttons first, above the picture, as Read does.
3. The voice writes the shared place on every sentence and starts from it; its own key is read only when the shared place has no sentence in this version.
4. A door that names no version opens the version the place was saved in.
5. A read target carries `lessonId`; the panel reads the place under it. Start to finish begins at sentence 0; Resume begins at the saved sentence.
6. The lesson's player holds the reload while it plays (`useReadingHold`), and the existing line offers the update.
7. An open lesson's ids are kept for the tab (`lesson-left-open.js`); a page that loads and finds them opens it again on its place. Closing it, or leaving Learn, forgets them.
8. An unpicked lesson list opens newest first, and All Lessons with no course chosen shows the Latest list under the picker.

## Verification

- `the-lesson-opens-the-way-it-was-left.test.jsx`: 6 cases. Run against the components before this change, 5 fail (the place, the panel, the hold, the kept mode, the buttons' position); with it, 6 pass.
- The Learn and reader suites named in the commit pass with the four updated tests; lint clean on every changed file.

## Not done, and why

- **Not seen on a phone.** This sandbox has no route to the live site; every claim above is from the code and jsdom. `re-review: 2026-12-10`: read it on the live build, in Chrome and the installed app.
- **The voice does not start by itself after a reload.** As far as I know the browser refuses speech with no tap after a page load; the lesson reopens on its sentence and one tap on Play continues. The hold in item 6 is what keeps a playing lesson from being reloaded at all.
- **The classic page's own lesson view** (not the new look) is not reopened after a reload. `re-review: 2026-12-15`.
- **Not the ten-dimension review** of `COMPREHENSIVE-REVIEW-STANDARD.md`: the form-factor sweep and the journey walks were not run. `re-review: 2026-12-10`, with the phone reading.
