# 2026-11-30: Learn, reviewed whole (DR-1707), and the film vision (DR-1730)

Darrell sent twelve screenshots from his phone and fold and asked for a comprehensive review of Learn and the lesson areas: everything readable, the readers not in conflict, the evaluation at the end of the adult readings, every lesson able to play, and the children's pictures and words on screen together. During the work he added: lesson links, Share in the new look, the list view's oversized age buttons, the film vision, and Pastor Darby's lessons.

## What was found (each measured, with where)

| # | Finding | Where it was measured | Outcome |
|---|---|---|---|
| 1 | The upgrade that stopped mid-way is PR #2930, open, conflicting, red | GitHub API | Merged into this branch with main; lands here |
| 2 | The discovery index was an old copy: 338 Living Lessons, catalog 345; a test on main failed for every PR after L347 | `learn-discover-index.json`, CI logs of #2966 | Regenerated (1,040 lessons); a freshness test added |
| 3 | The quiz lived only under Study, folded | `LessonExperience.jsx` | At the end of Watch, Read and Listen |
| 4 | No Share on the lesson screen; its button left for the classic page | `LessonConversation` | Share and downloads at the end of the lesson |
| 5 | Two voices could read at once (lesson narrator and READ panel) | `use-read-aloud.js`, `LessonExperience.jsx` | `voice-floor.js`: one at a time |
| 6 | "Dr. Frederick K.C. Price" was read as four pieces | `speech-shape.js` SENTENCE | Titles, initials and decimals no longer cut |
| 7 | Read Aloud scrolled the picture away | Chromium, 390x844 | The picture pins during Read Aloud (Child and Youth by default; a chip for everyone) |
| 8 | 2 px and 8 px of sideways overflow on a phone with the reader on | Chromium, 390x844 | Closed |
| 9 | Five age buttons under every list row | `LessonsInOrder.jsx` | One "Who is reading" choice for the list; Play on the row |
| 10 | Search showed 1 of 31 results | `LearnStudio.jsx` Row | A grid |
| 11 | Every lesson: link, voice, quiz | a pass over the mounted catalog | 1,040 of 1,040 resolve, speak at every version, and carry a quiz |
| 12 | 64 lessons have no cover of their own | same pass | Not done: needs the art lane and his approval |

## Opportunities and constraints

- **One system.** The classic lesson page is still reached three ways: a lesson with no words of its own (none today), a crash in the new screen, and "the old look" switch. With Share, downloads, the quiz, charts, media and next-lesson all in the new screen, the classic page could be retired from the member's path. That is his decision.
- **Covers.** 38 Prophetic Voices lessons and the 10 newest Living Lessons open in the new look with department art or an empty stage. The tower image lane is designed, not running.
- **The voice.** His screenshot says his own voice is not reading because the voice studio (the 4070 tower) is not answering; the stand-in reads. That is the tower's availability, not the app.
- **Other stalled work**, each another session's branch: #2955 (classic tools in the new look, red on the legibility file), #2965 (one tap to Learn and the Institute, red), #2947 and #2938 (Prophetic Voices, conflicting), #2958 (Pastor Darby, fourteen lessons, held for his review, conflicting), #2967 and #2970 (active today).

## The film vision (DR-1730)

His words are in the record. What the repository shows today: stories live in each lesson's `stories[]`; the Story Library takes a member's story to a steward; no one screen lists every lesson story for a writer. The two towers are RTX 4070 cards with 12 GB each; the left is the AI worker, the right feeds the wall; no video model is recorded on either.

**The 4K short ("Bragging Rights").** An estimate from general knowledge of open video models, not measured on these towers: models that fit 12 GB make clips of about five seconds at 480p to 720p, minutes per clip; 4K comes from upscaling afterwards. A three-minute film is about 35 to 45 shots; keeping one take in four, roughly 20 to 30 tower-hours of generation and 10 to 20 of upscaling, run at night on the left tower. With the script, the character and room sheets, the narration, the edit and his review, a first film is about two weeks; later ones are faster because the characters and rooms are kept. Spoken lines matched to lips are the weak point of these models, so the first film is best told as narrated scenes. One measured shot on the tower turns this into a number.
